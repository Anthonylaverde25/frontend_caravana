import { useState } from 'react';
import useUser from '@auth/useUser';
import ChangePasswordDialog from './ChangePasswordDialog';

/**
 * An account created by the owner or the administrator carries a provisional password: before
 * going on, its holder replaces it with one only they know. The API clears the mark; the next
 * session no longer shows this.
 */
export default function ProvisionalPasswordGate() {
	const { data: user, isGuest } = useUser();
	const [changed, setChanged] = useState(false);
	const provisional = Boolean(user?.must_change_password);

	return (
		<ChangePasswordDialog
			open={!isGuest && provisional && !changed}
			required
			onClose={() => undefined}
			onChanged={() => setChanged(true)}
		/>
	);
}
