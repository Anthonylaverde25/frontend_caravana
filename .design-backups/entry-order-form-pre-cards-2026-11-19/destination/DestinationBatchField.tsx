import React, { useState } from 'react';
import { Box, ButtonBase, IconButton, InputAdornment, TextField, Tooltip, Typography } from '@mui/material';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import type { Batch } from '@/core/batches/domain/entities/Batch';
import CreateBatchDialog from '@/ui/batches/components/CreateBatchDialog';
import OwnBatchPickerDialog from '../OwnBatchPickerDialog';
import { filledSx } from '../externalFormParts';

interface DestinationBatchFieldProps {
  label: string;
  value: number | null;
  /** Own active batches, the only valid destinations. */
  batches: Batch[];
  /** What goes there, for the picker's subtitle ("Ternero · machos", "40 cabezas"). */
  subtitle: string;
  onChange: (batchId: number | null) => void;
  /** Leaving it empty sends the animals to the transit batch, to assign later. */
  emptyLabel?: string;
  error?: string;
  helperText?: string;
  /** The name of a batch not in `batches` (closed since, or just created). */
  fallbackName?: string | null;
  /** Marks the field as mandatory; it is still checked on click, never live. */
  required?: boolean;
  /**
   * "button": a picker button instead of a field, for a narrow column (the reception aside): the
   * batch's name, or the empty label greyed, with a cross to clear it. The label is its tooltip.
   */
  variant?: 'field' | 'button';
}

/**
 * A destination batch, chosen — never typed: clicking opens the own batches grouped by activity,
 * with "Crear lote nuevo" (the quick batch dialog, which declares activity, type and management).
 * The cross clears it, and the animals go back to "assign later".
 */
export const DestinationBatchField: React.FC<DestinationBatchFieldProps> = ({
  label,
  value,
  batches,
  subtitle,
  onChange,
  emptyLabel = 'Asignar después',
  error,
  helperText,
  fallbackName,
  required = false,
  variant = 'field'
}) => {
  const [isPickerOpen, setIsPickerOpen] = useState(false);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [created, setCreated] = useState<Record<number, string>>({});
  const name = value == null ? null : (batches.find((b) => b.id === value)?.name ?? created[value] ?? fallbackName ?? `Lote #${value}`);

  const button = (
    <Box>
      <ButtonBase
        onClick={() => setIsPickerOpen(true)}
        aria-label={`${label}: ${name ?? emptyLabel}`}
        title={name ?? undefined}
        sx={{
          width: '100%',
          minHeight: 38,
          px: 1.25,
          gap: 1,
          justifyContent: 'flex-start',
          border: 1,
          borderColor: error ? 'error.main' : name ? 'primary.main' : 'divider',
          borderStyle: name ? 'solid' : 'dashed',
          borderRadius: '6px',
          bgcolor: name ? 'background.paper' : 'transparent',
          color: name ? 'text.primary' : 'text.secondary',
          transition: 'background-color 120ms, border-color 120ms',
          '&:hover': { bgcolor: 'action.hover', borderColor: 'primary.main' }
        }}
      >
        <FuseSvgIcon size={16} sx={{ color: name ? 'primary.main' : 'text.disabled', flexShrink: 0 }}>
          {name ? 'heroicons-outline:rectangle-stack' : 'heroicons-outline:arrows-right-left'}
        </FuseSvgIcon>
        <Typography
          sx={{
            flex: 1,
            minWidth: 0,
            py: 0.6,
            textAlign: 'left',
            fontSize: '0.84rem',
            lineHeight: 1.25,
            fontWeight: name ? 700 : 500,
            color: 'inherit',
            // A long batch name goes to a second line rather than being cut.
            display: '-webkit-box',
            WebkitLineClamp: 2,
            WebkitBoxOrient: 'vertical',
            overflow: 'hidden',
            overflowWrap: 'anywhere'
          }}
        >
          {name ?? emptyLabel}
        </Typography>
        {value != null ? (
          <Tooltip title={emptyLabel}>
            <IconButton
              size="small"
              aria-label="Quitar destino"
              component="span"
              onClick={(e) => {
                e.stopPropagation();
                onChange(null);
              }}
              sx={{ p: 0.25, mr: -0.5 }}
            >
              <FuseSvgIcon size={14}>heroicons-outline:x-mark</FuseSvgIcon>
            </IconButton>
          </Tooltip>
        ) : (
          <FuseSvgIcon size={16} sx={{ color: 'text.disabled', flexShrink: 0 }}>
            heroicons-outline:chevron-up-down
          </FuseSvgIcon>
        )}
      </ButtonBase>
      {(error ?? helperText) && (
        <Typography
          variant="caption"
          sx={{
            display: 'block',
            mt: 0.5,
            color: error ? 'error.main' : 'text.secondary',
            lineHeight: 1.3
          }}
        >
          {error ?? helperText}
        </Typography>
      )}
    </Box>
  );

  return (
    <>
      {variant === 'button' ? (
        button
      ) : (
        <TextField
          label={label}
          value={name ?? emptyLabel}
          variant="filled"
          fullWidth
          required={required}
          error={!!error}
          helperText={error ?? helperText}
          onClick={() => setIsPickerOpen(true)}
          InputProps={{
            readOnly: true,
            sx: {
              cursor: 'pointer',
              '& input': {
                cursor: 'pointer',
                fontWeight: name ? 700 : 400,
                color: name ? 'text.primary' : 'text.secondary'
              }
            },
            endAdornment: (
              <InputAdornment position="end">
                {value != null && (
                  <Tooltip title={emptyLabel}>
                    <IconButton
                      size="small"
                      aria-label="Quitar destino"
                      onClick={(e) => {
                        e.stopPropagation();
                        onChange(null);
                      }}
                    >
                      <FuseSvgIcon size={16}>heroicons-outline:x-mark</FuseSvgIcon>
                    </IconButton>
                  </Tooltip>
                )}
                <FuseSvgIcon size={18}>heroicons-outline:chevron-up-down</FuseSvgIcon>
              </InputAdornment>
            )
          }}
          sx={filledSx}
        />
      )}

      <OwnBatchPickerDialog
        open={isPickerOpen}
        batches={batches}
        selectedId={value ?? ''}
        subtitle={subtitle}
        onClose={() => setIsPickerOpen(false)}
        onPick={(batch) => {
          onChange(batch.id);
          setIsPickerOpen(false);
        }}
        onCreate={() => {
          setIsPickerOpen(false);
          setIsCreateOpen(true);
        }}
      />

      <CreateBatchDialog
        open={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        onSuccess={(batch: { id?: number; name?: string } | null) => {
          if (batch?.id) {
            setCreated((prev) => ({
              ...prev,
              [batch.id as number]: batch.name ?? `Lote #${batch.id}`
            }));
            onChange(batch.id);
          }
        }}
      />
    </>
  );
};

export default DestinationBatchField;
