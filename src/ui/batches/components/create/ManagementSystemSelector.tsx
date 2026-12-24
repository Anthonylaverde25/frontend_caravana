import { Box, Typography } from '@mui/material';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';

interface ManagementSystemSelectorProps {
  /** `undefined` / `null` means nothing has been declared yet. */
  value?: boolean | null;
  onChange: (isConfined: boolean) => void;
  error?: string;
}

const OPTIONS = [
  {
    value: false,
    label: 'A campo (extensivo)',
    description: 'Pastura, verdeo o campo natural',
    icon: 'heroicons-outline:sun'
  },
  {
    value: true,
    label: 'A corral (confinado)',
    description: 'Alimentación en batea, corral o piquete de acostumbramiento',
    icon: 'heroicons-outline:home'
  }
] as const;

/**
 * Management system of the batch: pen or pasture.
 *
 * Deliberately WITHOUT a preselection. The management system is a fact only whoever
 * runs the batch knows; a preselected "a campo" would send a `false` to the backend
 * that the system assumed instead of the producer declaring it.
 */
export default function ManagementSystemSelector({
  value,
  onChange,
  error
}: ManagementSystemSelectorProps) {
  return (
    <Box>
      <Typography
        variant="caption"
        sx={{ fontWeight: 600, color: 'text.secondary', display: 'block', mb: 1 }}
      >
        Sistema de manejo *
      </Typography>

      <Box sx={{ display: 'flex', gap: 1.5 }}>
        {OPTIONS.map((option) => {
          const isSelected = value === option.value;

          return (
            <Box
              key={option.label}
              role="radio"
              aria-checked={isSelected}
              tabIndex={0}
              onClick={() => onChange(option.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onChange(option.value);
                }
              }}
              sx={{
                flex: 1,
                p: 1.5,
                cursor: 'pointer',
                borderRadius: '8px',
                border: 2,
                borderColor: isSelected ? 'primary.main' : 'divider',
                bgcolor: isSelected ? 'primary.soft' : 'action.hover',
                transition: 'all 0.15s',
                '&:hover': { borderColor: 'primary.main' }
              }}
            >
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
                <Box sx={{ color: isSelected ? 'primary.main' : 'text.secondary', display: 'flex' }}>
                  <FuseSvgIcon size={18}>{option.icon}</FuseSvgIcon>
                </Box>
                <Typography variant="body2" sx={{ fontWeight: 600, fontSize: 'support' }}>
                  {option.label}
                </Typography>
              </Box>
              <Typography
                variant="caption"
                color="text.secondary"
                sx={{ fontSize: 'min', lineHeight: 1.3, display: 'block' }}
              >
                {option.description}
              </Typography>
            </Box>
          );
        })}
      </Box>

      <Typography
        variant="caption"
        sx={{ display: 'block', mt: 0.75, color: error ? 'error.main' : 'text.secondary', fontSize: 'min' }}
      >
        {error || 'Puede cambiarse más adelante sin mover animales ni alterar el tipo de lote.'}
      </Typography>
    </Box>
  );
}
