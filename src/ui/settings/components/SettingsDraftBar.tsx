import { Box, Button, CircularProgress, Typography } from '@mui/material';

interface SettingsDraftBarProps {
  /** What is pending, in one short line. */
  message: string;
  isPending: boolean;
  onDiscard: () => void;
  onSave: () => void;
}

/**
 * The floating footer of a /settings section with unsaved changes: it sticks to the bottom of the
 * window while the draft differs from what is stored, with Discard and Save at the right.
 */
export default function SettingsDraftBar({ message, isPending, onDiscard, onSave }: SettingsDraftBarProps) {
  return (
    <Box
      role="region"
      aria-label="Cambios sin guardar"
      sx={{
        position: 'sticky',
        bottom: 16,
        zIndex: 2,
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'center',
        justifyContent: 'flex-end',
        gap: 1,
        px: 2,
        py: 1.25,
        border: 1,
        borderColor: 'divider',
        borderRadius: '8px',
        bgcolor: 'background.paper',
        boxShadow: '0 4px 16px rgba(17, 24, 39, 0.10)',
      }}
    >
      <Typography sx={{ mr: 'auto', fontSize: 'support', color: 'text.secondary' }}>{message}</Typography>
      <Button variant="text" onClick={onDiscard} disabled={isPending} sx={{ fontWeight: 600, color: 'primary.main', textTransform: 'none' }}>
        Descartar
      </Button>
      <Button
        variant="contained"
        onClick={onSave}
        disabled={isPending}
        startIcon={isPending ? <CircularProgress size={14} color="inherit" /> : undefined}
        sx={{ px: 3.5, fontWeight: 600, borderRadius: '6px', textTransform: 'none', boxShadow: 'none', '&:hover': { bgcolor: 'primary.dark', boxShadow: 'none' } }}
      >
        Guardar
      </Button>
    </Box>
  );
}
