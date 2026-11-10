export type SettingsSectionId =
  | 'company'
  | 'activities'
  | 'animal-categories'
  | 'breeds'
  | 'dentition'
  | 'weighing-types'
  | 'warehouses'
  | 'item-units'
  | 'item-categories'
  | 'appearance'
  | 'theme'
  | 'ai-connections'
  | 'work-templates';

export interface SettingsNavItemConfig {
  id: SettingsSectionId;
  /** FuseSvgIcon name shown before the title in the inner menu. */
  icon: string;
  title: string;
  /** One line under the section title. */
  description: string;
}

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
    items: [{ id: 'company', icon: 'heroicons-outline:building-office', title: 'Datos de la empresa', description: 'Identificación fiscal y sanitaria del establecimiento.' }],
  },
  {
    groupId: 'livestock',
    groupTitle: 'Hacienda',
    items: [
      { id: 'activities', icon: 'heroicons-outline:arrows-right-left', title: 'Actividades', description: 'Etapas del flujo productivo y en qué orden se recorren.' },
      { id: 'animal-categories', icon: 'heroicons-outline:tag', title: 'Categorías', description: 'Clasificación por sexo, edad y peso de referencia, con sus subcategorías.' },
      { id: 'breeds', icon: 'heroicons-outline:squares-2x2', title: 'Razas', description: 'Razas disponibles al cargar caravanas, tropas y órdenes de ingreso.' },
      { id: 'dentition', icon: 'heroicons-outline:clock', title: 'Dentición', description: 'Edad estimada por cronometría dentaria.' },
      { id: 'weighing-types', icon: 'heroicons-outline:scale', title: 'Tipos de pesaje', description: 'Para qué se pesa en manga y báscula, y si entra en la curva de ganancia.' },
      { id: 'work-templates', icon: 'heroicons-outline:document-text', title: 'Plantillas de trabajo', description: 'Catálogo de planillas zootécnicas y documentos de manga listos para imprimir.' },
    ],
  },
  {
    groupId: 'supplies',
    groupTitle: 'Insumos',
    items: [
      { id: 'warehouses', icon: 'heroicons-outline:archive-box', title: 'Almacenes', description: 'Dónde se guarda el stock de la empresa.' },
      { id: 'item-units', icon: 'heroicons-outline:calculator', title: 'Unidades de medida', description: 'En qué se mide lo que la empresa compra o usa.' },
      { id: 'item-categories', icon: 'heroicons-outline:folder', title: 'Categorías de insumos', description: 'Cómo se agrupan los artículos y servicios.' },
    ],
  },
  {
    groupId: 'system',
    groupTitle: 'Sistema',
    items: [
      { id: 'appearance', icon: 'heroicons-outline:swatch', title: 'Contraste & Paletas', description: 'Personalización visual del entorno de trabajo, paletas y alto contraste para manga.' },
      { id: 'theme', icon: 'heroicons-outline:adjustments-horizontal', title: 'Configuración de tema', description: 'Estilo de diseño, orientación, barras de herramientas y paletas del sistema.' },
      { id: 'ai-connections', icon: 'heroicons-outline:sparkles', title: 'Conexiones de IA', description: 'Consultá tu rodeo y registrá pesajes y consumos desde Claude o Gemini.' },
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
