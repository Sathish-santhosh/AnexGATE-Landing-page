import { execFile } from 'node:child_process';
import crypto from 'node:crypto';
import fsSync from 'node:fs';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { promisify } from 'node:util';
import {
  describeBlockingState,
  ippGetPrinterAttributes,
  ippPrintJob,
  PWG_MEDIA,
  resolvePwgMedia,
  type IppAttributes,
  type IppTarget,
  type IppValue,
} from './ipp-client';

const execFileAsync = promisify(execFile);

export interface PrinterInfo {
  name: string;
  isDefault: boolean;
  supportsColor: boolean;
  canDuplex: boolean;
  maximumCopies: number;
  isValid: boolean;
  isVirtual: boolean;
  isOnline: boolean;
  status: string;
  /** Why the printer cannot print right now (not connected, needs attention…), when known. */
  statusReason?: string;
  portName: string;
  driverName: string;
  paperSizes: string[];
  resolutions: string[];
}

/** Result of the pre-print health probe (spooler state + network reachability). */
export interface PrinterHealth {
  name: string;
  ready: boolean;
  status: string;
  reason?: string;
  host?: string;
  port?: number;
  reachable?: boolean | null;
}

export interface PrinterEnvironmentInfo {
  platform: string;
  isContainer: boolean;
  supportsDirectSpool: boolean;
  discoveryMs: number;
  reason?: string;
}

export interface PrintersDiscoveryResult {
  printers: PrinterInfo[];
  environment: PrinterEnvironmentInfo;
}

export interface PrintJobRequest {
  printerName: string;
  imageDataUrl: string;
  title?: string;
  copies?: number;
  landscape?: boolean;
  paperSize?: string;
  color?: boolean;
  duplex?: 'Simplex' | 'Vertical' | 'Horizontal';
  fitToPage?: boolean;
  marginMm?: number;
}

export interface PrintJobResult {
  queued: boolean;
  printerName: string;
  copies: number;
  paperSize: string;
  landscape: boolean;
  documentName: string;
  /** 'ipp' = page sent straight to the printer over the network; 'spooler' = through the Windows/CUPS driver. */
  via?: 'ipp' | 'spooler';
}

const VIRTUAL_PRINTER_RE = /(microsoft print to pdf|onenote|xps document writer|fax|pdf24|foxit|cute\s*pdf|adobe pdf)/i;
const MONO_PRINTER_RE = /(m126|m128|mono|monochrome|laserjet.*m1\d\d|laserjet\s+pro\s+mfp|1020|1018|1108|p1102|m1136|m1005|hl-l2\d{3}|lbp\d)/i;
const MAX_PRINT_IMAGE_BYTES = 12 * 1024 * 1024;
const VALID_DUPLEX = new Set(['Simplex', 'Vertical', 'Horizontal']);
const CAPABILITY_CACHE_TTL_MS = 5 * 60 * 1000;

interface CachedPrinterDetails {
  isDefault?: boolean;
  supportsColor?: boolean;
  canDuplex?: boolean;
  maximumCopies?: number;
  isValid?: boolean;
  isOnline?: boolean;
  status?: string;
  portName?: string;
  driverName?: string;
  paperSizes?: string[];
  resolutions?: string[];
  updatedAt: number;
  capabilitiesProbed?: boolean;
  healthReady?: boolean;
  healthStatus?: string;
  healthReason?: string;
  healthAt?: number;
}

const HEALTH_CACHE_TTL_MS = 60 * 1000;
const PRINT_SPOOL_TIMEOUT_MS = 25 * 1000;
let healthWarmupInFlight: Promise<void> | null = null;

const printerDetailsCache = new Map<string, CachedPrinterDetails>();
let statusWarmupInFlight: Promise<void> | null = null;
let capabilityWarmupInFlight: Promise<void> | null = null;

// Fast (<1s) Windows spooler status + port + driver probe (avoids slow WSD PrintTicket calls)
const PS_SPOOLER_STATUS = `
Add-Type -AssemblyName System.Drawing
Add-Type -AssemblyName System.Printing
$pd = New-Object System.Drawing.Printing.PrintDocument
$defaultName = $pd.PrinterSettings.PrinterName
$pd.Dispose()
$queueMap = @{}
try {
  $lps = New-Object System.Printing.LocalPrintServer
  foreach ($q in $lps.GetPrintQueues()) {
    $port = ''
    $drv = ''
    try { if ($q.QueuePort) { $port = [string]$q.QueuePort.Name } } catch {}
    try { if ($q.QueueDriver) { $drv = [string]$q.QueueDriver.Name } } catch {}
    $queueMap[$q.Name] = @{
      isOffline = [bool]$q.IsOffline
      isPaused = [bool]$q.IsPaused
      isInError = [bool]$q.IsInError
      isNotAvailable = [bool]$q.IsNotAvailable
      isPrinting = [bool]$q.IsPrinting
      portName = $port
      driverName = $drv
    }
  }
} catch {}

$list = @()
foreach ($name in [System.Drawing.Printing.PrinterSettings]::InstalledPrinters) {
  $qInfo = $queueMap[$name]
  $isOffline = if ($qInfo) { [bool]$qInfo.isOffline } else { $false }
  $isNotAvail = if ($qInfo) { [bool]$qInfo.isNotAvailable } else { $false }
  $isPaused = if ($qInfo) { [bool]$qInfo.isPaused } else { $false }
  $isInError = if ($qInfo) { [bool]$qInfo.isInError } else { $false }
  $isPrinting = if ($qInfo) { [bool]$qInfo.isPrinting } else { $false }
  $statusText = 'Ready'
  if ($isNotAvail) { $statusText = 'Unavailable' }
  elseif ($isOffline) { $statusText = 'Offline' }
  elseif ($isInError) { $statusText = 'Error' }
  elseif ($isPaused) { $statusText = 'Paused' }
  elseif ($isPrinting) { $statusText = 'Printing' }
  $list += [PSCustomObject]@{
    name = $name
    isDefault = ($name -eq $defaultName)
    isOnline = (-not $isOffline -and -not $isNotAvail)
    status = $statusText
    portName = if ($qInfo) { [string]$qInfo.portName } else { '' }
    driverName = if ($qInfo) { [string]$qInfo.driverName } else { '' }
  }
}
@($list) | ConvertTo-Json -Depth 4 -Compress
`.trim();

