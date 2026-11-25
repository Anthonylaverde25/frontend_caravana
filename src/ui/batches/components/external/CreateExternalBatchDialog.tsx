import React, { forwardRef, useEffect, useRef } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Box, Button, Dialog, Slide } from '@mui/material';
import type { TransitionProps } from '@mui/material/transitions';
import FullScreenEntryBar from '@/components/FullScreenEntryBar';
import { toast } from 'sonner';
import { useCreateEntryOrder, useUpdateEntryOrderDraft } from '@/features/entry-orders/hooks/useEntryOrderMutations';
import { EntryOrder, EntryOrderResult, StoreEntryOrderPayload, entryOrderApiError, entryOrderErrorMessage } from '@/features/entry-orders/types';
import {
  ExternalBatchFormInput,
  ExternalBatchFormValues,
  draftErrorsOf,
  emptyExternalBatchForm,
  externalBatchSchema,
  formFromOrder,
  toDraftPayload,
  toEntryOrderPayload
} from './externalBatchSchema';
import { ExternalBatchForm } from './externalFormParts';
import ExternalOrderFormBody from './ExternalOrderFormBody';
import type { TripChoice } from './OpenPurchaseNotice';

/** The slide-up of the Material UI full-screen dialog. */
const SlideUp = forwardRef(function SlideUp(props: TransitionProps & { children: React.ReactElement }, ref: React.Ref<unknown>) {
  return <Slide direction="up" ref={ref} {...props} />;
});

export type ExternalBatchDialogMode = 'order' | 'register';

interface CreateExternalBatchDialogProps {
  open: boolean;
  onClose: () => void;
  /**
   * `order`: the purchase is closed and the DTE has not arrived ("Guardar borrador" / "Confirmar
   * compra"). `register`: the DTE is in hand, so the form only gathers the troop and hands it to
   * the confirmation, where the DTE is loaded ("Continuar").
   */
  mode: ExternalBatchDialogMode;
  /** A draft to keep editing. */
  draft?: EntryOrder | null;
  /** The troop already declared, when coming back from the confirmation to edit it. */
  initialValues?: ExternalBatchFormInput | null;
  onSaved?: (result: EntryOrderResult) => void;
  onContinue?: (values: ExternalBatchFormInput) => void;
  /** "Registrar ingreso": this truck is another trip of a purchase on record. */
  onTrip?: (choice: TripChoice) => void;
}

/**
 * "Alta de Lote Externo": declares a purchase — origin, troop, breeds, where its animals go,
 * weights and health — and creates its entry order. Its animals enter their own destination batches
 * directly when received; what has no destination goes to a transit batch, created empty when the
 * purchase is confirmed. The transit batch is not classified: its animals enter the productive flow
 * when they are assigned to an own batch, which is the one that declares activity and type.
 */
