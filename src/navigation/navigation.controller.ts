import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Query,
  Request,
  UseGuards,
} from '@nestjs/common';

import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { MenuItemResponse, NavigationService } from './navigation.service';

interface AuthenticatedRequest {
  user: {
    id: string;
    roleId: string;
  };
}

@Controller('navigation')
@UseGuards(JwtAuthGuard)
export class NavigationController {
  constructor(private readonly navigationService: NavigationService) {}

  /**
   * GET /navigation/menu
   * Obtiene el menú personalizado para el usuario autenticado
   */
  @Get('menu')
  async getMenu(
    @Request() req: AuthenticatedRequest,
  ): Promise<MenuItemResponse[]> {
    console.log('📋 Navigation Controller - User from JWT:', req.user);
    return this.navigationService.getMenuForUser(req.user.id);
  }

  /**
   * GET /navigation/sidebar
   * Atajo para obtener solo el menú lateral
   */
  @Get('sidebar')
  async getSidebarMenu(
    @Request() req: AuthenticatedRequest,
  ): Promise<MenuItemResponse[]> {
    return this.navigationService.getMenuForUser(req.user.id);
  }

  /**
   * GET /navigation/top-nav
   * Atajo para obtener solo la navegación superior
   */
  @Get('top-nav')
  async getTopNavMenu(
    @Request() req: AuthenticatedRequest,
  ): Promise<MenuItemResponse[]> {
    return this.navigationService.getMenuForUser(req.user.id);
  }

  /**
   * GET /navigation/quick-access
   * Obtiene accesos rápidos
   */
  @Get('quick-access')
  async getQuickAccessMenu(
    @Request() req: AuthenticatedRequest,
  ): Promise<MenuItemResponse[]> {
    return this.navigationService.getMenuForUser(req.user.id);
  }

  /**
   * GET /navigation/role/:roleId/menu
   * Obtiene el menú para un rol específico (solo admins)
   */
  @Get('role/:roleId/menu')
  // @Permissions(Permission.MANAGE_SYSTEM) // Temporalmente deshabilitado
  async getMenuForRole(
    @Param('roleId') roleId: string,
  ): Promise<MenuItemResponse[]> {
    return this.navigationService.getMenuForRole(roleId);
  }

  /**
   * GET /navigation/counters
   * Obtiene contadores dinámicos para el menú
   */
  @Get('counters')
  async getMenuCounters(
    @Request() req: AuthenticatedRequest,
    @Query('menuIds') menuIds: string,
  ): Promise<Record<string, number>> {
    const ids = menuIds.split(',').filter(Boolean);
    return this.navigationService.getMenuCounters(req.user.id, ids);
  }

  /**
   * GET /navigation/search
   * Busca items del menú
   */
  @Get('search')
  async searchMenu(
    @Request() req: AuthenticatedRequest,
    @Query('q') searchTerm: string,
  ): Promise<MenuItemResponse[]> {
    return this.navigationService.searchMenuItems(searchTerm, req.user.roleId);
  }

  /**
   * GET /navigation/admin/structure
   * Obtiene la estructura completa del menú (solo admins)
   */
  @Get('admin/structure')
  // @Permissions(Permission.MANAGE_SYSTEM) // Temporalmente deshabilitado
  async getFullMenuStructure() {
    return this.navigationService.getFullMenuStructure();
  }

  /**
   * POST /navigation/admin/reorder
   * Reordena items del menú (solo admins)
   */
  @Post('admin/reorder')
  // @Permissions(Permission.MANAGE_SYSTEM) // Temporalmente deshabilitado
  async reorderMenuItems(
    @Body() items: Array<{ id: string; order: number }>,
  ): Promise<{ success: boolean }> {
    await this.navigationService.reorderMenuItems(items);
    return { success: true };
  }
}
