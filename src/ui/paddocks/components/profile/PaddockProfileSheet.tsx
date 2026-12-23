import { type ReactNode, useState } from 'react';
import { Box, Typography } from '@mui/material';
import { Permission } from '@/core/access/permissions';
import type { PaddockOccupancy } from '@/core/paddocks/domain/entities/PaddockOccupancy';
import { measuredArea, signedPct } from '@/core/paddocks/domain/rules/boundaryRules';
import { forageNames, sinceText } from '@/core/paddocks/domain/rules/paddockCoverRules';
import { environmentBreakdown } from '@/core/paddocks/domain/rules/paddockEnvironmentRules';
import { formatHa } from '@/core/paddocks/domain/rules/paddockRules';
import { useCan } from '@/features/access/useCan';
import LandProfile from '../map/view/LandProfile';
import MapPanelAction from '../map/view/MapPanelAction';
import { useAdoptMeasuredAction } from '../shared/useAdoptMeasuredAction';
import WaterTableDialog from '../water-table/WaterTableDialog';
import type { WaterloggingRequest } from '../waterlogging/WaterloggingDialogs';
import PaddockLocator from './PaddockLocator';
import PaddockWaterFact from './PaddockWaterFact';
import PaddockWaterTableFact from './PaddockWaterTableFact';
import TextAction from './TextAction';

interface PaddockProfileSheetProps {
	paddock: PaddockOccupancy;
	/** Each one null without permission. */
	onRegisterUse: (() => void) | null;
	onEditEnvironments: (() => void) | null;
	onRecordWater: ((request: WaterloggingRequest) => void) | null;
	onOpenMap: () => void;
}

/** The side sheet of the paddock: where it is and what its land is like. What changes by the day is beside it. */
export default function PaddockProfileSheet(props: PaddockProfileSheetProps) {
	const { paddock, onRegisterUse, onEditEnvironments, onRecordWater, onOpenMap } = props;
	const can = useCan();
	const { adopt, pending } = useAdoptMeasuredAction();
	const [recordingDepth, setRecordingDepth] = useState(false);
	const pasture = paddock.kind === 'PASTURE';
	const measured = measuredArea(paddock);
	const cover = paddock.currentCover;
	const plants = cover && forageNames(cover);
	const land = environmentBreakdown(paddock);
	const measuredWater = paddock.waterTable !== null || paddock.waterTableSalinity !== null;
	const canMeasure = can(Permission.HERD_BATCHES_WRITE);
	const missing = !pasture
		? []
		: [
				{ label: 'Uso del suelo', absent: !cover, onLoad: onRegisterUse },
				{ label: 'Ambiente', absent: land.length === 0, onLoad: onEditEnvironments },
				{ label: 'Napa', absent: !measuredWater, onLoad: canMeasure ? () => setRecordingDepth(true) : null }
			].filter((fact) => fact.absent);

	return (
		<Box
			component="aside"
			aria-label="Ficha del potrero"
			sx={{
				flex: '1 1 312px',
				minWidth: 0,
				px: 3,
				py: 2.5,
				bgcolor: 'background.default',
				'& > * + *': { borderTop: 1, borderColor: 'divider' }
			}}
		>
			<PaddockLocator
				paddock={paddock}
				onOpenMap={onOpenMap}
			/>
			<Fact label="Superficie">
				{paddock.areaHa ? `${formatHa(paddock.areaHa)} declaradas` : 'Sin declarar'}
				{measured && (
					<Detail alert={measured.mismatch}>
						{`${formatHa(String(measured.measuredHa))} medidas en el mapa`}
						{measured.gapPct !== null && ` (${signedPct(measured.gapPct)})`}
					</Detail>
				)}
				{measured?.adoptable && can(Permission.SETTINGS_LIVESTOCK_WRITE) && (
					<TextAction
						disabled={pending}
						onClick={() => adopt(paddock)}
					>
						{paddock.areaHa ? 'Usar las medidas' : 'Usar como superficie'}
					</TextAction>
				)}
			</Fact>
			{cover && (
				<Fact
					label="Uso del suelo"
					action={
						onRegisterUse && (
							<MapPanelAction
								label="Registrar uso"
								onClick={onRegisterUse}
							/>
						)
					}
				>
					{plants || cover.landUseLabel}
					{plants && (
						<Detail>
							{[cover.landUseLabel, cover.lifeCycleLabel?.toLowerCase()].filter(Boolean).join(', ')}
						</Detail>
					)}
					<Detail>{sinceText(cover).replace(/^./, (first) => first.toUpperCase())}</Detail>
				</Fact>
			)}
			{land.length > 0 && (
				<Fact
					label="Ambiente"
					action={
						onEditEnvironments && (
							<MapPanelAction
								label="Editar ambiente"
								onClick={onEditEnvironments}
							/>
						)
					}
				>
					<Box sx={{ mt: 1, fontWeight: 400 }}>
						<LandProfile parts={land} />
					</Box>
				</Fact>
			)}
			{/* Of a free paddock, the water is among its figures. */}
			{pasture && paddock.isOccupied && (paddock.waterlogging || paddock.waterloggingTendency) && (
				<Fact label="Anegamiento">
					<PaddockWaterFact
						paddock={paddock}
						onRequest={onRecordWater}
					/>
				</Fact>
			)}
			{paddock.isOccupied && measuredWater && (
				<Fact label="Napa">
					<PaddockWaterTableFact
						paddock={paddock}
						canWrite={canMeasure}
					/>
				</Fact>
			)}
			{paddock.code && <Fact label="Código">{paddock.code}</Fact>}
			{paddock.notes && (
				<Fact label="Notas">
					<Box
						component="span"
						sx={{ fontWeight: 400, whiteSpace: 'pre-line' }}
					>
						{paddock.notes}
					</Box>
				</Fact>
			)}
			{missing.length > 0 && (
				<Box sx={{ pt: 2 }}>
					<Typography sx={{ mb: 0.5, fontSize: '0.75rem', color: 'text.secondary' }}>Falta cargar</Typography>
					{missing.map(({ label, onLoad }) => (
						<Box
							key={label}
							sx={{
								display: 'flex',
								alignItems: 'center',
								justifyContent: 'space-between',
								minHeight: 44,
								borderTop: 1,
								borderColor: 'divider',
								fontSize: '0.875rem'
							}}
						>
							{label}
							{onLoad && (
								<MapPanelAction
									label={`Cargar ${label.toLowerCase()}`}
									text="Cargar"
									onClick={onLoad}
								/>
							)}
						</Box>
					))}
				</Box>
			)}
			{recordingDepth && (
				<WaterTableDialog
					paddock={paddock}
					reading={null}
					onClose={() => setRecordingDepth(false)}
				/>
			)}
		</Box>
	);
}

function Detail({ alert = false, children }: { alert?: boolean; children: ReactNode }) {
	return (
		<Box
			component="span"
			sx={{
				display: 'block',
				fontSize: '0.8125rem',
				fontWeight: 400,
				color: alert ? 'warning.dark' : 'text.secondary'
			}}
		>
			{children}
		</Box>
	);
}

function Fact({ label, action, children }: { label: string; action?: ReactNode; children: ReactNode }) {
	return (
		<Box sx={{ position: 'relative', py: 2 }}>
			<Typography sx={{ fontSize: '0.75rem', color: 'text.secondary' }}>{label}</Typography>
			<Box sx={{ mt: 0.25, fontSize: '0.875rem', fontWeight: 600 }}>{children}</Box>
			{action && <Box sx={{ position: 'absolute', top: 4, right: 0 }}>{action}</Box>}
		</Box>
	);
}