export const CreateExternalBatchDialog: React.FC<CreateExternalBatchDialogProps> = ({
  open,
  onClose,
  mode,
  draft,
  initialValues,
  onSaved,
  onContinue,
  onTrip
}) => {
  const create = useCreateEntryOrder();
  const update = useUpdateEntryOrderDraft();
  const form = useForm<ExternalBatchFormInput, unknown, ExternalBatchFormValues>({
    resolver: zodResolver(externalBatchSchema),
    defaultValues: emptyExternalBatchForm()
  }) as ExternalBatchForm;
  const { handleSubmit, reset, setError, clearErrors } = form;
  const isPending = create.isPending || update.isPending;
  const contentRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;

    const base = draft ? formFromOrder(draft) : (initialValues ?? emptyExternalBatchForm(mode === 'register' ? 'SAME' : 'LATER'));

    // Registering: the animals are weighed at the chute, so the estimated weight is not asked.
    reset({ ...base, weighed_at_reception: mode === 'register', ...(mode === 'register' ? { estimated_weight: null } : {}) });
  }, [open, draft, initialValues, mode, reset]);

  /** Server errors back onto their fields: form validation, domain errors with a field, or a toast. */
  const showServerError = (error: unknown) => {
    const body = entryOrderApiError(error);

    if (body?.errors) {
      Object.entries(body.errors).forEach(([field, messages]) =>
        setError(field as keyof ExternalBatchFormInput, {
          message: messages[0]
        })
      );
      return;
    }

    if (body?.field) {
      setError(body.field as keyof ExternalBatchFormInput, {
        message: body.message
      });
    }

    toast.error(entryOrderErrorMessage(error, 'No se pudo guardar la orden de ingreso'));
  };

  /** A long form: the first field the validation marked is brought into view. */
  const revealFirstError = () =>
    requestAnimationFrame(() => contentRef.current?.querySelector('.Mui-error')?.scrollIntoView({ behavior: 'smooth', block: 'center' }));

  const send = (payload: StoreEntryOrderPayload) => {
    const handlers = {
      onSuccess: (result: EntryOrderResult) => {
        onSaved?.(result);
        onClose();
      },
      onError: showServerError
    };

    if (draft) update.mutate({ id: draft.id, payload }, handlers);
    else create.mutate(payload, handlers);
  };

  const save = (confirm: boolean) =>
    handleSubmit((values) => {
      if (mode === 'register') {
        onContinue?.(form.getValues());
        return;
      }

      send({ ...toEntryOrderPayload(values), confirm });
    }, revealFirstError);

  // A draft is kept with whatever is filled in: only the origin is required.
  const saveDraft = () => {
    const input = form.getValues();
    const errors = Object.entries(draftErrorsOf(input));

    clearErrors();

    if (errors.length > 0) {
      errors.forEach(([field, message]) => setError(field as keyof ExternalBatchFormInput, { message }));
      revealFirstError();
      return;
    }

    send({ ...toDraftPayload(input), confirm: false });
  };

  const title = draft ? `Borrador ${draft.code}` : mode === 'register' ? 'Registrar ingreso de hacienda externa' : 'Nueva orden de ingreso';

  const dteNote =
    mode === 'register'
      ? 'La hacienda ya llegó: después de la tropa se cargan el DTE (obligatorio) y sus caravanas.'
      : 'La orden nace sin caravanas: al confirmarla queda en espera del DTE, obligatorio para recibir. Si todavía falta algo, guardala como borrador.';

  return (
    <Dialog
      fullScreen
      open={open}
      onClose={isPending ? undefined : onClose}
      TransitionComponent={SlideUp}
      PaperProps={{ sx: { borderRadius: 0, bgcolor: 'background.paper' } }}
    >
      <FullScreenEntryBar
        title={title}
        subtitle=""
        primaryLabel={isPending ? 'Guardando…' : mode === 'register' ? 'Continuar con el DTE' : 'Confirmar compra'}
        primaryIcon={mode === 'register' ? 'heroicons-outline:arrow-right' : 'heroicons-outline:check'}
        busy={isPending}
        onClose={onClose}
        onPrimary={save(true)}
        secondaryAction={
          mode === 'order' && (
            <Button
              color="inherit"
              variant="outlined"
              onClick={saveDraft}
              disabled={isPending}
              sx={{ textTransform: 'none', fontWeight: 600, borderRadius: '6px', borderColor: 'currentColor' }}
            >
              {draft ? 'Guardar cambios' : 'Guardar borrador'}
            </Button>
          )
        }
      />

      <Box ref={contentRef} sx={{ flex: 1, minHeight: 0, overflow: 'auto', px: { xs: 2, md: 4 }, pt: { xs: 2.5, md: 3.5 }, pb: 7 }}>
        <ExternalOrderFormBody
          form={form}
          open={open}
          atReception={mode === 'register'}
          orderNumber={draft?.number}
          orderCode={draft?.code}
          notice={dteNote}
          onTrip={onTrip}
        />
      </Box>
    </Dialog>
  );
};

export default CreateExternalBatchDialog;
