import { useEffect, useRef, useState } from 'react';
import ReplacementReleaseDialog from './ReplacementReleaseDialog';
import { registerReplacementReleaseAsker, type ReplacementReleaseRequest } from './replacementReleaseConfirmation';

/**
 * Mounted once at the app root: answers the axios interceptor when a movement would take
 * replacement heifers to Invernada, on any screen that moves animals.
 */
function ReplacementReleaseDialogHost() {
	const [request, setRequest] = useState<ReplacementReleaseRequest | null>(null);
	const resolver = useRef<((confirmed: boolean) => void) | null>(null);

	useEffect(
		() =>
			registerReplacementReleaseAsker(
				(next) =>
					new Promise<boolean>((resolve) => {
						// A previous question still open is answered as cancelled: only one at a time.
						resolver.current?.(false);
						resolver.current = resolve;
						setRequest(next);
					})
			),
		[]
	);

	const answer = (confirmed: boolean) => {
		resolver.current?.(confirmed);
		resolver.current = null;
		setRequest(null);
	};

	return (
		<ReplacementReleaseDialog
			open={request !== null}
			message={request?.message ?? ''}
			animals={request?.animals ?? []}
			onCancel={() => answer(false)}
			onConfirm={() => answer(true)}
		/>
	);
}

export default ReplacementReleaseDialogHost;
