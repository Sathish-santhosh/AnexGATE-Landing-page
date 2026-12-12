import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class OAuthQueryDto {
  @ApiPropertyOptional({ description: 'Set to 1 to generate a CSRF state token', example: '1' })
  getState?: string;

  @ApiPropertyOptional({ description: 'OAuth2 authorization code returned by provider' })
  code?: string;

  @ApiPropertyOptional({ description: 'OAuth2 error code if authorization failed' })
  error?: string;

  @ApiPropertyOptional({ description: 'Encoded state string (cId, token, domain, redirect, path, relay)' })
  state?: string;

  @ApiPropertyOptional({ description: 'OAuth2 refresh token' })
  refresh_token?: string;

  @ApiPropertyOptional({ description: 'Google user ID (used for multi-account /google)' })
  userId?: string;

  @ApiPropertyOptional({ description: 'Set to 1 to clear the auth-token cookie', example: '1' })
  doLogout?: string;
}

export class OAuthTokenResponseDto {
  @ApiProperty({ description: 'OAuth2 access token', example: 'ya29.a0AfH6SM...' })
  access_token!: string;

  @ApiPropertyOptional({ description: 'Token expiration in seconds', example: 3599 })
  expires_in?: number;
}

export class ProxyQueryDto {
  @ApiProperty({ description: 'Target HTTP/HTTPS URL to fetch (SSRF-validated)', example: 'https://example.com/diagram.xml' })
  url!: string;

  @ApiPropertyOptional({ description: 'Set to 1 to return base64-encoded response', example: '1' })
  base64?: string;
}

export class ExportRequestDto {
  @ApiPropertyOptional({ description: 'Export format (png, jpg, pdf, svg, xml)', example: 'png' })
  format?: string;

  @ApiPropertyOptional({ description: 'Diagram XML or HTML payload' })
  xml?: string;

  @ApiPropertyOptional({ description: 'Output filename', example: 'diagram.png' })
  filename?: string;
}

export class EmbedQueryDto {
  @ApiPropertyOptional({ description: 'Semicolon-separated stencil/shape library names or *', example: 'basic;bpmn' })
  s?: string;

  @ApiPropertyOptional({ description: 'URL(s) to pre-fetch into GraphViewer.cachedUrls', example: 'https://example.com/diagram.drawio' })
  fetch?: string;

  @ApiPropertyOptional({ description: 'Set to 1 to load viewer-static.min.js from test.draw.io', example: '1' })
  dev?: string;

  @ApiPropertyOptional({ description: 'Pass ?stats to view deployment stats HTML' })
  stats?: string;
}

export class LogRequestDto {
  @ApiPropertyOptional({ description: 'Client log/error message', example: 'clientError:Test:url:https://app.diagrams.net' })
  msg?: string;

  @ApiPropertyOptional({ description: 'Log severity (CONFIG, WARNING, SEVERE)', example: 'SEVERE' })
  severity?: string;

  @ApiPropertyOptional({ description: 'Client app version', example: '24.0.0' })
  v?: string;

  @ApiPropertyOptional({ description: 'JavaScript stack trace' })
  stack?: string;
}

export class ErrorResponseDto {
  @ApiProperty({ description: 'HTTP status code', example: 400 })
  statusCode!: number;

  @ApiProperty({ description: 'Error description', example: 'Bad Request' })
  message!: string;
}

export class SaveDiagramRequestDto {
  @ApiPropertyOptional({ description: 'Optional existing diagram ID to update', example: 'lab-ospf-01' })
  id?: string;

  @ApiProperty({ description: 'Diagram title', example: 'OSPF Lab Topology' })
  title!: string;

  @ApiPropertyOptional({ description: 'Author or student name', example: 'CSE-B Batch 2' })
  author?: string;

  @ApiPropertyOptional({ description: 'Category tag', example: 'Networking Lab' })
  category?: string;

  @ApiProperty({ description: 'Serialized mxGraphModel or mxfile XML' })
  xml!: string;
}

export class DiagramSummaryDto {
  @ApiProperty({ example: 'lab-ospf-01' })
  id!: string;

  @ApiProperty({ example: 'OSPF Lab Topology' })
  title!: string;

  @ApiProperty({ example: 'CSE-B Batch 2' })
  author!: string;

  @ApiProperty({ example: 'Networking Lab' })
  category!: string;

  @ApiProperty({ example: 18 })
  cellCount!: number;

  @ApiProperty({ example: '2026-12-02T10:00:00.000Z' })
  createdAt!: string;

  @ApiProperty({ example: '2026-12-02T10:15:00.000Z' })
  updatedAt!: string;
}

export class DiagramDetailDto extends DiagramSummaryDto {
  @ApiProperty({ description: 'Serialized mxGraphModel or mxfile XML' })
  xml!: string;
}

export class PrinterInfoDto {
  @ApiProperty({ example: 'HP LaserJet Pro MFP M126nw' })
  name!: string;

  @ApiProperty({ example: true })
  isDefault!: boolean;

  @ApiProperty({ example: false })
  supportsColor!: boolean;

  @ApiProperty({ example: false })
  canDuplex!: boolean;

  @ApiProperty({ example: 99 })
  maximumCopies!: number;

  @ApiProperty({ example: ['Letter', 'A4'] })
  paperSizes!: string[];

  @ApiProperty({ example: ['Draft', 'Low', 'Medium', 'High'] })
  resolutions!: string[];

  @ApiProperty({ example: false })
  isVirtual!: boolean;

  @ApiProperty({ example: true })
  isOnline!: boolean;

  @ApiProperty({ example: 'Ready' })
  status!: string;

  @ApiProperty({ required: false, example: 'Printer is not connected: it cannot be reached on the network.' })
  statusReason?: string;

  @ApiProperty({ example: 'WSD-1234' })
  portName!: string;

  @ApiProperty({ example: 'Microsoft IPP Class Driver' })
  driverName!: string;
}

export class PrintDiagramRequestDto {
  @ApiProperty({ example: 'HP LaserJet Pro MFP M126nw' })
  printerName!: string;

  @ApiProperty({ description: 'Base64 PNG data URL of rendered diagram' })
  imageDataUrl!: string;

  @ApiPropertyOptional({ example: 'AnexDRAW Diagram' })
  title?: string;

  @ApiPropertyOptional({ example: 1 })
  copies?: number;

  @ApiPropertyOptional({ example: true })
  landscape?: boolean;

  @ApiPropertyOptional({ example: 'A4' })
  paperSize?: string;

  @ApiPropertyOptional({ example: true })
  color?: boolean;

  @ApiPropertyOptional({ enum: ['Simplex', 'Vertical', 'Horizontal'], example: 'Simplex' })
  duplex?: 'Simplex' | 'Vertical' | 'Horizontal';

  @ApiPropertyOptional({ example: true })
  fitToPage?: boolean;

  @ApiPropertyOptional({ example: 12 })
  marginMm?: number;
}
