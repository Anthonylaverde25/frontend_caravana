import React, { useEffect, useMemo, useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router';
import { Box, Button, Paper, Stack, Typography } from '@mui/material';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import { toast } from 'sonner';
import ViewLayout from '@/components/ViewLayout';
import { useRegisterEntry } from '@/features/entry-orders/hooks/useEntryOrderMutations';
import { entryOrderApiError, entryOrderErrorMessage, rowErrorsOf } from '@/features/entry-orders/types';
import CreateExternalBatchDialog from '@/ui/batches/components/external/CreateExternalBatchDialog';
import { ExternalBatchFormInput, externalBatchSchema, headCountOf, toEntryOrderPayload } from '@/ui/batches/components/external/externalBatchSchema';
import { sectionTitleSx } from '@/ui/weaning-orders/components/form/formStyles';
import EntryConfirmSidebar from '../components/entry-confirm/EntryConfirmSidebar';
import EntryTroopContextCard from '../components/entry-confirm/EntryTroopContextCard';
import EntryTroopDetailDrawer from '../components/entry-confirm/EntryTroopDetailDrawer';
import EntryWeightsCard from '../components/entry-confirm/EntryWeightsCard';
import { useCategoryWeights } from '../components/entry-confirm/useCategoryWeights';
import IncompleteEntryAlert from '../components/entry-confirm/IncompleteEntryAlert';
import { useDteDraft } from '../components/dte/useDteDraft';
import ReceptionRowsSection from '../components/reception/ReceptionRowsSection';
import PurchaseMismatchDialog, { type PurchaseMismatch, purchaseMismatchOf } from '../components/reception/PurchaseMismatchDialog';
import { lineExcessesOf, purchaseLinesOfForm } from '../components/reception/purchaseLineCheck';
import { sexCheckOf } from '../components/reception/sexCheck';
import { ReceptionTroopContext, useReceptionRows } from '../components/reception/useReceptionRows';
import { useDeclaredTroop } from './useDeclaredTroop';

/** Until the troop is read: no categories, nothing to weigh. */
const NO_TROOP: ReceptionTroopContext = {
  isMixed: false,
  breeds: [],
  categories: [],
  needsCategory: false,
  inheritedSex: null,
  minWeight: null,
  maxWeight: null
};

export interface RegisterEntryState {
  troop: ExternalBatchFormInput;
  /** Where "Registrar ingreso" was started: the tray or the external batches. */
  backTo?: string;
}

/**
 * Second step of "Registrar ingreso", laid out like "Recibir y registrar caravanas": a side column
 * with the troop declared in the dialog, read-only (with "Editar" to go back to it), the DTE —
 * required: every movement of bovines is covered by its DT-e — and the count; and the caravan
 * grid, a row per head, taking the
 * rest of the screen. At least one caravan is required. Everything is created in one transaction;
 * if a caravan is rejected, nothing is.
 */
export const RegisterEntryConfirmView: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const state = location.state as RegisterEntryState | null;
  const register = useRegisterEntry();
  const draft = useDteDraft();
  const [isEditing, setIsEditing] = useState(false);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [closeNow, setCloseNow] = useState(false);
  const [closeReason, setCloseReason] = useState('');
  const [closeReasonMissing, setCloseReasonMissing] = useState(false);
  const [mismatch, setMismatch] = useState<PurchaseMismatch | null>(null);
  const parsed = useMemo(() => (state?.troop ? externalBatchSchema.safeParse(state.troop) : null), [state]);
  const declared = useDeclaredTroop(parsed?.success ? parsed.data : null);
  // A troop of one sex fixes the sex of every caravan: a sex a tag line carries is kept apart.
  const rows = useReceptionRows({ asksSex: declared?.context.isMixed ?? true });
  const weights = useCategoryWeights(declared?.context ?? NO_TROOP);
  const bought = parsed?.success ? headCountOf(parsed.data.categories) : 0;
  // Head the caravans are written for: the DTE count once written, the troop bought until then.
  const expectedHeads = draft.headCount === '' ? bought : draft.heads;
  const { ensureRows } = rows;

  // A row per head expected from the start, like the blank lines of the ING-03.
  useEffect(() => {
    if (expectedHeads > 0) ensureRows(expectedHeads);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [expectedHeads]);

  const backTo = state?.backTo === '/entry-orders' ? '/entry-orders' : '/batches/external';

  if (!state?.troop || !parsed?.success || !declared) {
    return <Navigate to={backTo} replace />;
  }

  const values = parsed.data;
  // The sexes being loaded against the ones the troop declared (when it did), as on a reception.
  const sexCheck = sexCheckOf(
    { sex_composition: values.sex_composition ?? null, male_count: values.male_count ?? null, female_count: values.female_count ?? null },
    rows.counts.male,
    rows.counts.female
  );
  const received = rows.counts.total;
  const dteHeads = draft.headCount === '' ? received : draft.heads;
  // Fewer head with DTE than bought wait for another DTE; fewer animals than the DTE, for a later reception.
  const short = received > 0 && (dteHeads < bought || received < dteHeads);
  const heads = (n: number) => (n === 1 ? '1 cabeza' : `${n} cabezas`);
  // Both can happen at once: head the DTE does not declare, and declared head still on their way.
  const shortMessage = [
    dteHeads < bought ? `El DTE declara ${dteHeads} de ${bought} cabezas compradas: la orden queda "En espera de DTE" por ${heads(bought - dteHeads)}.` : null,
    received < dteHeads ? `Ingresan ${received} de las ${dteHeads} declaradas: ${heads(dteHeads - received)} ${dteHeads - received === 1 ? 'queda' : 'quedan'} en tránsito.` : null
  ]
    .filter(Boolean)
    .join(' ');

  /** `purchaseChecked`: "Registrar igual" was answered, or the caravans fit what was bought. */
  const submit = (purchaseChecked = false) => {
    const closeReasonOk = !(short && closeNow) || closeReason.trim().length >= 3;

    setCloseReasonMissing(!closeReasonOk);
    if (!draft.validate(received) || !closeReasonOk) return;
    if (received === 0) {
      toast.error('Cargá la caravana de al menos un animal que ingresó.');
      return;
    }
    // Asked on click, never live: more of a sex, a category or a breed than bought is a typo, or what really came.
    const found = purchaseChecked
      ? null
      : purchaseMismatchOf(sexCheck, lineExcessesOf(purchaseLinesOfForm(values, declared.context), rows.rows, declared.context));

    if (found) {
      setMismatch(found);
      return;
    }

    register.mutate(
      {
        ...toEntryOrderPayload(values),
        dte: { ...draft.payload(), head_count: dteHeads, entered_at: draft.enteredAt, animals: rows.animals(weights.averageOf) },
        close_incomplete_reason: short && closeNow ? closeReason.trim() || null : null
      },
      {
        onSuccess: (result) => navigate(`/entry-orders?orderId=${result.order.id}`, { replace: true }),
        onError: (error) => {
          const body = entryOrderApiError(error);

          draft.setHeaderErrors(
            (body?.header_errors ?? []).length > 0
              ? body!.header_errors!
              : Object.entries(body?.errors ?? {})
                  // The animals' errors go on their row, not on the DTE.
                  .filter(([field]) => field.startsWith('dte.') && !field.startsWith('dte.animals.'))
                  .map(([field, messages]) => ({ field: field.replace('dte.', ''), code: 'INVALID', message: messages[0] }))
          );
          rows.setRowErrors(rowErrorsOf(body));
          toast.error(entryOrderErrorMessage(error, 'No se pudo registrar el ingreso'));
        }
      }
    );
  };

  return (
    <ViewLayout
      title="Registrar ingreso"
      subtitle="La hacienda ya llegó: confirmá las cabezas y cargá la caravana de cada animal. Se crean la orden, el lote externo y las caravanas en un solo paso."
      actions={
        <Stack direction="row" spacing={1.5}>
          <Button onClick={() => navigate(backTo)} disabled={register.isPending} sx={{ textTransform: 'none', fontWeight: 600 }}>
            Cancelar
          </Button>
          <Button
            variant="contained"
            disableElevation
            onClick={() => submit()}
            disabled={register.isPending}
            startIcon={<FuseSvgIcon size={18}>heroicons-outline:check</FuseSvgIcon>}
            sx={{ px: 3, fontWeight: 700, borderRadius: '6px', textTransform: 'none' }}
          >
            {register.isPending ? 'Registrando…' : `Registrar ingreso · ${received} caravana(s)`}
          </Button>
        </Stack>
      }
    >
      <Stack spacing={2.5}>
        <EntryTroopContextCard
          summary={declared.summary}
          onViewDetail={() => setIsDetailOpen(true)}
          onEdit={() => setIsEditing(true)}
        />

        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', lg: '360px minmax(0, 1fr)' }, gap: 2.5, alignItems: 'start' }}>
          <EntryConfirmSidebar
            draft={draft}
            pending={bought}
            declared={expectedHeads}
            received={received}
            injured={rows.counts.injured}
            weighing={<EntryWeightsCard weights={weights} rows={rows.rows} troop={declared.context} />}
          >
            {short && (
              <IncompleteEntryAlert
                message={shortMessage}
                closeNow={closeNow}
                onCloseNow={setCloseNow}
                reason={closeReason}
                onReason={setCloseReason}
                reasonMissing={closeReasonMissing}
              />
            )}
          </EntryConfirmSidebar>

          <Paper variant="outlined" sx={{ p: 2, borderRadius: '8px', minWidth: 0 }}>
            <Typography sx={{ ...sectionTitleSx, mb: 1.5 }}>Caravanas de los animales que llegaron</Typography>
            <ReceptionRowsSection
              draft={rows}
              troop={declared.context}
              expected={expectedHeads}
              expectedLabel="declaradas"
              averageOf={weights.averageOf}
              sexCheck={sexCheck}
            />
          </Paper>
        </Box>
      </Stack>

      <PurchaseMismatchDialog
        mismatch={mismatch}
        onReview={() => setMismatch(null)}
        onRegister={() => {
          setMismatch(null);
          submit(true);
        }}
      />

      <EntryTroopDetailDrawer
        open={isDetailOpen}
        summary={declared.summary}
        onClose={() => setIsDetailOpen(false)}
        onEdit={() => {
          setIsDetailOpen(false);
          setIsEditing(true);
        }}
      />

      <CreateExternalBatchDialog
        open={isEditing}
        mode="register"
        initialValues={state.troop}
        onClose={() => setIsEditing(false)}
        onContinue={(troop) => {
          setIsEditing(false);
          navigate(location.pathname, { replace: true, state: { troop, backTo: state.backTo } satisfies RegisterEntryState });
        }}
      />
    </ViewLayout>
  );
};

export default RegisterEntryConfirmView;
