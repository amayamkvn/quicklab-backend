import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, TreeRepository } from 'typeorm';
import { MenuItem } from './entities/menu-item.entity';
import { Role, Permission } from '../roles/entities/role.entity';
import { User } from '../users/entities/user.entity';

export interface MenuItemResponse {
  id: string;
  title: string;
  routerLink?: string;
  icon?: string;
  order: number;
  children?: MenuItemResponse[];
}

@Injectable()
export class NavigationService {
  constructor(
    @InjectRepository(MenuItem)
    private menuItemRepository: TreeRepository<MenuItem>,

    @InjectRepository(Role)
    private roleRepository: Repository<Role>,

    @InjectRepository(User)
    private userRepository: Repository<User>,
  ) { }

  /**
   * Obtiene el menú para un usuario basado en los permisos de su rol
   */
  async getMenuForUser(userId: string): Promise<MenuItemResponse[]> {
    const user = await this.userRepository.findOne({
      where: { id: userId },
      relations: ['roleEntity'],
    });

    if (!user?.roleEntity) {
      return [];
    }

    return this.getMenuForRole(user.roleEntity.id);
  }

  /**
   * Obtiene el menú filtrado por los permisos de un rol
   */
  async getMenuForRole(roleId: string): Promise<MenuItemResponse[]> {
    const role = await this.roleRepository.findOne({
      where: { id: roleId },
    });

    if (!role) {
      throw new NotFoundException(`Role with ID ${roleId} not found`);
    }

    const menuTree = await this.menuItemRepository.findTrees();
    return this.filterByPermissions(menuTree, role.permissions);
  }

  /**
   * Filtra el árbol de menú: solo muestra items donde el usuario
   * tiene al menos uno de los permisos requeridos
   */
  private filterByPermissions(
    menuItems: MenuItem[],
    userPermissions: Permission[],
  ): MenuItemResponse[] {
    return menuItems
      .filter((item) => {
        // Si no requiere permisos, siempre visible
        if (!item.requiredPermissions || item.requiredPermissions.length === 0) {
          return item.isVisible;
        }
        // Visible si el usuario tiene al menos uno de los permisos requeridos
        return (
          item.isVisible &&
          item.requiredPermissions.some((perm) =>
            userPermissions.includes(perm),
          )
        );
      })
      .map((item) => {
        const response: MenuItemResponse = {
          id: item.id,
          title: item.title,
          routerLink: item.routerLink,
          icon: item.icon,
          order: item.order,
        };

        if (item.children && item.children.length > 0) {
          const filteredChildren = this.filterByPermissions(
            item.children,
            userPermissions,
          );
          if (filteredChildren.length > 0) {
            response.children = filteredChildren;
          }
        }

        return response;
      })
      .sort((a, b) => a.order - b.order);
  }

  /**
   * Crea un nuevo item de menú
   */
  async createMenuItem(
    createMenuItemDto: Partial<MenuItem>,
  ): Promise<MenuItem> {
    const menuItem = this.menuItemRepository.create(createMenuItemDto);
    return this.menuItemRepository.save(menuItem);
  }

  /**
   * Reordena items del menú
   */
  async reorderMenuItems(
    items: Array<{ id: string; order: number }>,
  ): Promise<void> {
    const promises = items.map((item) =>
      this.menuItemRepository.update(item.id, { order: item.order }),
    );
    await Promise.all(promises);
  }

  /**
   * Obtiene la estructura completa del menú (para administración)
   */
  async getFullMenuStructure(): Promise<MenuItem[]> {
    return this.menuItemRepository.findTrees();
  }

  /**
   * Obtiene contadores dinámicos para items del menú
   */
  getMenuCounters(
    userId: string,
    menuIds: string[],
  ): Promise<Record<string, number>> {
    // TODO: Implementar lógica de contadores
    console.log(
      `Getting counters for user ${userId} and menus ${menuIds.join(',')}`,
    );
    return Promise.resolve({});
  }

  /**
   * Busca items de menú por término
   */
  async searchMenuItems(
    searchTerm: string,
    roleId?: string,
  ): Promise<MenuItemResponse[]> {
    const items = await this.menuItemRepository
      .createQueryBuilder('menuItem')
      .where('LOWER(menuItem.title) LIKE LOWER(:searchTerm)', {
        searchTerm: `%${searchTerm}%`,
      })
      .getMany();

    return items.map((item) => ({
      id: item.id,
      title: item.title,
      routerLink: item.routerLink,
      icon: item.icon,
      order: item.order,
    }));
  }
}