// Detailed capability probe: uses System.Printing OutputColorCapability (truthful for IPP mono lasers) + PrinterSettings
const PS_PROBE_CAPABILITIES = `
Add-Type -AssemblyName System.Drawing
$capMap = @{}
try {
  Add-Type -AssemblyName System.Printing
  $lps = New-Object System.Printing.LocalPrintServer
  foreach ($q in $lps.GetPrintQueues()) {
    try {
      $caps = $q.GetPrintCapabilities()
      $outColors = @($caps.OutputColorCapability | ForEach-Object { $_.ToString() })
      $duplexList = @($caps.DuplexingCapability | ForEach-Object { $_.ToString() })
      $capMap[$q.Name] = @{
        hasOutColors = ($outColors.Count -gt 0)
        hasColor = ($outColors -contains 'Color')
        hasDuplex = ($duplexList -contains 'TwoSidedLongEdge') -or ($duplexList -contains 'TwoSidedShortEdge')
        maxCopies = if ($caps.MaxCopyCount) { [int]$caps.MaxCopyCount } else { 0 }
      }
    } catch {}
  }
} catch {}

$list = @()
foreach ($name in [System.Drawing.Printing.PrinterSettings]::InstalledPrinters) {
  try {
    $ps = New-Object System.Drawing.Printing.PrinterSettings
    $ps.PrinterName = $name
    $sizes = @($ps.PaperSizes | ForEach-Object { $_.PaperName } | Where-Object { $_ } | Select-Object -Unique -First 24)
    $res = @($ps.PrinterResolutions | ForEach-Object { $_.Kind.ToString() } | Where-Object { $_ } | Select-Object -Unique)
    $entry = $capMap[$name]
    $supportsColor = if ($entry -and $entry.hasOutColors) {
      [bool]$entry.hasColor
    } elseif ($name -match '(m126|m128|mono|monochrome|laserjet.*m1\\d\\d|laserjet\\s+pro\\s+mfp|1020|1018|1108|p1102|m1136|m1005)') {
      $false
    } else {
      [bool]$ps.SupportsColor
    }
    $canDuplex = if ($entry) { ([bool]$ps.CanDuplex) -or [bool]$entry.hasDuplex } else { [bool]$ps.CanDuplex }
    $maxCopies = [int]$ps.MaximumCopies
    if ($maxCopies -le 0 -and $entry -and $entry.maxCopies -gt 0) { $maxCopies = [int]$entry.maxCopies }
    $list += [PSCustomObject]@{
      name = $name
      supportsColor = $supportsColor
      canDuplex = $canDuplex
      maximumCopies = $maxCopies
      isValid = [bool]$ps.IsValid
      paperSizes = $sizes
      resolutions = $res
    }
  } catch {}
}
@($list) | ConvertTo-Json -Depth 4 -Compress
`.trim();

// Printer health: spooler state + can we actually reach the device on the network?
// Printing to an unreachable WSD / IPP / TCP printer makes the Windows driver pop up a
// native "Waiting for printer connection..." dialog on the server, so we check first.
// ANEX_PRINTER_NAME limits the probe to one printer (pre-print check); empty = all.
const PS_PRINTER_HEALTH = `
$ErrorActionPreference = 'SilentlyContinue'
$only = $env:ANEX_PRINTER_NAME
# LocalPrintServer and the registry are fast; Get-Printer / Get-PnpDeviceProperty take seconds.
Add-Type -AssemblyName System.Printing
$lps = New-Object System.Printing.LocalPrintServer
$printers = @()
foreach ($q in $lps.GetPrintQueues()) {
  if ($only -and $q.Name -ne $only) { continue }
  $portName = ''
  try { $portName = [string]$q.QueuePort.Name } catch {}
  $flags = @(([string]$q.QueueStatus) -split ',\\s*' | Where-Object { $_ -and $_ -ne 'None' })
  $printers += [PSCustomObject]@{ Name = $q.Name; PortName = $portName; Flags = $flags }
}
$tcpPortsKey = 'HKLM:\\SYSTEM\\CurrentControlSet\\Control\\Print\\Monitors\\Standard TCP/IP Port\\Ports\\'
$wsdLoc = @{}
foreach ($k in @(Get-ItemProperty 'HKLM:\\SYSTEM\\CurrentControlSet\\Enum\\SWD\\DAFWSDProvider\\*')) {
  if ($k.LocationInformation) { $wsdLoc[([string]$k.PSChildName).ToLower()] = [string]$k.LocationInformation }
}
$bad = @{
  'Offline' = 'Printer is offline. Turn it on and check its cable / Wi-Fi.'
  'NotAvailable' = 'Printer is not available. Turn it on and connect it to the same network.'
  'UserIntervention' = 'Printer needs attention: it is not connected or is asking for help (paper, toner, door or Wi-Fi). Check the printer.'
  'Error' = 'Printer reports an error. Check the printer display.'
  'PaperJam' = 'Paper jam. Clear the jam and try again.'
  'PaperOut' = 'Printer is out of paper.'
  'PaperProblem' = 'Paper problem. Check the tray.'
  'DoorOpen' = 'Printer door is open.'
  'NoToner' = 'Printer is out of toner / ink.'
  'OutOfMemory' = 'Printer is out of memory.'
  'Paused' = 'Printer queue is paused. Resume it in Windows Printers settings.'
}
$rows = @()
foreach ($p in $printers) {
  $target = $null
  $port = $null
  if ($p.PortName -and $p.PortName -notlike 'WSD-*' -and $p.PortName -notmatch '[:/\\\\]') {
    $tcp = Get-ItemProperty ($tcpPortsKey + $p.PortName)
    if ($tcp) {
      $hostAddr = if ($tcp.HostName) { [string]$tcp.HostName } else { [string]$tcp.IPAddress }
      if ($hostAddr) { $port = [PSCustomObject]@{ PrinterHostAddress = $hostAddr; PortNumber = $tcp.PortNumber } }
    }
  }
  if ($p.PortName -like 'WSD-*') {
    $pnp = Get-ItemProperty ('HKLM:\\SYSTEM\\CurrentControlSet\\Control\\Print\\Printers\\' + $p.Name + '\\PnPData')
    if ($pnp -and $pnp.DeviceContainerId) {
      $guid = (New-Object Guid (,[byte[]]$pnp.DeviceContainerId)).ToString().ToLower()
      $loc = $wsdLoc['urn:uuid:' + $guid]
      if ($loc) { try { $u = [Uri]([string]$loc); $target = @{ host = $u.DnsSafeHost; port = $u.Port } } catch {} }
    }
  } elseif ($port -and $port.PrinterHostAddress) {
    $pn = 9100
    if ($port.PortNumber) { $pn = [int]$port.PortNumber }
    $target = @{ host = [string]$port.PrinterHostAddress; port = $pn }
  } elseif ($p.PortName -match '^(https?|ipps?)://') {
    try { $u = [Uri]$p.PortName; $pn = $u.Port; if ($pn -le 0) { $pn = 631 }; $target = @{ host = $u.DnsSafeHost; port = $pn } } catch {}
  }
  $client = $null
  $task = $null
  if ($target -and $target.host) {
    $client = New-Object System.Net.Sockets.TcpClient
    try {
      $ip = $null
      if ([System.Net.IPAddress]::TryParse([string]$target.host, [ref]$ip)) {
        $client = New-Object System.Net.Sockets.TcpClient($ip.AddressFamily)
        $task = $client.ConnectAsync($ip, [int]$target.port)
      } else {
        $task = $client.ConnectAsync([string]$target.host, [int]$target.port)
      }
    } catch { $task = $null }
  }
  $rows += [PSCustomObject]@{ p = $p; target = $target; client = $client; task = $task }
}
$deadline = [DateTime]::UtcNow.AddMilliseconds(1800)
$out = @()
foreach ($r in $rows) {
  $reachable = $null
  if ($r.target) {
    $reachable = $false
    if ($r.task) {
      $left = [int][Math]::Max(0, ($deadline - [DateTime]::UtcNow).TotalMilliseconds)
      try { if ($r.task.Wait($left) -and $r.client.Connected) { $reachable = $true } } catch {}
    }
    try { $r.client.Dispose() } catch {}
  }
  $status = 'Normal'
  $reason = $null
  foreach ($f in $r.p.Flags) {
    if ($bad.ContainsKey($f)) { $status = $f; $reason = $bad[$f]; break }
  }
  if ($reachable -eq $false) {
    $reason = 'Printer is not connected: it cannot be reached on the network (' + $r.target.host + '). Turn it on and connect it to the same Wi-Fi / LAN as this computer, then click Scan.'
    $status = 'Not connected'
  }
  $out += [PSCustomObject]@{
    name = $r.p.Name
    ready = (-not $reason)
    status = $(if ($status -eq 'Normal') { 'Ready' } elseif ($status -eq 'UserIntervention') { 'Needs attention' } else { $status })
    reason = $reason
    host = $(if ($r.target) { [string]$r.target.host } else { $null })
    port = $(if ($r.target) { [int]$r.target.port } else { $null })
    reachable = $reachable
  }
}
@($out) | ConvertTo-Json -Depth 3 -Compress
`.trim();

