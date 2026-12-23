import type { ReactNode } from 'react';
import { Box, Button, Typography } from '@mui/material';
import { Permission } from '@/core/access/permissions';
import type { PaddockOccupancy } from '@/core/paddocks/domain/entities/PaddockOccupancy';
import { measuredArea, signedPct } from '@/core/paddocks/domain/rules/boundaryRules';
import { coverLabel, sinceText } from '@/core/paddocks/domain/rules/paddockCoverRules';
import { environmentLines } from '@/core/paddocks/domain/rules/paddockEnvironmentRules';
import { formatDate, formatHa, PADDOCK_KIND_LABEL } from '@/core/paddocks/domain/rules/paddockRules';
import { useCan } from '@/features/access/useCan';
import { EMPTY_VALUE } from '@/ui/herd/utils/herdFormat';
import { useAdoptMeasuredAction } from '../shared/useAdoptMeasuredAction';
import type { WaterloggingRequest } from '../waterlogging/WaterloggingDialogs';
import PaddockComposition from './PaddockComposition';
import PaddockWaterFact from './PaddockWaterFact';

interface PaddockProfileSheetProps {
	paddock: PaddockOccupancy;
	onWeigh: (() => void) | null;
	onRegisterUse: (() => void) | null;
	onEditEnvironments: (() => void) | null;
	onRecordWater: ((request: WaterloggingRequest) => void) | null;
}

const linkSx = { p: 0, minWidth: 0, fontSize: '0.8125rem', fontWeight: 500, textTransform: 'none' } as const;

/** The side sheet of the paddock: what it is and who is in it. A column of the page, not a card. */
export default function PaddockProfileSheet(props: PaddockProfileSheetProps) {
	const { paddock, onWeigh, onRegisterUse, onEditEnvironments, onRecordWater } = props;
	const canEdit = useCan()(Permission.SETTINGS_LIVESTOCK_WRITE);
	const { adopt, pending } = useAdoptMeasuredAction();
	const measured = measuredArea(paddock);
	const cover = paddock.currentCover;
	const environments = environmentLines(paddock);
	const since = paddock.isOccupied ? paddock.occupiedSince : paddock.lastLeftOn;

	return (
		<Box
			component="aside"
			aria-label="Ficha del potrero"
			sx={{
				flex: '1 1 340px',
				minWidth: 0,
				pb: 3,
				bgcolor: 'background.default',
				borderRight: { md: 1 },
				borderBottom: { xs: 1, md: 0 },
				borderColor: { xs: 'divider', md: 'divider' }
			}}
		>
			<Box
				component="dl"
				sx={{ m: 0, p: 3, display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: '14px 16px' }}
			>
				<Fact label="Tipo">{PADDOCK_KIND_LABEL[paddock.kind]}</Fact>
				<Fact label="Estado">{paddock.isOccupied ? 'Ocupado' : 'Libre'}</Fact>
				<Fact label="Superficie">{formatHa(paddock.areaHa) ?? 'Sin declarar'}</Fact>
				<Fact label={paddock.isOccupied ? 'Ocupado desde' : 'Descansa desde'}>
					{since ? formatDate(since) : EMPTY_VALUE}
				</Fact>
				{paddock.kind === 'PASTURE' && (
					<Fact
						label="Uso"
						wide
					>
						{cover ? coverLabel(cover) : 'Sin uso cargado'}
						{cover && (
							<Box
								component="span"
								sx={{ fontWeight: 400, color: 'text.secondary' }}
							>
								{` · ${sinceText(cover)}`}
							</Box>
						)}
						{onRegisterUse && (
							<Button
								variant="text"
								size="small"
								onClick={onRegisterUse}
								sx={{ ...linkSx, display: 'block', mt: 0.5 }}
							>
								Registrar uso
							</Button>
						)}
					</Fact>
				)}
				{paddock.kind === 'PASTURE' && (
					<Fact
						label="Ambiente"
						wide
					>
						{environments.length === 0 && 'Sin ambiente cargado'}
						{environments.map((line) => (
							<Box
								key={line}
								component="span"
								sx={{ display: 'block' }}
							>
								{line}
							</Box>
						))}
						{onEditEnvironments && (
							<Button
								variant="text"
								size="small"
								onClick={onEditEnvironments}
								sx={{ ...linkSx, display: 'block', mt: 0.5 }}
							>
								{environments.length === 0 ? 'Cargar ambiente' : 'Editar ambiente'}
							</Button>
						)}
					</Fact>
				)}
				{paddock.kind === 'PASTURE' && (
					<Fact
						label="Anegamiento"
						wide
					>
						<PaddockWaterFact
							paddock={paddock}
							onRequest={onRecordWater}
						/>
					</Fact>
				)}
				{paddock.code && <Fact label="Código">{paddock.code}</Fact>}
				{measured && (
					<Fact
						label="Medida en el mapa"
						wide
					>
						{formatHa(String(measured.measuredHa))}
						{measured.gapPct !== null && (
							<Box
								component="span"
								sx={{ fontWeight: 400, color: measured.mismatch ? 'warning.dark' : 'text.secondary' }}
							>
								{` (${signedPct(measured.gapPct)})`}
							</Box>
						)}
						{canEdit && measured.adoptable && (
							<Button
								variant="text"
								size="small"
								disabled={pending}
								onClick={() => adopt(paddock)}
								sx={{ ...linkSx, display: 'block', mt: 0.5 }}
							>
								{paddock.areaHa ? 'Usar las medidas' : 'Usar como superficie'}
							</Button>
						)}
					</Fact>
				)}
				{paddock.notes && (
					<Fact
						label="Notas"
						wide
					>
						<Box
							component="span"
							sx={{ fontWeight: 400, whiteSpace: 'pre-line' }}
						>
							{paddock.notes}
						</Box>
					</Fact>
				)}
			</Box>

			{paddock.isOccupied && (
				<PaddockComposition
					paddock={paddock}
					onWeigh={onWeigh}
				/>
			)}
		</Box>
	);
}

function Fact({ label, wide = false, children }: { label: string; wide?: boolean; children: ReactNode }) {
	return (
		<Box sx={{ minWidth: 0, gridColumn: wide ? '1 / -1' : undefined }}>
			<Typography
				component="dt"
				sx={{ fontSize: '0.75rem', color: 'text.secondary' }}
			>
				{label}
			</Typography>
			<Typography
				component="dd"
				sx={{ m: 0, mt: 0.25, fontSize: '0.8125rem', fontWeight: 500 }}
			>
				{children}
			</Typography>
		</Box>
	);
}
