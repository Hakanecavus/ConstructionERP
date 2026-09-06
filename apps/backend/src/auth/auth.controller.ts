import { Controller, Post, Patch, Delete, Param, Body, Get, UseGuards, Req, ForbiddenException, BadRequestException } from '@nestjs/common';
import { AuthService } from './auth.service';
import { AuthGuard } from '@nestjs/passport';
import { GetUser } from './get-user.decorator';
import { Request } from 'express';

@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService) {}

  @Post('register')
  register(@Body() dto: any) {
    return this.authService.registerTenant(dto);
  }

  @Post('login')
  login(@Body() dto: any, @Req() req: Request) {
    const tenantSlug = req.tenant?.slug || (req.headers['x-tenant-subdomain'] as string);
    return this.authService.login(dto, tenantSlug);
  }

  @Post('demo-login')
  demoLogin() {
    return this.authService.demoLogin();
  }

  @Get('me')
  @UseGuards(AuthGuard('jwt'))
  getMe(@GetUser() user: any, @Req() req: Request) {
    const targetSlug = req.tenant?.slug || (req.headers['x-tenant-subdomain'] as string);
    if (targetSlug && targetSlug !== 'admin' && targetSlug !== 'www') {
      if (user.role !== 'SUPER_ADMIN' && user.tenant?.slug !== targetSlug) {
        throw new ForbiddenException(`"${user.email}" kullanıcısının "${targetSlug}" şirketine erişim yetkisi yoktur.`);
      }
    }

    return {
      id: user.id,
      fullName: user.fullName,
      email: user.email,
      role: user.role,
      tenantId: user.tenantId,
      tenantName: user.tenant?.name,
      tenantSlug: user.tenant?.slug,
      mustChangePassword: user.mustChangePassword,
    };
  }

  @Get('tenant-users')
  @UseGuards(AuthGuard('jwt'))
  getTenantUsers(@GetUser() user: any, @Req() req: Request) {
    const targetSlug = req.tenant?.slug || (req.headers['x-tenant-subdomain'] as string);
    if (targetSlug && targetSlug !== 'admin' && targetSlug !== 'www') {
      if (user.role !== 'SUPER_ADMIN' && user.tenant?.slug !== targetSlug) {
        throw new ForbiddenException('Bu şirket kullanıcılarını görüntüleme yetkiniz yoktur.');
      }
    }
    return this.authService.getTenantUsers(user.tenantId);
  }

  @Patch('users/:id')
  @UseGuards(AuthGuard('jwt'))
  updateUser(@Param('id') userId: string, @Body() body: any, @GetUser() reqUser: any) {
    return this.authService.updateUser(userId, body, reqUser);
  }

  @Delete('users/:id')
  @UseGuards(AuthGuard('jwt'))
  deleteUser(@Param('id') userId: string, @GetUser() reqUser: any) {
    return this.authService.deleteUser(userId, reqUser);
  }

  @Post('users')
  @UseGuards(AuthGuard('jwt'))
  createTenantUser(@Body() body: any, @GetUser() reqUser: any) {
    return this.authService.createTenantUser(body, reqUser);
  }

  @Post('change-password')
  @UseGuards(AuthGuard('jwt'))
  changePassword(@GetUser() user: any, @Body('newPassword') newPassword: string) {
    if (!newPassword || newPassword.length < 8) {
      throw new BadRequestException('Yeni şifre en az 8 karakter olmalıdır.');
    }
    return this.authService.changePassword(user.id, newPassword);
  }

  @Get('tenant-check/:slug')
  checkTenantBySlug(@Param('slug') slug: string) {
    return this.authService.checkTenantBySlug(slug);
  }
}