// Native WPF XPS print pipeline (cleanly supports v4 Microsoft IPP Class Drivers without GDI-to-XPS banding corruption)
// Flattens to opaque 24bppRgb and pre-rotates landscape sheets onto portrait physical media for physical trays.
const PS_SPOOL_PRINT = `
$ErrorActionPreference = 'Stop'
$printerName = $env:ANEX_PRINTER_NAME
$imagePath = $env:ANEX_IMAGE_PATH
$docName = if ($env:ANEX_DOC_NAME) { $env:ANEX_DOC_NAME } else { 'AnexDRAW Diagram' }
$copies = 1
if ([int]::TryParse($env:ANEX_COPIES, [ref]$copies)) {
  $copies = [Math]::Max(1, [Math]::Min(50, $copies))
}
$isLandscape = ($env:ANEX_LANDSCAPE -eq '1')
$useColor = ($env:ANEX_COLOR -eq '1')
$duplexMode = if ($env:ANEX_DUPLEX) { $env:ANEX_DUPLEX } else { 'Simplex' }
$paperName = if ($env:ANEX_PAPER_SIZE) { $env:ANEX_PAPER_SIZE } else { 'A4' }
$fitToPage = ($env:ANEX_FIT -ne '0')
$marginMm = 12.0
$marginParsed = 0.0
if ([double]::TryParse($env:ANEX_MARGIN_MM, [System.Globalization.NumberStyles]::Float, [System.Globalization.CultureInfo]::InvariantCulture, [ref]$marginParsed)) {
  $marginMm = [Math]::Max(0.0, [Math]::Min(40.0, $marginParsed))
}

$isVirtualPrinter = $printerName -match '(microsoft print to pdf|onenote|xps document writer|fax|pdf24|foxit|cute\\s*pdf|adobe pdf)'
$rotateLandscapeOntoPortrait = $isLandscape -and (-not $isVirtualPrinter)
$effectiveTicketLandscape = $isLandscape -and (-not $rotateLandscapeOntoPortrait)

Add-Type -AssemblyName System.Drawing
$srcImg = [System.Drawing.Image]::FromFile($imagePath)
$flatBmp = New-Object System.Drawing.Bitmap($srcImg.Width, $srcImg.Height, [System.Drawing.Imaging.PixelFormat]::Format24bppRgb)
$flatBmp.SetResolution(96, 96)
$fg = [System.Drawing.Graphics]::FromImage($flatBmp)
$fg.Clear([System.Drawing.Color]::White)
$fg.CompositingMode = [System.Drawing.Drawing2D.CompositingMode]::SourceCopy
$fg.DrawImage($srcImg, 0, 0, $srcImg.Width, $srcImg.Height)
$fg.Dispose()
$srcImg.Dispose()

if ($rotateLandscapeOntoPortrait) {
  $flatBmp.RotateFlip([System.Drawing.RotateFlipType]::Rotate270FlipNone)
}

try {
  $xpsPrinted = $false
  $xpsError = ''
  try {
    Add-Type -AssemblyName System.Printing
    Add-Type -AssemblyName ReachFramework
    Add-Type -AssemblyName PresentationCore
    Add-Type -AssemblyName PresentationFramework
    Add-Type -AssemblyName WindowsBase

    $lps = New-Object System.Printing.LocalPrintServer
    $queue = $lps.GetPrintQueue($printerName)
    if (-not $queue) { throw "PrintQueue not found: $printerName" }

    $outColors = @()
    try {
      $capsBefore = $queue.GetPrintCapabilities()
      if ($capsBefore -and $capsBefore.OutputColorCapability) {
        $outColors = @($capsBefore.OutputColorCapability | ForEach-Object { $_.ToString() })
      }
    } catch {}
    $driverSupportsColor = ($outColors.Count -eq 0) -or ($outColors -contains 'Color')
    $effectiveColor = $useColor -and $driverSupportsColor

    $ticket = $queue.DefaultPrintTicket.Clone()
    $ticket.PageOrientation = if ($effectiveTicketLandscape) { [System.Printing.PageOrientation]::Landscape } else { [System.Printing.PageOrientation]::Portrait }
    $ticket.CopyCount = $copies

    $mediaEnum = switch -Regex ($paperName.Trim()) {
      '^A3' { [System.Printing.PageMediaSizeName]::ISOA3 }
      '^A5' { [System.Printing.PageMediaSizeName]::ISOA5 }
      '^Letter' { [System.Printing.PageMediaSizeName]::NorthAmericaLetter }
      '^Legal' { [System.Printing.PageMediaSizeName]::NorthAmericaLegal }
      '^Tabloid' { [System.Printing.PageMediaSizeName]::NorthAmericaTabloid }
      default { [System.Printing.PageMediaSizeName]::ISOA4 }
    }
    $ticket.PageMediaSize = New-Object System.Printing.PageMediaSize($mediaEnum)

    try {
      if ($effectiveColor) {
        $ticket.OutputColor = [System.Printing.OutputColor]::Color
      } elseif ($outColors -contains 'Grayscale') {
        $ticket.OutputColor = [System.Printing.OutputColor]::Grayscale
      } elseif ($outColors -contains 'Monochrome') {
        $ticket.OutputColor = [System.Printing.OutputColor]::Monochrome
      } else {
        $ticket.OutputColor = [System.Printing.OutputColor]::Grayscale
      }
    } catch {}
    try {
      $ticket.Duplexing = switch ($duplexMode) {
        'Vertical' { [System.Printing.Duplexing]::TwoSidedLongEdge }
        'Horizontal' { [System.Printing.Duplexing]::TwoSidedShortEdge }
        default { [System.Printing.Duplexing]::OneSided }
      }
    } catch {}

    $validation = $queue.MergeAndValidatePrintTicket($queue.DefaultPrintTicket, $ticket)
    $validTicket = $validation.ValidatedPrintTicket

    $baseDims = switch ($mediaEnum) {
      ([System.Printing.PageMediaSizeName]::ISOA3) { @(1122.52, 1587.40) }
      ([System.Printing.PageMediaSizeName]::ISOA5) { @(559.37, 793.70) }
      ([System.Printing.PageMediaSizeName]::NorthAmericaLetter) { @(816.0, 1056.0) }
      ([System.Printing.PageMediaSizeName]::NorthAmericaLegal) { @(816.0, 1344.0) }
      ([System.Printing.PageMediaSizeName]::NorthAmericaTabloid) { @(1056.0, 1632.0) }
      default { @(793.70, 1122.52) }
    }
    $wDip = $baseDims[0]
    $hDip = $baseDims[1]
    if ($validTicket.PageMediaSize -and $validTicket.PageMediaSize.Width -gt 100 -and $validTicket.PageMediaSize.Height -gt 100) {
      $wDip = [double]$validTicket.PageMediaSize.Width
      $hDip = [double]$validTicket.PageMediaSize.Height
    }
    $pageW = if ($effectiveTicketLandscape) { [Math]::Max($wDip, $hDip) } else { [Math]::Min($wDip, $hDip) }
    $pageH = if ($effectiveTicketLandscape) { [Math]::Min($wDip, $hDip) } else { [Math]::Max($wDip, $hDip) }

    $marginDip = ($marginMm / 25.4) * 96.0
    $hwMinMarginDip = if ($isVirtualPrinter) { 0.0 } else { 14.0 }
    $effectiveMarginDip = [Math]::Max($marginDip, $hwMinMarginDip)
    try {
      $capsValid = $queue.GetPrintCapabilities($validTicket)
      $imgArea = $capsValid.PageImageableArea
      if ($imgArea -and $imgArea.OriginWidth -gt 0 -and $imgArea.OriginWidth -lt 36 -and [Math]::Abs(($imgArea.ExtentWidth + 2.0 * $imgArea.OriginWidth) - $pageW) -lt 30) {
        $effectiveMarginDip = [Math]::Max($effectiveMarginDip, [double]$imgArea.OriginWidth)
      }
    } catch {}

    $ms = New-Object System.IO.MemoryStream
    try {
      $flatBmp.Save($ms, [System.Drawing.Imaging.ImageFormat]::Png)
      $ms.Position = 0

      $bi = New-Object System.Windows.Media.Imaging.BitmapImage
      $bi.BeginInit()
      $bi.StreamSource = $ms
      $bi.CacheOption = [System.Windows.Media.Imaging.BitmapCacheOption]::OnLoad
      $bi.EndInit()
      $bi.Freeze()

      $availW = [Math]::Max(48.0, $pageW - (2.0 * $effectiveMarginDip))
      $availH = [Math]::Max(48.0, $pageH - (2.0 * $effectiveMarginDip))

      if ($fitToPage -or $bi.PixelWidth -gt $availW -or $bi.PixelHeight -gt $availH) {
        $ratio = [Math]::Min($availW / $bi.PixelWidth, $availH / $bi.PixelHeight)
      } else {
        $ratio = 1.0
      }
      $drawW = [Math]::Max(1.0, $bi.PixelWidth * $ratio)
      $drawH = [Math]::Max(1.0, $bi.PixelHeight * $ratio)
      $left = ($pageW - $drawW) / 2.0
      $top = ($pageH - $drawH) / 2.0

      $fp = New-Object System.Windows.Documents.FixedPage
      $fp.Width = $pageW
      $fp.Height = $pageH
      $fp.Background = [System.Windows.Media.Brushes]::White

      $imgCtrl = New-Object System.Windows.Controls.Image
      $imgCtrl.Source = $bi
      $imgCtrl.Width = $drawW
      $imgCtrl.Height = $drawH
      $imgCtrl.Stretch = [System.Windows.Media.Stretch]::Uniform
      [System.Windows.Media.RenderOptions]::SetBitmapScalingMode($imgCtrl, [System.Windows.Media.BitmapScalingMode]::Linear)
      [System.Windows.Controls.Canvas]::SetLeft($imgCtrl, $left)
      [System.Windows.Controls.Canvas]::SetTop($imgCtrl, $top)
      $fp.Children.Add($imgCtrl) | Out-Null

      $sz = New-Object System.Windows.Size($pageW, $pageH)
      $fp.Measure($sz)
      $fp.Arrange((New-Object System.Windows.Rect(0, 0, $pageW, $pageH)))
      $fp.UpdateLayout()

      try { $queue.CurrentJobSettings.Description = $docName } catch {}
      $writer = [System.Printing.PrintQueue]::CreateXpsDocumentWriter($queue)
      $writer.Write($fp, $validTicket)
      $xpsPrinted = $true
    } finally {
      $ms.Dispose()
    }
  } catch {
    $xpsError = $_.Exception.Message
    [Console]::Error.WriteLine("[AnexDRAW XPS Fallback] $xpsError")
    $xpsPrinted = $false
  }

  if (-not $xpsPrinted) {
    $pd = New-Object System.Drawing.Printing.PrintDocument
    $pd.DocumentName = $docName
    $pd.OriginAtMargins = $false
    $pd.PrinterSettings.PrinterName = $printerName
    if (-not $pd.PrinterSettings.IsValid) {
      $pd.Dispose()
      throw "Selected printer is invalid or unavailable ($printerName). $xpsError"
    }
    $pd.PrinterSettings.Copies = [int16]$copies
    if ($paperName) {
      foreach ($ps in $pd.PrinterSettings.PaperSizes) {
        if ($ps.PaperName -eq $paperName -or $ps.PaperName -match ("^" + [regex]::Escape($paperName) + "\\b")) {
          $pd.DefaultPageSettings.PaperSize = $ps
          break
        }
      }
    }
    $gdiColor = $useColor -and ($printerName -notmatch '(m126|m128|mono|monochrome|1020|1018|1108|p1102|m1136|m1005)')
    $pd.DefaultPageSettings.Landscape = $effectiveTicketLandscape
    $pd.DefaultPageSettings.Color = $gdiColor
    if ($duplexMode -and $pd.PrinterSettings.CanDuplex) {
      $pd.PrinterSettings.Duplex = [System.Drawing.Printing.Duplex]::$duplexMode
    }
    $marginHundredths = [int]([Math]::Max(15, [Math]::Min(150, [Math]::Round(($marginMm / 25.4) * 100.0))))
    $pd.DefaultPageSettings.Margins = New-Object System.Drawing.Printing.Margins($marginHundredths, $marginHundredths, $marginHundredths, $marginHundredths)
    $pd.add_QueryPageSettings({
      param($s, $e)
      $e.PageSettings.Landscape = $effectiveTicketLandscape
      $e.PageSettings.Color = $gdiColor
    })

    try {
      $handler = [System.Drawing.Printing.PrintPageEventHandler]{
        param($sender, $e)
        $e.Graphics.PageUnit = [System.Drawing.GraphicsUnit]::Display
        $e.Graphics.Clear([System.Drawing.Color]::White)
        $pb = $e.PageBounds
        $m = $e.PageSettings.Margins
        $hx = 0
        $hy = 0
        try {
          if (-not [single]::IsNaN($e.PageSettings.HardMarginX) -and $e.PageSettings.HardMarginX -ge 0 -and $e.PageSettings.HardMarginX -le 50) {
            $hx = [int][Math]::Round($e.PageSettings.HardMarginX)
          }
          if (-not [single]::IsNaN($e.PageSettings.HardMarginY) -and $e.PageSettings.HardMarginY -ge 0 -and $e.PageSettings.HardMarginY -le 50) {
            $hy = [int][Math]::Round($e.PageSettings.HardMarginY)
          }
        } catch {}
        $areaLeft = [Math]::Max(0, $m.Left - $hx)
        $areaTop = [Math]::Max(0, $m.Top - $hy)
        $areaW = [Math]::Max(100, $pb.Width - $m.Left - $m.Right)
        $areaH = [Math]::Max(100, $pb.Height - $m.Top - $m.Bottom)
        if ($fitToPage -or $flatBmp.Width -gt $areaW -or $flatBmp.Height -gt $areaH) {
          $ratio = [Math]::Min($areaW / $flatBmp.Width, $areaH / $flatBmp.Height)
        } else {
          $ratio = 1.0
        }
        $w = [int]([Math]::Max(1, $flatBmp.Width * $ratio))
        $h = [int]([Math]::Max(1, $flatBmp.Height * $ratio))
        $x = $areaLeft + [int](($areaW - $w) / 2)
        $y = $areaTop + [int](($areaH - $h) / 2)
        $e.Graphics.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
        $e.Graphics.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::Half
        $destRect = New-Object System.Drawing.Rectangle($x, $y, $w, $h)
        $e.Graphics.DrawImage($flatBmp, $destRect, 0, 0, $flatBmp.Width, $flatBmp.Height, [System.Drawing.GraphicsUnit]::Pixel)
        $e.HasMorePages = $false
      }
      $pd.add_PrintPage($handler)
      $pd.Print()
    } finally {
      $pd.Dispose()
    }
  }
} finally {
  $flatBmp.Dispose()
}
`.trim();

