import { useSnackbar } from 'notistack';
import { useState } from 'react';
import type {
	IssueEvaluationSheetInput,
	SheetDelivery
} from '@/core/veterinary/application/use-cases/IssueEvaluationSheetUseCase';
import { EvaluationSheetRejectedError } from '@/core/veterinary/domain/errors/EvaluationSheetErrors';
import type { IssuedPortalToken } from '@/core/veterinary/domain/VeterinaryTypes';
import { useIssueEvaluationSheet } from '@/features/gestation/hooks/useIssueEvaluationSheet';

const LINK_FAILED = 'El acta se emitió, pero no se pudo generar el enlace de firma. Genérelo desde accesos temporales.';

/** "Cerrar planilla": issues the act, says how it went and keeps the link on screen when there is one. */
export function useCloseEvaluationSheet(veterinarianName: string | undefined, onExit: () => void) {
	const { enqueueSnackbar } = useSnackbar();
	const { mutateAsync } = useIssueEvaluationSheet();
	const [isOpen, setIsOpen] = useState(false);
	/** Only until the act exists: its delivery does not hold the screen. */
	const [isSaving, setIsSaving] = useState(false);
	// The plaintext link exists only in the response that mints it: only its hash is stored. If it
	// is not shown here it is gone, and recovering it means reissuing the grant.
	const [issuedAccess, setIssuedAccess] = useState<IssuedPortalToken | null>(null);

	const professional = veterinarianName ?? 'El profesional';

	/** Says how the act was delivered. Answers the link that has to stay on screen, if any. */
	const sayDelivery = (delivery: SheetDelivery): IssuedPortalToken | null => {
		switch (delivery.kind) {
			case 'INBOX':
				enqueueSnackbar(`${professional} ya la tiene en su bandeja del portal para firmar.`, {
					variant: 'info'
				});

				return null;
			case 'ALREADY_OPEN':
				enqueueSnackbar(
					`${professional} ya tiene un acceso vigente hasta el ${delivery.expiresAt}, que abre esta acta. No se emitió un enlace nuevo.`,
					{ variant: 'info' }
				);

				return null;
			case 'LINK_FAILED':
				enqueueSnackbar(delivery.reason ?? LINK_FAILED, { variant: 'error' });

				return null;
			case 'LINK': {
				const { email, token } = delivery.issued;

				if (email.sent) {
					enqueueSnackbar(`Enlace enviado a ${email.recipient}. Vence el ${token.expires_at}.`, {
						variant: 'success'
					});
				}

				return token?.access_url ? delivery.issued : null;
			}
		}
	};

	const issue = async (sheet: Omit<IssueEvaluationSheetInput, 'onIssued'>) => {
		setIsSaving(true);

		try {
			const delivery = await mutateAsync({
				...sheet,
				onIssued: (act) => {
					setIsSaving(false);
					setIsOpen(false);
					enqueueSnackbar(`Acta ${act.protocol_number} emitida. Falta la firma del profesional.`, {
						variant: 'success'
					});
				}
			});
			const link = sayDelivery(delivery);

			// Stay on the screen while the only copy of the link is on it. Leaving now would strand
			// an act nobody can reach, and the fix would be reissuing a grant that already exists.
			if (link) setIssuedAccess(link);
			else onExit();
		} catch (error) {
			setIsSaving(false);
			const reason = error instanceof EvaluationSheetRejectedError ? error.reason : null;
			enqueueSnackbar(reason ?? 'Error al emitir el acta de manga.', { variant: 'error' });
		}
	};

	const copyLink = async () => {
		if (!issuedAccess?.token.access_url) return;

		await navigator.clipboard.writeText(issuedAccess.token.access_url);
		enqueueSnackbar('Enlace copiado al portapapeles.', { variant: 'success' });
	};

	const dismissLink = () => {
		setIssuedAccess(null);
		onExit();
	};

	return {
		isOpen,
		open: () => setIsOpen(true),
		close: () => setIsOpen(false),
		isSaving,
		issue,
		issuedAccess,
		copyLink,
		dismissLink
	};
}
