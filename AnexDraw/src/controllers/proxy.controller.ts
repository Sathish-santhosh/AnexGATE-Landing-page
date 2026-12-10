import { All, Body, Controller, Get, Query, Req, Res } from '@nestjs/common';
import { ApiBody, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { Request, Response } from 'express';
import { ErrorResponseDto, ExportRequestDto, ProxyQueryDto } from '../dto/api.dto.js';
import { exportProxyHandler } from '../routes/exportProxy.js';
import { proxyHandler } from '../routes/proxy.js';

@ApiTags('Proxy & Export')
@Controller()
export class ProxyController {
  @Get('proxy')
  @ApiOperation({ summary: 'SSRF-protected URL proxy with optional base64 encoding' })
  @ApiResponse({ status: 200, description: 'Proxied binary/base64 content (application/octet-stream)' })
  @ApiResponse({ status: 400, description: 'Invalid, blocked (SSRF), or oversized URL', type: ErrorResponseDto })
  @ApiResponse({ status: 404, description: 'Proxy disabled (ENABLE_DRAWIO_PROXY != 1)', type: ErrorResponseDto })
  proxy(@Query() _query: ProxyQueryDto, @Req() req: Request, @Res() res: Response): Promise<void> {
    return proxyHandler(req, res);
  }

  @All('export')
  @ApiOperation({ summary: 'Reverse proxy to EXPORT_URL for diagram export (PNG/PDF/SVG)' })
  @ApiBody({ type: ExportRequestDto, required: false })
  @ApiResponse({ status: 200, description: 'Exported diagram file' })
  @ApiResponse({ status: 413, description: 'Payload or response exceeded size limit', type: ErrorResponseDto })
  @ApiResponse({ status: 500, description: 'EXPORT_URL not configured or upstream error', type: ErrorResponseDto })
  exportRoot(@Body() _body: ExportRequestDto, @Req() req: Request, @Res() res: Response): Promise<void> {
    return exportProxyHandler(req, res);
  }

  @All('service/*')
  @ApiOperation({ summary: 'Reverse proxy to EXPORT_URL via /service/{serviceId}/*' })
  @ApiBody({ type: ExportRequestDto, required: false })
  @ApiResponse({ status: 200, description: 'Proxied service response' })
  @ApiResponse({ status: 413, description: 'Payload or response exceeded size limit', type: ErrorResponseDto })
  @ApiResponse({ status: 500, description: 'Invalid path, traversal, or upstream error', type: ErrorResponseDto })
  exportService(@Body() _body: ExportRequestDto, @Req() req: Request, @Res() res: Response): Promise<void> {
    return exportProxyHandler(req, res);
  }
}
