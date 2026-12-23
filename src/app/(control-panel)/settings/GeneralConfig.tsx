import { ComponentType, useMemo } from 'react';
import { useSearchParams } from 'react-router';
import { Box } from '@mui/material';
import ViewHeader from 'src/components/ViewHeader';
import { useCompany } from '@/contexts/CompanyContext';
import { useBreeds } from '@/features/breeds/hooks/useBreeds';
import { useActivities } from '@/features/activities/hooks/useActivities';
import { useAnimalCategories } from '@/features/categories/hooks/useAnimalCategories';
import { useWeighingTypes } from '@/features/weighing/hooks/useWeighingTypes';
import { useWarehouses } from '@/features/stock/hooks/useWarehouses';
import { useUnitsOfMeasure } from '@/features/items/hooks/useUnitsOfMeasure';
import { useItemCategories } from '@/features/items/hooks/useItemCategories';
import SettingsNav from '@/ui/settings/components/navigation/SettingsNav';
import SettingsHeaderFacts from '@/ui/settings/components/header/SettingsHeaderFacts';
import {
  isSettingsSection,
  SETTINGS_SECTIONS,
  settingsGroupOf,
  settingsSection,
  settingsSectionPath,
  SettingsSectionId,
} from '@/ui/settings/config/settingsNavigation';
import { DENTITION_SCALE } from '@/ui/settings/components/sections/dentitionScale';
import CompanyGeneralSection from '@/ui/settings/components/sections/CompanyGeneralSection';
import UsersPermissionsSection from '@/ui/settings/components/sections/UsersPermissionsSection';
import StaffSection from '@/ui/settings/components/sections/StaffSection';
import { useCompanyEmployees } from '@/features/employees/hooks/useCompanyEmployees';
import { Permission } from '@/core/access/permissions';
import { useCan } from '@/features/access/useCan';
import { useCompanyMembers } from '@/features/members/hooks/useCompanyMembers';
import ActivitiesWorkflowSection from '@/ui/settings/components/sections/ActivitiesWorkflowSection';
import AnimalCategoriesSection from '@/ui/settings/components/sections/AnimalCategoriesSection';
import BreedsCatalogSection from '@/ui/settings/components/sections/BreedsCatalogSection';
import DentitionScaleSection from '@/ui/settings/components/sections/DentitionScaleSection';
import WeighingTypesSection from '@/ui/settings/components/sections/WeighingTypesSection';
import MilestoneWeighingSection from '@/ui/settings/components/sections/MilestoneWeighingSection';
import ServiceReminderSection from '@/ui/settings/components/sections/ServiceReminderSection';
import MaleServiceAgeSection from '@/ui/settings/components/sections/MaleServiceAgeSection';
import WarehousesSection from '@/ui/settings/components/sections/WarehousesSection';
import PaddocksSection from '@/ui/settings/components/sections/PaddocksSection';
import { usePaddocks } from '@/features/paddocks/hooks/usePaddocks';
import ForagesSection from '@/ui/settings/components/sections/ForagesSection';
import { useForages } from '@/features/forages/hooks/useForages';
import ItemUnitsSection from '@/ui/settings/components/sections/ItemUnitsSection';
import ItemCategoriesSection from '@/ui/settings/components/sections/ItemCategoriesSection';
import AppearanceSection from '@/ui/settings/components/sections/AppearanceSection';
import ThemeSettingsSection from '@/ui/settings/components/sections/ThemeSettingsSection';
import AiConnectionsSection from '@/ui/settings/components/sections/AiConnectionsSection';
import AiActivitySection from '@/ui/settings/components/sections/AiActivitySection';
import WorkTemplatesSection from '@/ui/settings/components/sections/WorkTemplatesSection';
import { useTemplateData } from '@/ui/work-templates/hooks/useTemplateData';

const SECTIONS: Record<SettingsSectionId, ComponentType> = {
  company: CompanyGeneralSection,
  users: UsersPermissionsSection,
  staff: StaffSection,
  activities: ActivitiesWorkflowSection,
  'animal-categories': AnimalCategoriesSection,
  breeds: BreedsCatalogSection,
  dentition: DentitionScaleSection,
  'weighing-types': WeighingTypesSection,
  'milestone-weighing': MilestoneWeighingSection,
  'service-reminder': ServiceReminderSection,
  'male-service-age': MaleServiceAgeSection,
  paddocks: PaddocksSection,
  forages: ForagesSection,
  warehouses: WarehousesSection,
  'item-units': ItemUnitsSection,
  'item-categories': ItemCategoriesSection,
  appearance: AppearanceSection,
  theme: ThemeSettingsSection,
  'ai-connections': AiConnectionsSection,
  'ai-activity': AiActivitySection,
  'work-templates': WorkTemplatesSection,
};

