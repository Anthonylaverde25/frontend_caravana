import { PermissionRequirement } from '@/core/access/permissions';

export type QuickActionCategory = 'Ir a' | 'Preguntar a XIMON' | 'Registrar' | 'Configuración';

export interface HeaderQuickAction {
  id: string;
  category: QuickActionCategory;
  title: string;
  subtitle: string;
  icon: string;
  route: string;
  /** Navigation state the screen reads on arrival. */
  state?: unknown;
  color: string;
  shortcut?: string;
  permission?: PermissionRequirement;
  keywords?: string;
}