// Composes the exact physical sheet (portrait media, landscape content pre-rotated, margins,
// fit) as one JPEG, so the printer receives a finished page and no driver can rescale it.
const PS_RENDER_PAGE_JPEG = `
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Drawing
$inv = [System.Globalization.CultureInfo]::InvariantCulture
$pageWmm = [double]::Parse($env:ANEX_PAGE_W_MM, $inv)
$pageHmm = [double]::Parse($env:ANEX_PAGE_H_MM, $inv)
$dpi = [int]$env:ANEX_DPI
$marginMm = [double]::Parse($env:ANEX_MARGIN_MM, $inv)
$isLandscape = ($env:ANEX_LANDSCAPE -eq '1')
$fitToPage = ($env:ANEX_FIT -ne '0')
$maxBytes = [long]$env:ANEX_MAX_BYTES

$pageW = [int][Math]::Round($pageWmm / 25.4 * $dpi)
$pageH = [int][Math]::Round($pageHmm / 25.4 * $dpi)
$marginPx = $marginMm / 25.4 * $dpi

$src = [System.Drawing.Image]::FromFile($env:ANEX_IMAGE_PATH)
$img = New-Object System.Drawing.Bitmap($src.Width, $src.Height, [System.Drawing.Imaging.PixelFormat]::Format24bppRgb)
$g0 = [System.Drawing.Graphics]::FromImage($img)
$g0.Clear([System.Drawing.Color]::White)
$g0.DrawImage($src, 0, 0, $src.Width, $src.Height)
$g0.Dispose()
$src.Dispose()
if ($isLandscape) { $img.RotateFlip([System.Drawing.RotateFlipType]::Rotate270FlipNone) }

$page = New-Object System.Drawing.Bitmap($pageW, $pageH, [System.Drawing.Imaging.PixelFormat]::Format24bppRgb)
$page.SetResolution($dpi, $dpi)
$g = [System.Drawing.Graphics]::FromImage($page)
$g.Clear([System.Drawing.Color]::White)
$g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
$g.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality
$g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::HighQuality

$availW = [Math]::Max(10.0, $pageW - 2.0 * $marginPx)
$availH = [Math]::Max(10.0, $pageH - 2.0 * $marginPx)
$fitRatio = [Math]::Min($availW / $img.Width, $availH / $img.Height)
$ratio = if ($fitToPage) { $fitRatio } else { [Math]::Min($fitRatio, $dpi / 96.0) }
$w = [Math]::Max(1.0, $img.Width * $ratio)
$h = [Math]::Max(1.0, $img.Height * $ratio)
$x = ($pageW - $w) / 2.0
$y = ($pageH - $h) / 2.0
$attrs = New-Object System.Drawing.Imaging.ImageAttributes
$attrs.SetWrapMode([System.Drawing.Drawing2D.WrapMode]::TileFlipXY)
$dest = New-Object System.Drawing.Rectangle([int][Math]::Round($x), [int][Math]::Round($y), [int][Math]::Round($w), [int][Math]::Round($h))
$g.DrawImage($img, $dest, 0, 0, $img.Width, $img.Height, [System.Drawing.GraphicsUnit]::Pixel, $attrs)
$g.Dispose()
$img.Dispose()

$codec = [System.Drawing.Imaging.ImageCodecInfo]::GetImageEncoders() | Where-Object { $_.MimeType -eq 'image/jpeg' } | Select-Object -First 1
foreach ($q in @(92, 85, 75, 60)) {
  $ep = New-Object System.Drawing.Imaging.EncoderParameters(1)
  $ep.Param[0] = New-Object System.Drawing.Imaging.EncoderParameter([System.Drawing.Imaging.Encoder]::Quality, [long]$q)
  $page.Save($env:ANEX_OUT_PATH, $codec, $ep)
  $ep.Dispose()
  if ($maxBytes -le 0 -or (Get-Item $env:ANEX_OUT_PATH).Length -le $maxBytes) { break }
}
$page.Dispose()
[Console]::Out.Write($pageW.ToString() + 'x' + $pageH.ToString() + '@' + $dpi.ToString())
`.trim();

