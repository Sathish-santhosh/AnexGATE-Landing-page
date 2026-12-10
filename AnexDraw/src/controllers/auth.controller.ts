import { Controller, Get, Query, Req, Res } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { Request, Response } from 'express';
import { dropboxAuth } from '../auth/dropboxAuth.js';
import { githubAuth } from '../auth/githubAuth.js';
import { gitlabAuth } from '../auth/gitlabAuth.js';
import { googleAuth } from '../auth/googleAuth.js';
import { msgraphAuth } from '../auth/msgraphAuth.js';
import { ErrorResponseDto, OAuthQueryDto, OAuthTokenResponseDto } from '../dto/api.dto.js';

@ApiTags('OAuth2 Authentication')
@Controller()
export class AuthController {
  @Get('google')
  @ApiOperation({ summary: 'Google Drive OAuth2 (state, code exchange, refresh, logout)' })
  @ApiResponse({ status: 200, description: 'State token, HTML callback, or JSON access_token', type: OAuthTokenResponseDto })
  @ApiResponse({ status: 400, description: 'Missing/invalid OAuth parameters', type: ErrorResponseDto })
  @ApiResponse({ status: 401, description: 'CSRF state mismatch or OAuth error', type: ErrorResponseDto })
  @ApiResponse({ status: 500, description: 'OAuth server error', type: ErrorResponseDto })
  google(@Query() _query: OAuthQueryDto, @Req() req: Request, @Res() res: Response): Promise<void> {
    return googleAuth.handleRequest(req, res);
  }

  @Get('microsoft')
  @ApiOperation({ summary: 'Microsoft OneDrive / MS Graph OAuth2' })
  @ApiResponse({ status: 200, description: 'State token, HTML callback, or JSON access_token', type: OAuthTokenResponseDto })
  @ApiResponse({ status: 400, description: 'Missing/invalid OAuth parameters', type: ErrorResponseDto })
  @ApiResponse({ status: 401, description: 'CSRF state mismatch or OAuth error', type: ErrorResponseDto })
  @ApiResponse({ status: 500, description: 'OAuth server error', type: ErrorResponseDto })
  microsoft(@Query() _query: OAuthQueryDto, @Req() req: Request, @Res() res: Response): Promise<void> {
    return msgraphAuth.handleRequest(req, res);
  }

  @Get('dropbox')
  @ApiOperation({ summary: 'Dropbox OAuth2' })
  @ApiResponse({ status: 200, description: 'State token, HTML callback, or JSON access_token', type: OAuthTokenResponseDto })
  @ApiResponse({ status: 400, description: 'Missing/invalid OAuth parameters', type: ErrorResponseDto })
  @ApiResponse({ status: 401, description: 'CSRF state mismatch or OAuth error', type: ErrorResponseDto })
  @ApiResponse({ status: 500, description: 'OAuth server error', type: ErrorResponseDto })
  dropbox(@Query() _query: OAuthQueryDto, @Req() req: Request, @Res() res: Response): Promise<void> {
    return dropboxAuth.handleRequest(req, res);
  }

  @Get('github2')
  @ApiOperation({ summary: 'GitHub OAuth2' })
  @ApiResponse({ status: 200, description: 'State token, HTML callback, or JSON access_token', type: OAuthTokenResponseDto })
  @ApiResponse({ status: 400, description: 'Missing/invalid OAuth parameters', type: ErrorResponseDto })
  @ApiResponse({ status: 401, description: 'CSRF state mismatch or OAuth error', type: ErrorResponseDto })
  @ApiResponse({ status: 500, description: 'OAuth server error', type: ErrorResponseDto })
  github(@Query() _query: OAuthQueryDto, @Req() req: Request, @Res() res: Response): Promise<void> {
    return githubAuth.handleRequest(req, res);
  }

  @Get('gitlab')
  @ApiOperation({ summary: 'GitLab OAuth2' })
  @ApiResponse({ status: 200, description: 'State token, HTML callback, or JSON access_token', type: OAuthTokenResponseDto })
  @ApiResponse({ status: 400, description: 'Missing/invalid OAuth parameters', type: ErrorResponseDto })
  @ApiResponse({ status: 401, description: 'CSRF state mismatch or OAuth error', type: ErrorResponseDto })
  @ApiResponse({ status: 500, description: 'OAuth server error', type: ErrorResponseDto })
  gitlab(@Query() _query: OAuthQueryDto, @Req() req: Request, @Res() res: Response): Promise<void> {
    return gitlabAuth.handleRequest(req, res);
  }
}
