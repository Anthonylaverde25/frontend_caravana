import React, { useState } from 'react';
import { Autocomplete, IconButton, MenuItem, Stack, TextField, Tooltip } from '@mui/material';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import { useSnackbar } from 'notistack';
import { useQueryClient } from '@tanstack/react-query';
import { usePartners } from '@/features/partners/hooks/usePartners';
import { useFarms } from '@/features/partners/hooks/useFarms';
import { useCreateFarm } from '@/features/partners/hooks/useCreateFarm';
import CreatePartnerDialog from '@/ui/partners/components/CreatePartnerDialog';
import AddFarmDialog from '@/ui/partners/components/AddFarmDialog';
import { ExternalBatchForm, ExternalFormSection, filledSx } from './externalFormParts';

import { formatCuit } from '@/core/shared/domain/cuit';
import { LIVESTOCK_SELLERS } from '@/core/partners/domain/entities/PartnerRole';
/**
 * Who sells, from where and when: the provider, one of its establishments (with its RENSPA,
 * read-only) and the purchase date. Provider and establishment can be created here without
 * leaving the form.
 */
export const ExternalOriginSection: React.FC<{ form: ExternalBatchForm }> = ({ form }) => {
  const { enqueueSnackbar } = useSnackbar();
  const queryClient = useQueryClient();
  const { watch, setValue, register, formState } = form;
  const { errors } = formState;
  const providerId = watch('provider_id') as number | undefined;
  const farmId = watch('farm_id') as number | undefined;
  const { data: suppliers = [], isLoading: isLoadingSuppliers } = usePartners(LIVESTOCK_SELLERS);
  const { data: farms = [], isLoading: isLoadingFarms } = useFarms(providerId);
  const createFarm = useCreateFarm();
  const [isSupplierOpen, setIsSupplierOpen] = useState(false);
  const [isFarmOpen, setIsFarmOpen] = useState(false);

  const activeSuppliers = suppliers.filter((s) => s.is_active);
  const provider = activeSuppliers.find((s) => s.id === providerId) ?? null;
  const providerFarms = farms.filter((f) => f.provider_id === providerId);
  const farm = providerFarms.find((f) => f.id === farmId);

  const chooseProvider = (id: number | undefined) => {
    setValue('provider_id', id, { shouldValidate: Boolean(id) });
    setValue('farm_id', undefined);
  };

  return (
    <ExternalFormSection id="origin" title="Origen" description="Quién vende, desde qué establecimiento y cuándo se cerró la compra.">
      <Stack direction="row" spacing={0.5} alignItems="flex-start">
        <Autocomplete
          fullWidth
          options={activeSuppliers}
          loading={isLoadingSuppliers}
          value={provider}
          getOptionLabel={(option) => option.name}
          isOptionEqualToValue={(option, value) => option.id === value.id}
          onChange={(_, option) => chooseProvider(option?.id)}
          // app-base.css puts every MUI modal at z-index 9999, above the Autocomplete popper
          // (1300): without this the list opens behind the dialog and looks empty.
          slotProps={{ popper: { sx: { zIndex: 10000 } } }}
          renderOption={(props, option) => (
            <li {...props} key={option.id}>
              {option.name}
              {option.cuit ? ` · ${formatCuit(option.cuit)}` : ''}
            </li>
          )}
          renderInput={(params) => (
            <TextField
              {...params}
              label="Proveedor / Vendedor"
              variant="filled"
              required
              error={!!errors.provider_id}
              helperText={errors.provider_id?.message}
              // The Autocomplete pads its filled input more than the theme does: evened out so
              // it is as tall as the other fields.
              sx={{
                ...filledSx,
                '& .MuiFilledInput-root': { ...filledSx['& .MuiFilledInput-root'], pt: 0, pb: 0 },
                '& .MuiFilledInput-root .MuiAutocomplete-input': { py: '4px' }
              }}
            />
          )}
        />
        <Tooltip title="Nuevo proveedor">
          <IconButton size="small" onClick={() => setIsSupplierOpen(true)}>
            <FuseSvgIcon size={20}>heroicons-outline:plus-circle</FuseSvgIcon>
          </IconButton>
        </Tooltip>
      </Stack>

      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} alignItems="flex-start">
      <Stack direction="row" spacing={0.5} alignItems="flex-start" sx={{ flex: 2, width: '100%' }}>
        <TextField
          select
          fullWidth
          label="Establecimiento"
          variant="filled"
          required
          disabled={!providerId}
          value={farmId ?? ''}
          onChange={(e) =>
            setValue('farm_id', Number(e.target.value), {
              shouldValidate: true
            })
          }
          error={!!errors.farm_id}
          helperText={
            errors.farm_id?.message ??
            (farm ? `RENSPA ${farm.renspa || 'sin declarar'}` : isLoadingFarms && providerId ? 'Cargando establecimientos…' : undefined)
          }
          sx={filledSx}
        >
          {providerFarms.length === 0 && (
            <MenuItem disabled value="">
              El proveedor no tiene establecimientos: crealo con +
            </MenuItem>
          )}
          {providerFarms.map((option) => (
            <MenuItem key={option.id} value={option.id}>
              {option.name}
            </MenuItem>
          ))}
        </TextField>
        <Tooltip title={providerId ? 'Nuevo establecimiento del proveedor' : 'Elegí primero el proveedor'}>
          <span>
            <IconButton size="small" disabled={!providerId} onClick={() => setIsFarmOpen(true)}>
              <FuseSvgIcon size={20}>heroicons-outline:plus-circle</FuseSvgIcon>
            </IconButton>
          </span>
        </Tooltip>
      </Stack>

      <TextField
        {...register('purchase_date')}
        label="Fecha de compra"
        type="date"
        variant="filled"
        required
        fullWidth
        InputLabelProps={{ shrink: true }}
        inputProps={{ max: new Date().toISOString().slice(0, 10) }}
        error={!!errors.purchase_date}
        helperText={errors.purchase_date?.message}
        sx={{ ...filledSx, flex: 1 }}
      />
      </Stack>

      <CreatePartnerDialog
        open={isSupplierOpen}
        onClose={() => setIsSupplierOpen(false)}
        onSuccess={(created) => {
          if (created?.id) chooseProvider(created.id);
        }}
      />
      <AddFarmDialog
        open={isFarmOpen}
        onClose={() => setIsFarmOpen(false)}
        onAdd={(values) =>
          createFarm.mutate({ ...values, provider_id: providerId } as never, {
            onSuccess: (created: { id?: number } | undefined) => {
              enqueueSnackbar('Establecimiento creado', { variant: 'success' });
              // The hook refreshes the global list only; the select reads the provider's farms.
              queryClient.invalidateQueries({ queryKey: ['farms'] });

              if (created?.id) setValue('farm_id', created.id, { shouldValidate: true });
            },
            onError: (error: unknown) =>
              enqueueSnackbar(
                (error as { response?: { data?: { message?: string } } })?.response?.data?.message ?? 'No se pudo crear el establecimiento',
                { variant: 'error' }
              )
          })
        }
      />
    </ExternalFormSection>
  );
};

export default ExternalOriginSection;