function encodePowershellScript(script: string): string {
  return Buffer.from(script, 'utf16le').toString('base64');
}

function isRunningInContainer(): boolean {
  if (process.env.container) return true;
  try {
    return fsSync.existsSync('/.dockerenv');
  } catch {
    return false;
  }
}

/** Spooler state + network reachability for one printer (or all when name is omitted). Windows only. */
export async function probePrinterHealth(name?: string): Promise<PrinterHealth[]> {
  const { stdout } = await execFileAsync(
    'powershell.exe',
    ['-NoProfile', '-NonInteractive', '-EncodedCommand', encodePowershellScript(PS_PRINTER_HEALTH)],
    { timeout: 15000, maxBuffer: 2 * 1024 * 1024, env: { ...process.env, ANEX_PRINTER_NAME: name || '' } }
  );
  const trimmed = String(stdout || '').trim();
  if (!trimmed) return [];
  const parsed = JSON.parse(trimmed) as PrinterHealth[] | PrinterHealth;
  const rows = (Array.isArray(parsed) ? parsed : [parsed]).filter((row) => row && typeof row.name === 'string');
  const now = Date.now();
  for (const row of rows) {
    const prev = printerDetailsCache.get(row.name);
    printerDetailsCache.set(row.name, {
      ...prev,
      updatedAt: prev?.updatedAt ?? 0,
      healthReady: row.ready !== false,
      healthStatus: row.status || undefined,
      healthReason: row.reason || undefined,
      healthAt: now,
    });
  }
  return rows;
}

function scheduleHealthWarmup(): void {
  if (process.platform !== 'win32' || process.env.VITEST || process.env.NODE_ENV === 'test' || healthWarmupInFlight) {
    return;
  }
  healthWarmupInFlight = probePrinterHealth()
    .then(() => undefined)
    .catch(() => undefined)
    .finally(() => {
      healthWarmupInFlight = null;
    });
}