/**
 * `/settings`: everything the active company is configured with, one section at a time. The
 * section lives in `?section=`, so a link (or the old /warehouses and /items/settings) opens it.
 */
export default function GeneralConfig() {
  const [searchParams, setSearchParams] = useSearchParams();
  const raw = searchParams.get('section');
  const can = useCan();
  // A section the role does not open falls back to the first one it opens, like an unknown one.
  // Personal sections need no permission, so every member lands somewhere.
  const fallback = SETTINGS_SECTIONS.find((s) => can(s.permission))?.id ?? 'appearance';
  const active: SettingsSectionId = isSettingsSection(raw) && can(settingsSection(raw).permission) ? raw : fallback;
  const section = settingsSection(active);
  const Section = SECTIONS[active];

  const { activeCompanyId, companies } = useCompany();
  const company = companies.find((c) => c.id === activeCompanyId);
  const { data: activities = [] } = useActivities(activeCompanyId);
  const { data: categories = [] } = useAnimalCategories();
  const { data: breeds = [] } = useBreeds();
  const { data: weighingTypes = [] } = useWeighingTypes(false);
  const { data: warehouses = [] } = useWarehouses();
  const { data: paddocks = [] } = usePaddocks();
  const { data: forages = [] } = useForages();
  const { data: units = [] } = useUnitsOfMeasure();
  const { data: itemCategories = [] } = useItemCategories();
  const { templates = [] } = useTemplateData();
  const { data: members } = useCompanyMembers(can(Permission.SETTINGS_USERS_MANAGE));
  const { data: employees } = useCompanyEmployees(can(Permission.SETTINGS_STAFF_VIEW));

  const counts = useMemo<Partial<Record<SettingsSectionId, number>>>(
    () => ({
      activities: activities.filter((a) => a.isEnabled).length,
      'animal-categories': categories.length,
      breeds: breeds.length,
      dentition: DENTITION_SCALE.length,
      'weighing-types': weighingTypes.length,
      warehouses: warehouses.filter((w) => w.isActive).length,
      paddocks: paddocks.filter((p) => p.isActive).length,
      forages: forages.filter((f) => f.isActive).length,
      'item-units': units.length,
      'item-categories': itemCategories.length,
      'work-templates': new Set(templates.map((t) => t.code)).size,
      ...(members ? { users: members.members.length } : {}),
      ...(employees ? { staff: employees.length } : {}),
    }),
    [activities, categories.length, breeds.length, weighingTypes.length, warehouses, paddocks, forages, units.length, itemCategories.length, templates, members, employees]
  );

  const group = settingsGroupOf(active);

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100%', bgcolor: 'background.paper' }}>
      <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
        <ViewHeader
          title="Configuración"
          breadcrumbs={[
            { title: 'Configuración', url: '/settings' },
            ...(group.items.length > 1 ? [{ title: group.groupTitle, url: settingsSectionPath(group.items[0].id) }] : []),
            { title: section.title, url: settingsSectionPath(active) },
          ]}
          subHeader={<SettingsHeaderFacts company={company} />}
        />
      </Box>

      <Box sx={{ display: 'flex', flexDirection: { xs: 'column', md: 'row' }, flex: 1 }}>
        <Box
          component="aside"
          sx={{
            width: { xs: '100%', md: 264 },
            flexShrink: 0,
            bgcolor: (theme) => (theme.palette.mode === 'light' ? '#FAFAFB' : 'background.default'),
            borderRight: { xs: 0, md: 1 },
            borderBottom: { xs: 1, md: 0 },
            borderColor: 'divider',
          }}
        >
          <SettingsNav activeSection={active} onSelectSection={(id) => setSearchParams({ section: id }, { replace: true })} counts={counts} />
        </Box>

        <Box component="main" sx={{ flex: 1, minWidth: 0, px: { xs: 2, sm: 4 }, pt: 3, pb: 6 }}>
          <Box sx={{ maxWidth: 1120 }}>
            <Section />
          </Box>
        </Box>
      </Box>
    </Box>
  );
}
