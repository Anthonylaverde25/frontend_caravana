import { Box, Button, Dialog, Divider, IconButton, Stack, Typography } from '@mui/material';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import type { AiClientWrite } from '@/features/ai-activity/types';
import { detailRows, formatDateTime, SUBJECT_TYPE_LABELS } from './aiActivityFormat';

interface AiActivityDetailDialogProps {
	row: AiClientWrite | null;
	/** The other records of the same request shown on this page. */
	siblings: AiClientWrite[];
	onClose: () => void;
	onOpenSubject: (row: AiClientWrite) => void;
}

function Fact({ label, value }: { label: string; value: string }) {
	return (
		<Stack
			direction="row"
			spacing={2}
			sx={{ py: 0.75 }}
		>
			<Typography sx={{ width: 190, flexShrink: 0, fontSize: '0.8rem', color: 'text.secondary' }}>
				{label}
			</Typography>
			<Typography sx={{ fontSize: '0.85rem', fontWeight: 500, wordBreak: 'break-word' }}>{value}</Typography>
		</Stack>
	);
}

/** Everything kept about one AI write: who, through which channel, when, and what was recorded. Read-only. */
export default function AiActivityDetailDialog({ row, siblings, onClose, onOpenSubject }: AiActivityDetailDialogProps) {
	const when = row ? formatDateTime(row.created_at) : null;

	return (
		<Dialog
			open={row !== null}
			onClose={onClose}
			fullWidth
			maxWidth="sm"
			PaperProps={{ sx: { borderRadius: '8px', boxShadow: 1, bgcolor: 'background.paper' } }}
		>
			{row && when && (
				<>
					<Box
						sx={{
							p: 2,
							px: 3,
							display: 'flex',
							alignItems: 'center',
							justifyContent: 'space-between',
							borderBottom: 1,
							borderColor: 'divider'
						}}
					>
						<Typography
							variant="h6"
							sx={{ fontSize: '1.1rem', fontWeight: 600, color: 'text.primary' }}
						>
							{row.action.label} · {row.subject.label}
						</Typography>
						<IconButton
							onClick={onClose}
							aria-label="Cerrar"
						>
							<FuseSvgIcon
								size={20}
								sx={{ color: 'primary.main' }}
							>
								heroicons-outline:x-mark
							</FuseSvgIcon>
						</IconButton>
					</Box>
					<Box sx={{ p: 3, pt: 2 }}>
						<Fact
							label="Canal"
							value={row.channel.label}
						/>
						{row.connection && (
							<Fact
								label="Conexión"
								value={row.connection.name ?? `#${row.connection.id}`}
							/>
						)}
						<Fact
							label="Pedido por"
							value={row.user?.name ?? 'Usuario eliminado'}
						/>
						<Fact
							label="Fecha y hora"
							value={`${when.day} ${when.time} h`}
						/>
						<Fact
							label={SUBJECT_TYPE_LABELS[row.subject.type]}
							value={row.subject.label}
						/>
						<Fact
							label="Qué se registró"
							value={row.summary}
						/>
						{detailRows(row.details).length > 0 && <Divider sx={{ my: 1.5 }} />}
						{detailRows(row.details).map((d) => (
							<Fact
								key={d.label}
								label={d.label}
								value={d.value}
							/>
						))}
						{siblings.length > 0 && (
							<>
								<Divider sx={{ my: 1.5 }} />
								<Typography sx={{ fontSize: '0.8rem', color: 'text.secondary', mb: 0.5 }}>
									En el mismo pedido también se registró:
								</Typography>
								{siblings.map((s) => (
									<Typography
										key={s.id}
										sx={{ fontSize: '0.85rem', py: 0.25 }}
									>
										<strong>{s.subject.label}</strong> · {s.summary}
									</Typography>
								))}
							</>
						)}
					</Box>
					<Box
						sx={{
							p: 2,
							px: 3,
							bgcolor: 'background.default',
							borderTop: 1,
							borderColor: 'divider',
							display: 'flex',
							justifyContent: 'space-between',
							alignItems: 'center'
						}}
					>
						<Button
							variant="text"
							onClick={onClose}
							sx={{ fontWeight: 600, color: 'primary.main', textTransform: 'none' }}
						>
							Cerrar
						</Button>
						<Button
							variant="contained"
							onClick={() => onOpenSubject(row)}
							sx={{
								bgcolor: 'primary.main',
								color: 'primary.contrastText',
								px: 3.5,
								fontWeight: 700,
								borderRadius: '6px',
								textTransform: 'none',
								boxShadow: 'none',
								'&:hover': { bgcolor: 'primary.dark' }
							}}
						>
							Ver {SUBJECT_TYPE_LABELS[row.subject.type].toLowerCase()}
						</Button>
					</Box>
				</>
			)}
		</Dialog>
	);
}
