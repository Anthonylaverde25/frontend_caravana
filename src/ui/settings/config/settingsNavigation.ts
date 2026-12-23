import { Permission } from '@/core/access/permissions';

export type SettingsSectionId =
  | 'company'
  | 'users'
  | 'staff'
  | 'activities'
  | 'animal-categories'
  | 'breeds'
  | 'dentition'
  | 'weighing-types'
  | 'milestone-weighing'
  | 'service-reminder'
  | 'male-service-age'
  | 'paddocks'
  | 'forages'
  | 'warehouses'
  | 'item-units'
  | 'item-categories'
  | 'appearance'
  | 'theme'
  | 'ai-connections'
  | 'ai-activity'
  | 'work-templates';

export interface SettingsNavItemConfig {
  id: SettingsSectionId;
  /** FuseSvgIcon name shown before the title in the inner menu. */
  icon: string;
  title: string;
  /** One line under the section title. */
  description: string;
  /**
   * Permission code(s) of the active company that open the section; without it the section hides.
   * None means a personal preference of the user, open to every member.
   */
  permission?: string | readonly string[];
}

const COMPANY_VIEW = Permission.SETTINGS_COMPANY_VIEW;
const LIVESTOCK_VIEW = Permission.SETTINGS_LIVESTOCK_VIEW;
const SUPPLIES_VIEW = Permission.SETTINGS_SUPPLIES_VIEW;

export interface SettingsNavGroupConfig {
  groupId: string;
  groupTitle: string;
  items: SettingsNavItemConfig[];
}

