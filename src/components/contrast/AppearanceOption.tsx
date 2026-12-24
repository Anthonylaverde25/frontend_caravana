import type { ReactNode } from 'react';
import { ButtonBase, Typography } from '@mui/material';

interface AppearanceOptionProps {
  label: string;
  description: string;
  selected: boolean;
  onSelect: () => void;
  /** The preview of the option. */
  children: ReactNode;
}

/** One choice of a group: its preview, its name and what it is. */
export default function AppearanceOption({ label, description, selected, onSelect, children }: AppearanceOptionProps) {
  return (
    <ButtonBase
      role="radio"
      aria-checked={selected}
      onClick={onSelect}
      sx={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'stretch',
        justifyContent: 'flex-start',
        gap: 1.25,
        p: 1.5,
        textAlign: 'left',
        borderRadius: '8px',
        border: 1,
        borderColor: selected ? 'primary.main' : 'divider',
        boxShadow: (theme) => (selected ? `inset 0 0 0 1px ${theme.vars.palette.primary.main}` : 'none'),
        '&:hover': { borderColor: 'primary.main' },
        '&.Mui-focusVisible': { outline: 2, outlineColor: 'primary.main', outlineOffset: 2 }
      }}
    >
      {children}
      <span>
        <Typography component="span" variant="body2" sx={{ display: 'block', fontWeight: 600 }}>
          {label}
        </Typography>
        <Typography component="span" variant="caption" sx={{ display: 'block', color: 'text.secondary' }}>
          {description}
        </Typography>
      </span>
    </ButtonBase>
  );
}
