import { Body, Controller, Get, Post, Req, Res } from '@nestjs/common';
import { ApiBody, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { Request, Response } from 'express';
import { ErrorResponseDto, PrintDiagramRequestDto, PrinterInfoDto } from '../dto/api.dto.js';
import { listPrintersHandler, printDiagramHandler } from '../routes/printers.js';

@ApiTags('Printers')
@Controller('api/printers')
export class PrintersController {
  @Get()
  @ApiOperation({ summary: 'Discover installed local & network printers and their paper/color/duplex options' })
  @ApiResponse({ status: 200, description: 'Available printers', type: [PrinterInfoDto] })
  list(@Req() req: Request, @Res() res: Response): Promise<void> {
    return listPrintersHandler(req, res);
  }

  @Post('print')
  @ApiOperation({ summary: 'Send rendered diagram directly to selected printer spooler' })
  @ApiBody({ type: PrintDiagramRequestDto })
  @ApiResponse({ status: 200, description: 'Print job queued successfully' })
  @ApiResponse({ status: 400, description: 'Invalid print payload', type: ErrorResponseDto })
  @ApiResponse({ status: 404, description: 'Printer not found', type: ErrorResponseDto })
  print(@Body() _body: PrintDiagramRequestDto, @Req() req: Request, @Res() res: Response): Promise<void> {
    return printDiagramHandler(req, res);
  }
}
