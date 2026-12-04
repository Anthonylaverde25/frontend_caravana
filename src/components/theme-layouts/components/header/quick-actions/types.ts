import { PermissionRequirement } from '@/core/access/permissions';

export type QuickActionCategory = 'Acciones rápidas' | 'Ir a pantalla' | 'Configuración';

export interface HeaderQuickAction {
  id: string;
  category: QuickActionCategory;
  title: string;
  subtitle: string;
  icon: string;
  route: string;
  color: string;
  shortcut?: string;
  permission?: PermissionRequirement;
  keywords?: string;
}