function scheduleWarmups(): void {
  if (process.platform !== 'win32' || process.env.VITEST || process.env.NODE_ENV === 'test') {
    return;
  }

  scheduleHealthWarmup();

  if (!statusWarmupInFlight) {
    statusWarmupInFlight = execFileAsync(
      'powershell.exe',
      ['-NoProfile', '-NonInteractive', '-EncodedCommand', encodePowershellScript(PS_SPOOLER_STATUS)],
      { timeout: 10000, maxBuffer: 2 * 1024 * 1024 }
    )
      .then(({ stdout }) => {
        const trimmed = String(stdout || '').trim();
        if (!trimmed) return;
        const parsed = JSON.parse(trimmed) as Array<Partial<PrinterInfo>> | Partial<PrinterInfo>;
        const rows = Array.isArray(parsed) ? parsed : [parsed];
        const now = Date.now();
        for (const row of rows) {
          if (!row?.name) continue;
          const prev = printerDetailsCache.get(row.name);
          printerDetailsCache.set(row.name, {
            ...prev,
            isDefault: Boolean(row.isDefault),
            isOnline: row.isOnline !== false,
            status: typeof row.status === 'string' && row.status ? row.status : 'Ready',
            portName: typeof row.portName === 'string' ? row.portName : prev?.portName || '',
            driverName: typeof row.driverName === 'string' ? row.driverName : prev?.driverName || '',
            updatedAt: now,
          });
        }
      })
      .catch(() => {})
      .finally(() => {
        statusWarmupInFlight = null;
      });
  }

  if (!capabilityWarmupInFlight) {
    capabilityWarmupInFlight = execFileAsync(
      'powershell.exe',
      ['-NoProfile', '-NonInteractive', '-EncodedCommand', encodePowershellScript(PS_PROBE_CAPABILITIES)],
      { timeout: 35000, maxBuffer: 2 * 1024 * 1024 }
    )
      .then(({ stdout }) => {
        const trimmed = String(stdout || '').trim();
        if (!trimmed) return;
        const parsed = JSON.parse(trimmed) as Array<Partial<CachedPrinterDetails> & { name?: string }> | (Partial<CachedPrinterDetails> & { name?: string });
        const rows = Array.isArray(parsed) ? parsed : [parsed];
        const now = Date.now();
        for (const row of rows) {
          if (!row?.name) continue;
          const prev = printerDetailsCache.get(row.name);
          printerDetailsCache.set(row.name, {
            ...prev,
            supportsColor: Boolean(row.supportsColor),
            canDuplex: Boolean(row.canDuplex),
            maximumCopies: typeof row.maximumCopies === 'number' && row.maximumCopies > 0 ? row.maximumCopies : 99,
            isValid: row.isValid !== false,
            paperSizes: Array.isArray(row.paperSizes) && row.paperSizes.length > 0 ? row.paperSizes : ['A4', 'Letter'],
            resolutions: Array.isArray(row.resolutions) && row.resolutions.length > 0 ? row.resolutions : ['Medium', 'High'],
            capabilitiesProbed: true,
            updatedAt: now,
          });
        }
      })
      .catch(() => {})
      .finally(() => {
        capabilityWarmupInFlight = null;
      });
  }
}

async function listWindowsPrintersFast(): Promise<PrinterInfo[]> {
  const [devicesRes, defaultRes, hklmRes] = await Promise.all([
    execFileAsync('reg.exe', ['query', 'HKCU\\Software\\Microsoft\\Windows NT\\CurrentVersion\\Devices'], { timeout: 3000 }).catch(() => ({ stdout: '' })),
    execFileAsync('reg.exe', ['query', 'HKCU\\Software\\Microsoft\\Windows NT\\CurrentVersion\\Windows', '/v', 'Device'], { timeout: 3000 }).catch(() => ({ stdout: '' })),
    execFileAsync('reg.exe', ['query', 'HKLM\\SYSTEM\\CurrentControlSet\\Control\\Print\\Printers'], { timeout: 3000 }).catch(() => ({ stdout: '' })),
  ]);

  let defaultName = '';
  const defMatch = String(defaultRes.stdout || '').match(/^\s*Device\s+REG_SZ\s+([^,\r\n]+)/im);
  if (defMatch) {
    defaultName = defMatch[1].trim();
  }

  const nameSet = new Set<string>();
  const portHintMap = new Map<string, string>();

  for (const line of String(devicesRes.stdout || '').split(/\r?\n/)) {
    const m = line.match(/^\s{2,}(.+?)\s{2,}REG_SZ\s+(.+?)\s*$/);
    if (m) {
      const name = m[1].trim();
      const val = m[2].trim();
      if (name) {
        nameSet.add(name);
        const portPart = val.split(',').slice(1).join(',').trim();
        if (portPart) portHintMap.set(name, portPart);
      }
    }
  }

  const hklmPrefix = 'HKEY_LOCAL_MACHINE\\SYSTEM\\CurrentControlSet\\Control\\Print\\Printers\\';
  for (const line of String(hklmRes.stdout || '').split(/\r?\n/)) {
    const trimmed = line.trim();
    if (trimmed.startsWith(hklmPrefix)) {
      const name = trimmed.slice(hklmPrefix.length).trim();
      if (name) nameSet.add(name);
    }
  }

  const now = Date.now();
  let needsWarmup = false;

  const printers: PrinterInfo[] = Array.from(nameSet).map((name) => {
    const cached = printerDetailsCache.get(name);
    const isFresh = cached && now - cached.updatedAt < CAPABILITY_CACHE_TTL_MS;
    if (!isFresh || !cached?.capabilitiesProbed) {
      needsWarmup = true;
    }
    if (!cached?.healthAt || now - cached.healthAt > HEALTH_CACHE_TTL_MS) {
      scheduleHealthWarmup();
    }

    const isVirtual = VIRTUAL_PRINTER_RE.test(name);
    const inferredColor = !MONO_PRINTER_RE.test(name);
    const healthBlocked = cached?.healthReady === false;
    const isOnline = !healthBlocked && (cached?.isOnline !== undefined ? cached.isOnline : true);

    return {
      name,
      isDefault: defaultName ? name === defaultName : Boolean(cached?.isDefault),
      supportsColor: cached?.supportsColor !== undefined ? cached.supportsColor : inferredColor,
      canDuplex: Boolean(cached?.canDuplex),
      maximumCopies: cached?.maximumCopies && cached.maximumCopies > 0 ? cached.maximumCopies : 99,
      isValid: cached?.isValid !== undefined ? cached.isValid : isOnline,
      isVirtual,
      isOnline,
      status: healthBlocked ? cached?.healthStatus || 'Not ready' : cached?.status || (isOnline ? 'Ready' : 'Offline'),
      statusReason: healthBlocked ? cached?.healthReason : undefined,
      portName: cached?.portName || portHintMap.get(name) || '',
      driverName: cached?.driverName || '',
      paperSizes: cached?.paperSizes && cached.paperSizes.length > 0 ? cached.paperSizes : ['A4', 'Letter', 'Legal', 'A3'],
      resolutions: cached?.resolutions && cached.resolutions.length > 0 ? cached.resolutions : ['High', 'Medium', 'Low'],
    };
  });

  if (needsWarmup) {
    scheduleWarmups();
  }

  return printers.sort(
    (a, b) => Number(b.isDefault) - Number(a.isDefault) || Number(b.isOnline) - Number(a.isOnline) || a.name.localeCompare(b.name)
  );
}

