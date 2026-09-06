import { Controller, Get, Post, Patch, Body, Param, UseGuards } from '@nestjs/common';
import { ProjectsService } from './projects.service';
import { AuthGuard } from '@nestjs/passport';
import { GetUser } from '../auth/get-user.decorator';
import { CreateProjectDto } from './dto/create-project.dto';

@Controller('projects')
@UseGuards(AuthGuard('jwt'))
export class ProjectsController {
  constructor(private projectsService: ProjectsService) {}

  @Post()
  create(@GetUser('tenantId') tenantId: string, @Body() dto: CreateProjectDto) {
    return this.projectsService.create(tenantId, dto);
  }

  @Patch(':id')
  update(
    @GetUser('tenantId') tenantId: string,
    @Param('id') id: string,
    @Body() dto: Partial<CreateProjectDto>,
  ) {
    return this.projectsService.update(tenantId, id, dto);
  }

  @Get()
  findAll(@GetUser('tenantId') tenantId: string) {
    return this.projectsService.findAll(tenantId);
  }

  @Get(':id')
  findOne(@GetUser('tenantId') tenantId: string, @Param('id') id: string) {
    return this.projectsService.findOne(tenantId, id);
  }
}
