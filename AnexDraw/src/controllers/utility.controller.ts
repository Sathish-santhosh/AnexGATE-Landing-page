import { All, Body, Controller, Get, Query, Req, Res } from '@nestjs/common';
import { ApiBody, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { Request, Response } from 'express';
import { EmbedQueryDto, ErrorResponseDto, LogRequestDto } from '../dto/api.dto.js';
import { embed2Handler } from '../routes/embed2.js';
import { imgurRedirectHandler } from '../routes/imgurRedirect.js';
import { logHandler } from '../routes/log.js';
import { wellKnownHandler } from '../routes/wellKnown.js';

@ApiTags('Utilities')
@Controller()
export class UtilityController {
  @Get('embed2.js')
  @ApiOperation({ summary: 'Dynamic embed JavaScript generator, stencil loader, and URL pre-fetcher' })
  @ApiResponse({ status: 200, description: 'Generated JavaScript (application/javascript) or ?stats HTML' })
  @ApiResponse({ status: 304, description: 'Not Modified (If-Modified-Since matched)' })
  @ApiResponse({ status: 400, description: 'Bad Request', type: ErrorResponseDto })
  @ApiResponse({ status: 413, description: 'Fetched URL exceeded size limit', type: ErrorResponseDto })
  embed2(@Query() _query: EmbedQueryDto, @Req() req: Request, @Res() res: Response): Promise<void> {
    return embed2Handler(req, res);
  }

  @All('log')
  @ApiOperation({ summary: 'Client-side error and event logger (returns 1x1 transparent GIF)' })
  @ApiBody({ type: LogRequestDto, required: false })
  @ApiResponse({ status: 200, description: '1x1 transparent GIF (image/gif)' })
  log(@Query() _query: LogRequestDto, @Body() _body: LogRequestDto, @Req() req: Request, @Res() res: Response): void {
    logHandler(req, res);
  }

  @Get('i/*')
  @ApiOperation({ summary: 'Legacy Imgur diagram redirect' })
  @ApiResponse({ status: 307, description: 'Temporary Redirect to app.diagrams.net' })
  @ApiResponse({ status: 400, description: 'Missing Imgur ID', type: ErrorResponseDto })
  imgur(@Req() req: Request, @Res() res: Response): void {
    imgurRedirectHandler(req, res);
  }

  @Get('.well-known/*')
  @ApiOperation({ summary: 'Serve .well-known/microsoft-identity-association.json' })
  @ApiResponse({ status: 200, description: 'JSON identity association file' })
  @ApiResponse({ status: 404, description: 'File not found', type: ErrorResponseDto })
  wellKnown(@Req() req: Request, @Res() res: Response): void {
    wellKnownHandler(req, res);
  }
}