async function listCupsPrinters(): Promise<PrinterInfo[]> {
  try {
    const { stdout } = await execFileAsync('lpstat', ['-p', '-d'], { timeout: 2500 });
    const lines = String(stdout || '').split(/\r?\n/);
    let defaultName = '';
    const printers: PrinterInfo[] = [];
    for (const line of lines) {
      const defMatch = line.match(/^system default destination:\s*(.+)$/i);
      if (defMatch) {
        defaultName = defMatch[1].trim();
        continue;
      }
      const pMatch = line.match(/^printer\s+(\S+)\s+(.*)$/i);
      if (pMatch) {
        const name = pMatch[1].trim();
        const rest = pMatch[2].trim();
        const isDisabled = /disabled/i.test(rest);
        printers.push({
          name,
          isDefault: false,
          supportsColor: !MONO_PRINTER_RE.test(name),
          canDuplex: false,
          maximumCopies: 99,
          isValid: !isDisabled,
          isVirtual: VIRTUAL_PRINTER_RE.test(name),
          isOnline: !isDisabled,
          status: isDisabled ? 'Offline' : 'Ready',
          portName: 'CUPS',
          driverName: 'CUPS',
          paperSizes: ['A4', 'Letter', 'A3', 'Legal'],
          resolutions: ['Medium', 'High'],
        });
      }
    }
    return printers
      .map((p) => ({ ...p, isDefault: Boolean(defaultName && p.name === defaultName) }))
      .sort((a, b) => Number(b.isDefault) - Number(a.isDefault) || a.name.localeCompare(b.name));
  } catch {
    return [];
  }
}

export async function listSystemPrintersWithEnvironment(options: { refreshHealth?: boolean } = {}): Promise<PrintersDiscoveryResult> {
  const startedAt = Date.now();

  // First listing (or Scan): wait briefly for the reachability probe so a printer that is
  // not connected is never shown as Ready / auto-selected.
  if (process.platform === 'win32' && !process.env.VITEST && process.env.NODE_ENV !== 'test') {
    const anyHealth = Array.from(printerDetailsCache.values()).some((d) => d.healthAt);
    if (options.refreshHealth || !anyHealth) {
      await Promise.race([
        (healthWarmupInFlight && !options.refreshHealth ? healthWarmupInFlight : probePrinterHealth().then(() => undefined)).catch(() => undefined),
        new Promise((resolve) => setTimeout(resolve, 4500)),
      ]);
    }
  }
  const inContainer = isRunningInContainer();

  if (process.platform !== 'win32') {
    const cupsPrinters = await listCupsPrinters();
    return {
      printers: cupsPrinters,
      environment: {
        platform: process.platform,
        isContainer: inContainer,
        supportsDirectSpool: cupsPrinters.length > 0,
        discoveryMs: Date.now() - startedAt,
        reason:
          cupsPrinters.length > 0
            ? undefined
            : inContainer
              ? 'Running inside Linux/Docker container; use Browser System Print to access your local & Wi-Fi printers.'
              : 'No CUPS printers configured on server; use Browser System Print to access local & Wi-Fi printers.',
      },
    };
  }

  const printers = await listWindowsPrintersFast();
  return {
    printers,
    environment: {
      platform: process.platform,
      isContainer: false,
      supportsDirectSpool: true,
      discoveryMs: Date.now() - startedAt,
    },
  };
}

export async function listSystemPrinters(): Promise<PrinterInfo[]> {
  const result = await listSystemPrintersWithEnvironment();
  return result.printers;
}

export function validatePrintJobPayload(body: Partial<PrintJobRequest>): string | null {
  if (typeof body.printerName !== 'string' || body.printerName.trim().length === 0) {
    return 'printerName is required';
  }
  if (typeof body.imageDataUrl !== 'string' || !body.imageDataUrl.startsWith('data:image/png;base64,')) {
    return 'imageDataUrl must be a base64 PNG data URL';
  }
  const b64 = body.imageDataUrl.slice('data:image/png;base64,'.length);
  if (!b64 || Buffer.byteLength(b64, 'base64') > MAX_PRINT_IMAGE_BYTES) {
    return 'Rendered diagram image is empty or exceeds 12MB limit';
  }
  if (body.copies !== undefined && (!Number.isInteger(body.copies) || body.copies < 1 || body.copies > 50)) {
    return 'copies must be an integer between 1 and 50';
  }
  if (body.duplex !== undefined && !VALID_DUPLEX.has(body.duplex)) {
    return 'duplex must be Simplex, Vertical, or Horizontal';
  }
  return null;
}

export async function printToSystemPrinter(req: PrintJobRequest): Promise<PrintJobResult> {
  const printers = await listSystemPrinters();
  const matched = printers.find((p) => p.name === req.printerName);
  if (!matched) {
    throw new Error(`Printer not found: ${req.printerName}`);
  }

  const b64 = req.imageDataUrl.slice('data:image/png;base64,'.length);
  const pngBuffer = Buffer.from(b64, 'base64');
  const tmpFile = path.join(os.tmpdir(), `anexdraw-print-${crypto.randomBytes(6).toString('hex')}.png`);
  const copies = Math.max(1, Math.min(50, Math.round(req.copies || 1)));
  const landscape = req.landscape !== false;
  const paperSize = (req.paperSize || matched.paperSizes[0] || 'A4').trim();
  const docName = ((req.title || 'AnexDRAW Diagram').trim().slice(0, 80)) || 'AnexDRAW Diagram';
  const duplex = req.duplex && VALID_DUPLEX.has(req.duplex) ? req.duplex : 'Simplex';
  const marginMm = typeof req.marginMm === 'number' && Number.isFinite(req.marginMm) ? Math.max(0, Math.min(40, req.marginMm)) : 12;

  const baseResult = { queued: true, printerName: matched.name, copies, paperSize, landscape, documentName: docName };

  // Pre-flight: never hand a job to a printer we cannot reach — its driver would show a
  // blocking "Waiting for printer connection..." dialog on this machine.
  if (process.platform === 'win32' && !matched.isVirtual && !process.env.VITEST && process.env.NODE_ENV !== 'test') {
    const health = await probePrinterHealth(matched.name).catch(() => [] as PrinterHealth[]);
    const row = health.find((h) => h.name === matched.name);

    // Network printer that speaks IPP: send the finished page straight to it (exact size,
    // orientation and resolution), skipping the Windows driver entirely.
    if (IPP_DIRECT_ENABLED && row?.host && row.reachable !== false) {
      const target: IppTarget = { host: row.host, port: 631, path: '/ipp/print', timeoutMs: 5000 };
      const attrs = await ippGetPrinterAttributes(target).catch(() => null);
      if (attrs && (attrs['document-format-supported'] || []).includes('image/jpeg')) {
        const blocked = describeBlockingState(attrs);
        if (blocked) {
          throw new Error(`Printer not ready: ${matched.name} — ${blocked}`);
        }
        await fs.writeFile(tmpFile, pngBuffer);
        try {
          await printPageViaIpp(target, attrs, {
            imagePath: tmpFile,
            printerName: matched.name,
            docName,
            copies,
            landscape,
            paperSize,
            color: req.color !== false,
            duplex,
            fitToPage: req.fitToPage !== false,
            marginMm,
          });
        } finally {
          await fs.unlink(tmpFile).catch(() => {});
        }
        return { ...baseResult, via: 'ipp' };
      }
    }

    if (row && row.ready === false) {
      throw new Error(`Printer not ready: ${matched.name} — ${row.reason || row.status}`);
    }
  }

  await fs.writeFile(tmpFile, pngBuffer);
  try {
    if (process.platform === 'win32') {
      await execFileAsync(
        'powershell.exe',
        ['-NoProfile', '-NonInteractive', '-STA', '-EncodedCommand', encodePowershellScript(PS_SPOOL_PRINT)],
        {
          // If the driver blocks (e.g. its "Waiting for printer connection..." dialog), the
          // process is killed, which also closes that dialog.
          timeout: PRINT_SPOOL_TIMEOUT_MS,
          killSignal: 'SIGKILL',
          env: {
            ...process.env,
            ANEX_PRINTER_NAME: matched.name,
            ANEX_IMAGE_PATH: tmpFile,
            ANEX_COPIES: String(copies),
            ANEX_LANDSCAPE: landscape ? '1' : '0',
            ANEX_COLOR: req.color !== false && matched.supportsColor ? '1' : '0',
            ANEX_DUPLEX: duplex,
            ANEX_PAPER_SIZE: paperSize,
            ANEX_FIT: req.fitToPage === false ? '0' : '1',
            ANEX_MARGIN_MM: String(marginMm),
            ANEX_DOC_NAME: docName,
          },
        }
      );
    } else {
      const lpArgs = [
        '-d',
        matched.name,
        '-n',
        String(copies),
        '-t',
        docName,
        '-o',
        landscape ? 'landscape' : 'portrait',
        '-o',
        `media=${paperSize}`,
      ];
      if (req.fitToPage !== false) {
        lpArgs.push('-o', 'fit-to-page');
      }
      lpArgs.push(tmpFile);
      await execFileAsync('lp', lpArgs, { timeout: 25000 });
    }
  } catch (err) {
    const e = err as { killed?: boolean; signal?: string; code?: string; stderr?: string; message?: string };
    if (e && (e.killed || e.signal === 'SIGKILL' || e.code === 'ETIMEDOUT')) {
      printerDetailsCache.set(matched.name, {
        ...printerDetailsCache.get(matched.name),
        updatedAt: printerDetailsCache.get(matched.name)?.updatedAt ?? 0,
        healthReady: false,
        healthStatus: 'Not responding',
        healthReason: 'Printer did not respond — it is probably not connected. Check that it is on and on the same network.',
        healthAt: Date.now(),
      });
      throw new Error(
        `Printer not ready: ${matched.name} — it did not respond within ${Math.round(PRINT_SPOOL_TIMEOUT_MS / 1000)}s (probably not connected). ` +
          'Check that it is on and on the same network, then click Scan, or use Browser Print.'
      );
    }
    const detail = (e && typeof e.stderr === 'string' && e.stderr.trim().split(/\r?\n/).find((line) => line.trim())) || (e && e.message) || 'unknown error';
    throw new Error(`Print failed on ${matched.name}: ${detail}`);
  } finally {
    await fs.unlink(tmpFile).catch(() => {});
  }

  return { ...baseResult, via: 'spooler' };
}