/** The sections of /settings, as the inner menu groups them. The section lives in `?section=`. */
export const SETTINGS_NAVIGATION_GROUPS: SettingsNavGroupConfig[] = [
  {
    groupId: 'company',
    groupTitle: 'Empresa',
    items: [
      { id: 'company', icon: 'heroicons-outline:building-office', title: 'Datos de la empresa', description: 'Identificación fiscal y sanitaria del establecimiento.', permission: COMPANY_VIEW },
      {
        id: 'users',
        icon: 'heroicons-outline:user-group',
        title: 'Usuarios y permisos',
        description: 'Quién entra a la empresa, con qué rol y con qué permisos sueltos.',
        permission: Permission.SETTINGS_USERS_MANAGE,
      },
      {
        id: 'staff',
        icon: 'heroicons-outline:identification',
        title: 'Personal',
        description: 'Quiénes trabajan en la empresa, tengan o no acceso al sistema.',
        permission: Permission.SETTINGS_STAFF_VIEW,
      },
    ],
  },
  {
    groupId: 'livestock',
    groupTitle: 'Hacienda',
    items: [
      { id: 'activities', icon: 'heroicons-outline:arrows-right-left', title: 'Actividades', description: 'Etapas del flujo productivo y en qué orden se recorren.', permission: LIVESTOCK_VIEW },
      { id: 'animal-categories', icon: 'heroicons-outline:tag', title: 'Categorías', description: 'Clasificación por sexo, edad y peso de referencia, con sus subcategorías.', permission: LIVESTOCK_VIEW },
      { id: 'breeds', icon: 'heroicons-outline:squares-2x2', title: 'Razas', description: 'Razas disponibles al cargar caravanas, tropas y órdenes de ingreso.', permission: LIVESTOCK_VIEW },
      { id: 'dentition', icon: 'heroicons-outline:clock', title: 'Dentición', description: 'Edad estimada por cronometría dentaria.', permission: LIVESTOCK_VIEW },
      { id: 'weighing-types', icon: 'heroicons-outline:scale', title: 'Tipos de pesaje', description: 'Para qué se pesa en manga y báscula, y si entra en la curva de ganancia.', permission: LIVESTOCK_VIEW },
      {
        id: 'milestone-weighing',
        icon: 'heroicons-outline:clock',
        title: 'Pesadas al nacer y al destete',
        description: 'Hasta cuándo una cría que se pesa después da su peso al nacer o de destete.',
        permission: LIVESTOCK_VIEW,
      },
      {
        id: 'service-reminder',
        icon: 'heroicons-outline:chat-bubble-left-ellipsis',
        title: 'Recordatorio de servicio',
        description: 'Cada cuántos días se pregunta por WhatsApp si el servicio sigue en su potrero.',
        permission: LIVESTOCK_VIEW,
      },
      {
        id: 'male-service-age',
        icon: 'heroicons-outline:shield-exclamation',
        title: 'Machos sin castrar',
        description: 'Desde qué edad un macho puede servir y cuánto antes se avisa si está junto a hembras.',
        permission: LIVESTOCK_VIEW,
      },
      { id: 'paddocks', icon: 'heroicons-outline:map', title: 'Potreros', description: 'Potreros y corrales del campo, con su superficie.', permission: LIVESTOCK_VIEW },
      { id: 'forages', icon: 'lucide:sprout', title: 'Forrajes', description: 'Plantas que puede tener un potrero, anuales y perennes.', permission: LIVESTOCK_VIEW },
      { id: 'work-templates', icon: 'heroicons-outline:document-text', title: 'Plantillas de trabajo', description: 'Catálogo de planillas zootécnicas y documentos de manga listos para imprimir.', permission: LIVESTOCK_VIEW },
    ],
  },
  {
    groupId: 'supplies',
    groupTitle: 'Insumos',
    items: [
      { id: 'warehouses', icon: 'heroicons-outline:archive-box', title: 'Almacenes', description: 'Dónde se guarda el stock de la empresa.', permission: SUPPLIES_VIEW },
      { id: 'item-units', icon: 'heroicons-outline:calculator', title: 'Unidades de medida', description: 'En qué se mide lo que la empresa compra o usa.', permission: SUPPLIES_VIEW },
      { id: 'item-categories', icon: 'heroicons-outline:folder', title: 'Categorías de insumos', description: 'Cómo se agrupan los artículos y servicios.', permission: SUPPLIES_VIEW },
    ],
  },
  {
    // Appearance and theme are preferences of the signed-in user, open to every member.
    groupId: 'system',
    groupTitle: 'Sistema',
    items: [
      { id: 'appearance', icon: 'heroicons-outline:swatch', title: 'Contraste & Paletas', description: 'Personalización visual del entorno de trabajo, paletas y alto contraste para manga.' },
      { id: 'theme', icon: 'heroicons-outline:adjustments-horizontal', title: 'Configuración de tema', description: 'Estilo de diseño, orientación, barras de herramientas y paletas del sistema.' },
      {
        id: 'ai-connections',
        icon: 'heroicons-outline:sparkles',
        title: 'Conexiones de IA',
        description: 'Consultá tu rodeo y registrá pesajes y consumos desde Claude o Gemini.',
        // Connecting an AI client acts on the company's data on the member's behalf: not a preference.
        permission: Permission.SETTINGS_AI_MANAGE,
      },
      {
        id: 'ai-activity',
        icon: 'heroicons-outline:finger-print',
        title: 'Registros de IA',
        description: 'Qué registró la IA en la empresa, por qué canal y a pedido de quién.',
        permission: Permission.SETTINGS_AI_ACTIVITY_VIEW,
      },
    ],
  },
];

export const SETTINGS_SECTIONS: SettingsNavItemConfig[] = SETTINGS_NAVIGATION_GROUPS.flatMap((g) => g.items);

export const isSettingsSection = (value: string | null): value is SettingsSectionId =>
  SETTINGS_SECTIONS.some((s) => s.id === value);

export const settingsSection = (id: SettingsSectionId): SettingsNavItemConfig =>
  SETTINGS_SECTIONS.find((s) => s.id === id) ?? SETTINGS_SECTIONS[0];

/** The menu group a section belongs to (its middle breadcrumb). */
export const settingsGroupOf = (id: SettingsSectionId): SettingsNavGroupConfig =>
  SETTINGS_NAVIGATION_GROUPS.find((g) => g.items.some((s) => s.id === id)) ?? SETTINGS_NAVIGATION_GROUPS[0];

export const settingsSectionPath = (id: SettingsSectionId): string => `/settings?section=${id}`;
