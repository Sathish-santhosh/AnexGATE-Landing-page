import { Body, Controller, Delete, Get, Param, Post, Req, Res } from '@nestjs/common';
import { ApiBody, ApiOperation, ApiParam, ApiResponse, ApiTags } from '@nestjs/swagger';
import { Request, Response } from 'express';
import {
  DiagramDetailDto,
  DiagramSummaryDto,
  ErrorResponseDto,
  SaveDiagramRequestDto,
} from '../dto/api.dto.js';
import {
  deleteDiagramHandler,
  getDiagramHandler,
  listDiagramsHandler,
  saveDiagramHandler,
} from '../routes/diagrams.js';

@ApiTags('Diagrams')
@Controller('api/diagrams')
export class DiagramsController {
  @Get()
  @ApiOperation({ summary: 'List saved and shared AnexDRAW diagrams' })
  @ApiResponse({ status: 200, description: 'Array of saved diagram summaries', type: [DiagramSummaryDto] })
  list(@Req() req: Request, @Res() res: Response): Promise<void> {
    return listDiagramsHandler(req, res);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Load a saved diagram by share ID' })
  @ApiParam({ name: 'id', description: 'Unique diagram identifier' })
  @ApiResponse({ status: 200, description: 'Diagram metadata and XML payload', type: DiagramDetailDto })
  @ApiResponse({ status: 404, description: 'Diagram not found', type: ErrorResponseDto })
  getOne(@Param('id') _id: string, @Req() req: Request, @Res() res: Response): Promise<void> {
    return getDiagramHandler(req, res);
  }

  @Post()
  @ApiOperation({ summary: 'Save or update a diagram and obtain a shareable link ID' })
  @ApiBody({ type: SaveDiagramRequestDto })
  @ApiResponse({ status: 201, description: 'Diagram saved successfully', type: DiagramDetailDto })
  @ApiResponse({ status: 400, description: 'Invalid XML or ID', type: ErrorResponseDto })
  save(@Body() _body: SaveDiagramRequestDto, @Req() req: Request, @Res() res: Response): Promise<void> {
    return saveDiagramHandler(req, res);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a saved diagram by ID' })
  @ApiParam({ name: 'id', description: 'Unique diagram identifier' })
  @ApiResponse({ status: 200, description: 'Diagram deleted' })
  @ApiResponse({ status: 404, description: 'Diagram not found', type: ErrorResponseDto })
  remove(@Param('id') _id: string, @Req() req: Request, @Res() res: Response): Promise<void> {
    return deleteDiagramHandler(req, res);
  }
}
