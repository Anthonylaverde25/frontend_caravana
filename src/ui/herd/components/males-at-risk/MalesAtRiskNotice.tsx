import { useState } from 'react';
import { Box, Button, Stack, Typography } from '@mui/material';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import type { Batch } from '@/core/batches/domain/entities/Batch';
import { Permission } from '@/core/access/permissions';
import { useCan } from '@/features/access/useCan';
import { useMalesAtRisk } from '@/features/male-exposure/useMalesAtRisk';
import BatchQuickTransferDialog from '@/ui/batches/components/details/BatchQuickTransferDialog';
import CastrationDialog from '../castration/CastrationDialog';
import { malesAtRiskCompany, malesAtRiskLines, malesAtRiskTitle } from './malesAtRiskText';

interface MalesAtRiskNoticeProps {
	batchId?: number;
	paddockId?: number;
	/** The batch behind an id, needed to open the transfer of its males. */
	batchOf: (id: number) => Batch | undefined;
}

type OpenDialog = { kind: 'castrate' | 'separate'; batchId: number } | null;

const actionSx = { alignSelf: 'flex-start', p: 0, minWidth: 0, fontWeight: 600, textTransform: 'none' } as const;

/**
 * The males that are not castrated and live with females they could get pregnant: by reason, with
 * the two ways out (castrate, separate). It blocks nothing: leaving them is also the rancher's
 * call. Nothing is shown when there is none.
 */
export default function MalesAtRiskNotice({ batchId, paddockId, batchOf }: MalesAtRiskNoticeProps) {
	const can = useCan();
	const { data: males = [] } = useMalesAtRisk({ batchId, paddockId });
	const [dialog, setDialog] = useState<OpenDialog>(null);
	const close = () => setDialog(null);

	const batches = [...new Map(males.map((m) => [m.batch_id, m.batch_name])).entries()];
	const idsIn = (id: number) => males.filter((m) => m.batch_id === id).map((m) => m.caravan_id);
	const openBatch = dialog ? batchOf(dialog.batchId) : undefined;

	return (
		<>
			{males.length > 0 && (
				<Box sx={{ px: 3, pt: 2 }}>
					<Stack
						spacing={0.5}
						sx={{ borderLeft: 3, borderColor: 'warning.main', pl: 1.5 }}
					>
						<Typography sx={{ fontSize: '0.8rem', fontWeight: 600, color: 'warning.dark' }}>
							{malesAtRiskTitle(males)}
						</Typography>
						<Typography sx={{ fontSize: '0.75rem', color: 'text.secondary' }}>
							{malesAtRiskCompany(males)}
						</Typography>
						{malesAtRiskLines(males).map((line) => (
							<Typography
								key={line}
								sx={{ fontSize: '0.75rem', color: 'text.primary' }}
							>
								{line}
							</Typography>
						))}
						{batches.map(([id, name]) => (
							<Stack
								key={id}
								direction="row"
								spacing={2}
								alignItems="center"
								flexWrap="wrap"
								useFlexGap
							>
								{batches.length > 1 && (
									<Typography sx={{ fontSize: '0.75rem', fontWeight: 600 }}>{name}</Typography>
								)}
								{can(Permission.HERD_ANIMALS_WRITE) && (
									<Button
										variant="text"
										size="small"
										onClick={() => setDialog({ kind: 'castrate', batchId: id })}
										startIcon={<FuseSvgIcon size={16}>heroicons-outline:scissors</FuseSvgIcon>}
										sx={actionSx}
									>
										Castrar
									</Button>
								)}
								{can(Permission.HERD_TRANSFERS_WRITE) && batchOf(id) && (
									<Button
										variant="text"
										size="small"
										onClick={() => setDialog({ kind: 'separate', batchId: id })}
										startIcon={
											<FuseSvgIcon size={16}>heroicons-outline:arrows-right-left</FuseSvgIcon>
										}
										sx={actionSx}
									>
										{`Pasar a otro lote (${idsIn(id).length})`}
									</Button>
								)}
							</Stack>
						))}
					</Stack>
				</Box>
			)}

			{dialog?.kind === 'castrate' && (
				<CastrationDialog
					open
					onClose={close}
					batch={{ id: dialog.batchId, name: batches.find(([id]) => id === dialog.batchId)?.[1] ?? '' }}
				/>
			)}
			{dialog?.kind === 'separate' && openBatch && (
				<BatchQuickTransferDialog
					open
					onClose={close}
					batch={openBatch}
					initialSelectedIds={idsIn(dialog.batchId)}
				/>
			)}
		</>
	);
}
