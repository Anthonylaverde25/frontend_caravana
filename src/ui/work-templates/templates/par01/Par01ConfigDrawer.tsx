import React, { useMemo } from 'react';
import {
  Alert,
  Autocomplete,
  Box,
  Button,
  Divider,
  Drawer,
  FormControlLabel,
  IconButton,
  MenuItem,
  Paper,
  Radio,
  RadioGroup,
  Stack,
  Switch,
  TextField,
  Typography
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import CloseIcon from '@mui/icons-material/Close';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import RestartAltIcon from '@mui/icons-material/RestartAlt';
import TuneIcon from '@mui/icons-material/Tune';
import type { Breed } from '@/core/breeds/domain/entities/Breed';
import { useBirthOrders } from '@/features/birth-orders/hooks/useBirthOrders';
import { useBreeds } from '@/features/breeds/hooks/useBreeds';
import {
  DEFAULT_PAR01_CONFIG,
  par01FitsPortrait,
  type Par01BreedEntry,
  type Par01BreedMode,
  type Par01BreedSelection
} from './par01Columns';
import { usePar01Print } from './Par01PrintContext';

interface Par01ConfigDrawerProps {
  open: boolean;
  onClose: () => void;
}

const sectionTitleSx = {
  fontWeight: 800,
  color: '#0f172a',
  fontSize: '0.82rem',
  textTransform: 'uppercase',
  letterSpacing: '0.5px'
} as const;

const CODE_LETTERS = ['A', 'B', 'C', 'D'];

const selectionFromBreed = (breed: Breed, colorId: number | null = null): Par01BreedSelection => {
  const color = colorId ? breed.colors?.find((c) => c.id === colorId) : undefined;
  return {
    breedId: Number(breed.id),
    breedName: breed.name,
    colorId: color ? color.id : null,
    colorName: color ? color.name : null
  };
};

/**
 * Full PAR-01 sheet configurator (Option 2B): source mode (blank / from order), paper orientation,
 * optional columns (calf tag, weight, breed mode with catalogue-backed A-D legend or fixed breed),
 * and blank header fields. Visual column preferences persist per company in localStorage.
 */
export const Par01ConfigDrawer: React.FC<Par01ConfigDrawerProps> = ({ open, onClose }) => {
  const { mode, setMode, blankPages, setBlankPages, birthOrderId, setBirthOrderId, header, setHeaderField, config, updateConfig, reset } =
    usePar01Print();
  const { data: orders = [], isLoading: isLoadingOrders } = useBirthOrders();
  const { data: breeds = [] } = useBreeds();

  const printable = useMemo(() => orders.filter((o) => o.kind === 'PLANNED' && (o.is_open || o.is_editable)), [orders]);
  const selectedOrder = printable.find((o) => o.id === birthOrderId) ?? orders.find((o) => o.id === birthOrderId) ?? null;

  const isBlank = mode === 'blank';
  const fitsPortrait = par01FitsPortrait(config, isBlank);
  const breedMap = useMemo(() => new Map(breeds.map((b) => [Number(b.id), b])), [breeds]);

  const handleBreedModeChange = (nextMode: Par01BreedMode) => {
    if (nextMode === 'FIXED' && !config.fixedBreed && breeds.length > 0) {
      updateConfig({ breedMode: nextMode, fixedBreed: selectionFromBreed(breeds[0]) });
      return;
    }
    if (nextMode === 'CODE' && config.breedLegend.length === 0 && breeds.length > 0) {
      const initial = breeds.slice(0, 2).map((b, i) => ({ code: CODE_LETTERS[i], ...selectionFromBreed(b) }));
      updateConfig({ breedMode: nextMode, breedLegend: initial });
      return;
    }
    updateConfig({ breedMode: nextMode });
  };

  const updateLegendEntry = (idx: number, patch: Partial<Par01BreedEntry>) => {
    const next = config.breedLegend.map((item, i) => (i === idx ? { ...item, ...patch } : item));
    updateConfig({ breedLegend: next });
  };

  const addLegendEntry = () => {
    const used = new Set(config.breedLegend.map((e) => e.code));
    const nextCode = CODE_LETTERS.find((l) => !used.has(l));
    if (!nextCode || breeds.length === 0) return;
    const unusedBreed = breeds.find((b) => !config.breedLegend.some((e) => e.breedId === Number(b.id))) ?? breeds[0];
    updateConfig({ breedLegend: [...config.breedLegend, { code: nextCode, ...selectionFromBreed(unusedBreed) }] });
  };

  const removeLegendEntry = (idx: number) => {
    const filtered = config.breedLegend.filter((_, i) => i !== idx).map((item, i) => ({ ...item, code: CODE_LETTERS[i] }));
    updateConfig({ breedLegend: filtered });
  };

  return (
    <Drawer
      anchor="right"
      open={open}
      onClose={onClose}
      PaperProps={{ sx: { width: { xs: '100%', sm: 460 }, p: 0, bgcolor: '#ffffff', boxSizing: 'border-box' } }}
    >
      <Box sx={{ p: 2.5, borderBottom: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center', bgcolor: '#f8fafc' }}>
        <Stack direction="row" alignItems="center" spacing={1.5}>
          <Box sx={{ p: 1, borderRadius: '6px', bgcolor: '#0f172a', color: '#ffffff', display: 'flex' }}>
            <TuneIcon fontSize="small" />
          </Box>
          <Box>
            <Typography variant="subtitle1" sx={{ fontWeight: 800, color: '#0f172a', fontSize: '1rem' }}>
              Configuración PAR-01
            </Typography>
            <Typography variant="caption" sx={{ color: '#64748b', fontWeight: 500 }}>
              Origen, columnas de campo, razas y orientación
            </Typography>
          </Box>
        </Stack>
        <IconButton size="small" onClick={onClose}>
          <CloseIcon />
        </IconButton>
      </Box>

      <Box sx={{ p: 3, flexGrow: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 2.5 }}>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
          <Typography variant="subtitle2" sx={sectionTitleSx}>
            1. Modo de impresión
          </Typography>
          <RadioGroup value={mode} onChange={(e) => setMode(e.target.value as typeof mode)}>
            <FormControlLabel
              value="blank"
              control={<Radio size="small" />}
              label={
                <Box>
                  <Typography variant="body2" sx={{ fontWeight: 700 }}>
                    Planilla en blanco
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    Sin orden previa: las caravanas madre se escriben a mano con guías de 10 dígitos.
                  </Typography>
                </Box>
              }
            />
            <FormControlLabel
              value="from_order"
              control={<Radio size="small" />}
              sx={{ mt: 0.75 }}
              label={
                <Box>
                  <Typography variant="body2" sx={{ fontWeight: 700 }}>
                    Desde una orden de parición
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    Sale con los vientres pendientes ordenados por lote actual y FPP + 4 filas libres grises.
                  </Typography>
                </Box>
              }
            />
          </RadioGroup>

          {isBlank ? (
            <TextField
              label="Cantidad de hojas"
              type="number"
              size="small"
              value={blankPages}
              onChange={(e) => setBlankPages(Number(e.target.value))}
              inputProps={{ min: 1, max: 20 }}
              sx={{ maxWidth: 180 }}
            />
          ) : (
            <Autocomplete
              options={printable}
              loading={isLoadingOrders}
              value={selectedOrder}
              getOptionLabel={(o) => `${o.code} · ${o.pending_head_count} pendientes · ${o.status_label}`}
              isOptionEqualToValue={(a, b) => a.id === b.id}
              onChange={(_, order) => setBirthOrderId(order?.id ?? null)}
              renderInput={(params) => (
                <TextField {...params} size="small" label="Orden de parición" helperText={`${printable.length} orden(es) emitidas o en borrador`} />
              )}
            />
          )}
        </Box>

        <Divider sx={{ borderColor: '#e2e8f0' }} />

        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
          <Typography variant="subtitle2" sx={sectionTitleSx}>
            2. Columnas y formato de hoja
          </Typography>

          <FormControlLabel
            control={<Switch checked={config.tagAtBirth} onChange={(e) => updateConfig({ tagAtBirth: e.target.checked })} />}
            label={
              <Box>
                <Typography variant="body2" sx={{ fontWeight: 600 }}>
                  Caravana de cría al nacer
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  Desactivar si caravanean días después en el lote
                </Typography>
              </Box>
            }
          />

          <FormControlLabel
            control={<Switch checked={config.weighAtBirth} onChange={(e) => updateConfig({ weighAtBirth: e.target.checked })} />}
            label={
              <Box>
                <Typography variant="body2" sx={{ fontWeight: 600 }}>
                  Columna Peso (kg)
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  Desactivar si no se pesa en el potrero
                </Typography>
              </Box>
            }
          />

          <TextField
            select
            size="small"
            label="Orientación A4"
            value={!fitsPortrait ? 'landscape' : config.orientation}
            onChange={(e) => updateConfig({ orientation: e.target.value as 'auto' | 'portrait' | 'landscape' })}
            helperText={
              !fitsPortrait
                ? 'Con estas columnas activas se imprime en Horizontal (297×210 mm) para conservar 10 dígitos legibles.'
                : 'Automática imprime Vertical (16 filas) o Horizontal (12 filas) según las columnas elegidas.'
            }
          >
            <MenuItem value="auto" disabled={!fitsPortrait}>
              Automática (Vertical si entra)
            </MenuItem>
            <MenuItem value="portrait" disabled={!fitsPortrait}>
              A4 Vertical (16 filas/hoja)
            </MenuItem>
            <MenuItem value="landscape">A4 Horizontal (12 filas/hoja)</MenuItem>
          </TextField>

          <Box sx={{ mt: 0.5 }}>
            <Typography variant="caption" sx={{ fontWeight: 700, color: '#475569', display: 'block', mb: 0.5 }}>
              Raza y pelaje de las crías
            </Typography>
            <RadioGroup value={config.breedMode} onChange={(e) => handleBreedModeChange(e.target.value as Par01BreedMode)}>
              <FormControlLabel value="WRITTEN" control={<Radio size="small" />} label="Escritas en cada fila (Raza + Pelaje)" />
              <FormControlLabel value="CODE" control={<Radio size="small" />} label="Por código en encabezado (A, B, C, D)" />
              <FormControlLabel value="FIXED" control={<Radio size="small" />} label="Raza fija en el rodeo (no se anota en filas)" />
            </RadioGroup>
          </Box>

          {config.breedMode === 'FIXED' && (
            <Paper variant="outlined" sx={{ p: 1.5, bgcolor: '#f8fafc', borderRadius: '6px' }}>
              <Stack spacing={1.25}>
                <TextField
                  select
                  size="small"
                  label="Raza fija de las crías"
                  value={config.fixedBreed?.breedId ?? ''}
                  onChange={(e) => {
                    const breed = breedMap.get(Number(e.target.value));
                    if (breed) updateConfig({ fixedBreed: selectionFromBreed(breed) });
                  }}
                >
                  {breeds.map((b) => (
                    <MenuItem key={b.id} value={Number(b.id)}>
                      {b.name}
                    </MenuItem>
                  ))}
                </TextField>
                {config.fixedBreed && (breedMap.get(config.fixedBreed.breedId)?.colors?.length ?? 0) > 0 && (
                  <TextField
                    select
                    size="small"
                    label="Pelaje fijo (opcional)"
                    value={config.fixedBreed.colorId ?? ''}
                    onChange={(e) => {
                      const breed = breedMap.get(config.fixedBreed!.breedId);
                      if (!breed) return;
                      updateConfig({ fixedBreed: selectionFromBreed(breed, e.target.value === '' ? null : Number(e.target.value)) });
                    }}
                  >
                    <MenuItem value="">
                      <em>Sin pelaje fijo</em>
                    </MenuItem>
                    {breedMap.get(config.fixedBreed.breedId)?.colors?.map((c) => (
                      <MenuItem key={c.id} value={c.id}>
                        {c.name}
                      </MenuItem>
                    ))}
                  </TextField>
                )}
              </Stack>
            </Paper>
          )}

          {config.breedMode === 'CODE' && (
            <Paper variant="outlined" sx={{ p: 1.5, bgcolor: '#f8fafc', borderRadius: '6px' }}>
              <Stack spacing={1}>
                {config.breedLegend.map((entry, idx) => {
                  const colors = breedMap.get(entry.breedId)?.colors ?? [];
                  return (
                    <Stack key={entry.code} direction="row" spacing={1} alignItems="center">
                      <Typography sx={{ fontFamily: 'monospace', fontWeight: 900, minWidth: 18 }}>{entry.code}</Typography>
                      <TextField
                        select
                        size="small"
                        label="Raza"
                        value={entry.breedId}
                        sx={{ flex: 1 }}
                        onChange={(e) => {
                          const b = breedMap.get(Number(e.target.value));
                          if (b) updateLegendEntry(idx, selectionFromBreed(b));
                        }}
                      >
                        {breeds.map((b) => (
                          <MenuItem key={b.id} value={Number(b.id)}>
                            {b.name}
                          </MenuItem>
                        ))}
                      </TextField>
                      {colors.length > 0 && (
                        <TextField
                          select
                          size="small"
                          label="Pelaje"
                          value={entry.colorId ?? ''}
                          sx={{ flex: 1 }}
                          onChange={(e) => {
                            const b = breedMap.get(entry.breedId);
                            if (b) updateLegendEntry(idx, selectionFromBreed(b, e.target.value === '' ? null : Number(e.target.value)));
                          }}
                        >
                          <MenuItem value="">
                            <em>Opc.</em>
                          </MenuItem>
                          {colors.map((c) => (
                            <MenuItem key={c.id} value={c.id}>
                              {c.name}
                            </MenuItem>
                          ))}
                        </TextField>
                      )}
                      <IconButton size="small" onClick={() => removeLegendEntry(idx)} aria-label={`Quitar código ${entry.code}`}>
                        <DeleteOutlineIcon fontSize="small" />
                      </IconButton>
                    </Stack>
                  );
                })}
                {config.breedLegend.length < 4 && (
                  <Button size="small" startIcon={<AddIcon />} onClick={addLegendEntry} sx={{ textTransform: 'none', alignSelf: 'flex-start' }}>
                    Agregar código ({CODE_LETTERS[config.breedLegend.length]})
                  </Button>
                )}
              </Stack>
            </Paper>
          )}
        </Box>

        <Divider sx={{ borderColor: '#e2e8f0' }} />

        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
          <Typography variant="subtitle2" sx={sectionTitleSx}>
            3. Encabezado
          </Typography>
          {!isBlank ? (
            <Alert severity="info" sx={{ borderRadius: '6px' }}>
              El código, los lotes actuales («LOTE A RECORRER»), período y responsable salen de la orden. La fecha de recorrida se anota a mano.
            </Alert>
          ) : (
            <>
              <TextField label="Período" size="small" value={header.periodo} onChange={(e) => setHeaderField('periodo', e.target.value)} />
              <TextField label="Responsable" size="small" value={header.responsable} onChange={(e) => setHeaderField('responsable', e.target.value)} />
            </>
          )}
        </Box>
      </Box>

      <Box sx={{ p: 2.5, borderTop: '1px solid #e2e8f0', bgcolor: '#f8fafc', display: 'flex', flexDirection: 'column', gap: 1.5 }}>
        <Button
          fullWidth
          variant="outlined"
          color="error"
          startIcon={<RestartAltIcon />}
          onClick={() => (!isBlank && birthOrderId ? updateConfig(DEFAULT_PAR01_CONFIG) : reset())}
          sx={{ textTransform: 'none', fontWeight: 600, borderRadius: '6px', height: '38px', bgcolor: '#ffffff' }}
        >
          Restablecer Configuración
        </Button>
        <Button
          fullWidth
          variant="contained"
          disableElevation
          onClick={onClose}
          sx={{ bgcolor: '#0f172a', color: '#ffffff', fontWeight: 700, textTransform: 'none', borderRadius: '6px', height: '38px', '&:hover': { bgcolor: '#1e293b' } }}
        >
          Aplicar y Cerrar
        </Button>
      </Box>
    </Drawer>
  );
};

export default Par01ConfigDrawer;
