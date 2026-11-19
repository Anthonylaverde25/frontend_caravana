import React from 'react';
import { Box, FormHelperText, Stack, TextField, ToggleButton, ToggleButtonGroup, Typography } from '@mui/material';
import { filledSx } from './externalFormParts';
import type { CalfSex, TroopSexes } from './useTroopSexes';

interface ExternalCalfSexFieldProps {
  sexes: TroopSexes;
  /** The form's objection to the troop's sexes, said here: it is the only place they are asked. */
  error?: string;
}

const numberOf = (raw: string): number | null => (raw.trim() === '' ? null : Number(raw));

const HINT: Record<CalfSex, string> = {
  M: 'Todos machos: al recibir no se pregunta el sexo de cada caravana.',
  H: 'Todas hembras: al recibir no se pregunta el sexo de cada caravana.',
  MIXED: ''
};

/**
 * What the calves bought are, under their own line: "Machos", "Hembras" or "Mixto" (the default),
 * the way a purchase is made. Of a mixed troop, how many of each — optional, one question in two
 * boxes that fill each other; left empty, the sex of each calf is written at the reception. The
 * other categories carry their sex in their name and ask nothing.
 */
export const ExternalCalfSexField: React.FC<ExternalCalfSexFieldProps> = ({ sexes, error }) => {
  const { calves, calfSex, calfMales, calfFemales } = sexes;
  const split = calfSex === 'MIXED' && calfMales != null;

  const box = (label: string, value: number | null, onChange: (value: number | null) => void) => (
    <TextField
      label={label}
      type="number"
      size="small"
      variant="filled"
      value={value ?? ''}
      onChange={(e) => onChange(numberOf(e.target.value))}
      inputProps={{ min: 0, max: calves, 'aria-label': `Terneros ${label.toLowerCase()}` }}
      sx={{ ...filledSx, width: 120 }}
    />
  );

  return (
    <Box
      sx={{
        ml: 1,
        mb: 1.25,
        pl: 1.75,
        py: 1.25,
        pr: 1.25,
        border: 1,
        borderColor: 'divider',
        borderLeft: 3,
        borderLeftColor: 'primary.main',
        borderRadius: '0 6px 6px 0',
        bgcolor: 'background.paper'
      }}
    >
      <Stack direction="row" spacing={1.5} alignItems="center" flexWrap="wrap" useFlexGap>
        <Typography variant="body2" sx={{ fontWeight: 700, fontSize: '0.8rem' }}>
          Sexo de los terneros
        </Typography>
        <ToggleButtonGroup
          exclusive
          size="small"
          value={calfSex}
          onChange={(_, next: CalfSex | null) => next && sexes.setCalfSex(next)}
          aria-label="Sexo de los terneros"
          sx={{ '& .MuiToggleButton-root': { textTransform: 'none', fontWeight: 600, px: 1.75, py: 0.3 } }}
        >
          <ToggleButton value="M">Machos</ToggleButton>
          <ToggleButton value="H">Hembras</ToggleButton>
          <ToggleButton value="MIXED">Mixto</ToggleButton>
        </ToggleButtonGroup>
      </Stack>

      {calfSex === 'MIXED' ? (
        <Box sx={{ mt: 1.5 }}>
          <Typography variant="body2" sx={{ fontWeight: 600, fontSize: '0.78rem', mb: 1 }}>
            ¿Cuántos son machos y cuántos hembras?{' '}
            <Typography component="span" variant="caption" color="text.secondary" sx={{ fontWeight: 400 }}>
              Opcional
            </Typography>
          </Typography>
          <Stack direction="row" spacing={1.5} alignItems="center" flexWrap="wrap" useFlexGap>
            {box('Machos', calfMales, sexes.setCalfMales)}
            {box('Hembras', calfFemales, sexes.setCalfFemales)}
            <Typography variant="caption" color="text.secondary">
              de {calves} {calves === 1 ? 'ternero' : 'terneros'}
            </Typography>
          </Stack>
          <FormHelperText error={!!error} sx={{ mx: 0, mt: 0.75 }}>
            {error ??
              (split
                ? 'Al recibir se controla contra lo que llegue.'
                : 'Si no lo sabés, dejalo vacío: el sexo de cada ternero se carga al recibir, con su caravana.')}
          </FormHelperText>
        </Box>
      ) : (
        <FormHelperText error={!!error} sx={{ mx: 0, mt: 0.75 }}>
          {error ?? HINT[calfSex]}
        </FormHelperText>
      )}
    </Box>
  );
};

export default ExternalCalfSexField;
