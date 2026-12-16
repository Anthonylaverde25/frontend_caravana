import type { ServiceEntryKind } from '@/core/batches/domain/entities/Batch';
import ServiceEntryChip from '@/ui/gestation/components/service-entry/ServiceEntryChip';

interface HerdBatchServiceTabProps {
	code: string;
	entryKind?: ServiceEntryKind;
	onOpen?: () => void;
}

/** The service mark sitting on the top border of a batch that is with the bulls. */
export function HerdBatchServiceTab({ code, entryKind, onOpen }: HerdBatchServiceTabProps) {
	return (
		<ServiceEntryChip
			code={code}
			entryKind={entryKind}
			onOpen={onOpen}
			sx={{ position: 'absolute', top: -11, left: 64, zIndex: 2, boxShadow: '0 1px 2px rgba(16,24,40,.18)' }}
		/>
	);
}

export default HerdBatchServiceTab;
