import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
  Req,
} from '@nestjs/common';
import { TasksService } from './tasks.service';
import { AuthGuard } from '@nestjs/passport';

@Controller('tasks')
@UseGuards(AuthGuard('jwt'))
export class TasksController {
  constructor(private tasksService: TasksService) {}

  @Get()
  async findAll(
    @Req() req: any,
    @Query('projectId') projectId?: string,
    @Query('targetDate') targetDate?: string,
  ) {
    const tenantId = req.user?.tenantId || 'tenant-demo';
    return this.tasksService.findAll(tenantId, projectId, targetDate);
  }

  @Get(':id')
  async findOne(@Req() req: any, @Param('id') id: string) {
    const tenantId = req.user?.tenantId || 'tenant-demo';
    return this.tasksService.findOne(tenantId, id);
  }

  @Post()
  async create(@Req() req: any, @Body() data: any) {
    const tenantId = req.user?.tenantId || 'tenant-demo';
    return this.tasksService.create(tenantId, data);
  }

  @Put(':id')
  async update(@Req() req: any, @Param('id') id: string, @Body() data: any) {
    const tenantId = req.user?.tenantId || 'tenant-demo';
    return this.tasksService.update(tenantId, id, data);
  }

  @Delete(':id')
  async softDelete(@Req() req: any, @Param('id') id: string) {
    const tenantId = req.user?.tenantId || 'tenant-demo';
    return this.tasksService.softDelete(tenantId, id);
  }
}
