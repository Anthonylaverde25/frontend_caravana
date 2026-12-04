import React from 'react';
import { Box, TextField, InputAdornment, alpha } from '@mui/material';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';

interface QuickActionsSearchBarProps {
  value: string;
  onChange: (value: string) => void;
  onKeyDown?: React.KeyboardEventHandler<HTMLInputElement>;
}

export const QuickActionsSearchBar: React.FC<QuickActionsSearchBarProps> = ({
  value,
  onChange,
  onKeyDown,
}) => {
  return (
    <Box sx={{ p: 1.5, pb: 1 }}>
      <TextField
        fullWidth
        size="small"
        autoFocus
        placeholder="Buscar pantalla, configuración o acción..."
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={onKeyDown}
        InputProps={{
          startAdornment: (
            <InputAdornment position="start">
              <FuseSvgIcon size={16} sx={{ color: 'text.secondary' }}>
                heroicons-outline:magnifying-glass
              </FuseSvgIcon>
            </InputAdornment>
          ),
          sx: {
            borderRadius: '8px',
            fontSize: '0.84rem',
            backgroundColor: (theme) => alpha(theme.palette.action.hover, 0.5),
            '& fieldset': {
              borderColor: (theme) => alpha(theme.palette.divider, 0.8),
            },
          },
        }}
      />
    </Box>
  );
};