const IPP_DIRECT_ENABLED = process.env.ANEX_PRINT_DIRECT_IPP !== '0';

function ippUpper(values: IppValue[] | undefined, fallback: number): number {
  const v = values?.[0];
  if (typeof v === 'number') return v;
  if (v && typeof v === 'object' && 'upper' in v) return v.upper;
  return fallback;
}

interface IppPageJob {
  imagePath: string;
  printerName: string;
  docName: string;
  copies: number;
  landscape: boolean;
  paperSize: string;
  color: boolean;
  duplex: string;
  fitToPage: boolean;
  marginMm: number;
}

/** Renders the full physical sheet as a JPEG and submits it with an IPP Print-Job. */
async function printPageViaIpp(target: IppTarget, attrs: IppAttributes, job: IppPageJob): Promise<void> {
  const media = resolvePwgMedia(job.paperSize);
  const mediaSupported = (attrs['media-supported'] || []).map(String);
  if (mediaSupported.length && !mediaSupported.includes(media.keyword)) {
    const offered = Object.entries(PWG_MEDIA)
      .filter(([, m]) => mediaSupported.includes(m.keyword))
      .map(([k]) => k);
    throw new Error(
      `Print failed on ${job.printerName}: paper ${job.paperSize} is not supported by this printer` +
        (offered.length ? ` (use ${offered.join(', ')})` : '')
    );
  }

  // Highest resolution the printer takes, limited by its largest accepted JPEG.
  const resolutions = (attrs['printer-resolution-supported'] || [])
    .map((r) => (r && typeof r === 'object' && 'x' in r && r.units === 3 ? r.x : 0))
    .filter((x) => x > 0);
  const maxDpi = Math.min(600, resolutions.length ? Math.max(...resolutions) : 600);
  const maxX = ippUpper(attrs['jpeg-x-dimension-supported'], 6000) || 6000;
  const maxY = ippUpper(attrs['jpeg-y-dimension-supported'], 6000) || 6000;
  const dpi = Math.max(150, Math.min(maxDpi, Math.floor(Math.min(maxX / (media.wMm / 25.4), maxY / (media.hMm / 25.4)))));
  const maxBytes = (ippUpper(attrs['jpeg-k-octets-supported'], 10240) || 10240) * 1024;

  // Never put content inside the printer's unprintable edge (values are in 1/100 mm).
  const hwMarginMm =
    Math.max(
      ...['top', 'bottom', 'left', 'right'].map((side) =>
        Math.max(0, ...(attrs[`media-${side}-margin-supported`] || []).map((v) => (typeof v === 'number' ? v : 0)))
      )
    ) / 100;
  const marginMm = Math.max(job.marginMm, hwMarginMm + 0.5);

  const jpegPath = job.imagePath.replace(/\.png$/i, '') + '-page.jpg';
  try {
    await execFileAsync('powershell.exe', ['-NoProfile', '-NonInteractive', '-EncodedCommand', encodePowershellScript(PS_RENDER_PAGE_JPEG)], {
      timeout: 45000,
      env: {
        ...process.env,
        ANEX_IMAGE_PATH: job.imagePath,
        ANEX_OUT_PATH: jpegPath,
        ANEX_PAGE_W_MM: String(media.wMm),
        ANEX_PAGE_H_MM: String(media.hMm),
        ANEX_DPI: String(dpi),
        ANEX_MARGIN_MM: String(marginMm),
        ANEX_LANDSCAPE: job.landscape ? '1' : '0',
        ANEX_FIT: job.fitToPage ? '1' : '0',
        ANEX_MAX_BYTES: String(maxBytes),
      },
    });
    const jpeg = await fs.readFile(jpegPath);

    const colorModes = (attrs['print-color-mode-supported'] || []).map(String);
    const colorMode = job.color && colorModes.includes('color') ? 'color' : colorModes.includes('monochrome') ? 'monochrome' : undefined;
    const sidesWanted = job.duplex === 'Vertical' ? 'two-sided-long-edge' : job.duplex === 'Horizontal' ? 'two-sided-short-edge' : 'one-sided';
    const sides = (attrs['sides-supported'] || []).map(String).includes(sidesWanted) ? sidesWanted : undefined;
    const maxCopies = ippUpper(attrs['copies-supported'], 1) || 1;

    await ippPrintJob(
      { ...target, timeoutMs: 90000 },
      {
        jobName: job.docName,
        documentFormat: 'image/jpeg',
        copies: Math.min(job.copies, Math.max(1, maxCopies)),
        media: media.keyword,
        orientation: 3, // content is already laid out on the portrait sheet
        colorMode,
        sides,
      },
      jpeg
    );
  } catch (err) {
    const msg = (err as Error)?.message || 'unknown error';
    if (/^Print failed on /.test(msg)) throw err;
    if (/timed out|ECONNREFUSED|EHOSTUNREACH|ENETUNREACH|ECONNRESET|socket hang up/i.test(msg)) {
      throw new Error(`Printer not ready: ${job.printerName} — lost connection while sending the page (${msg}). Check the printer and try again.`);
    }
    throw new Error(`Print failed on ${job.printerName}: ${msg}`);
  } finally {
    await fs.unlink(jpegPath).catch(() => {});
  }
}
