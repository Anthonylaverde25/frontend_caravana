import { type ReactNode, useState } from 'react';
import { Box, Typography } from '@mui/material';
import { Permission } from '@/core/access/permissions';
import type { PaddockOccupancy } from '@/core/paddocks/domain/entities/PaddockOccupancy';
import { measuredArea, signedPct } from '@/core/paddocks/domain/rules/boundaryRules';
import { coverTitle } from '@/core/paddocks/domain/rules/paddockCoverRules';
import { environmentBreakdown, highAndLowText } from '@/core/paddocks/domain/rules/paddockEnvironmentRules';
import { daysLabel, formatHa } from '@/core/paddocks/domain/rules/paddockRules';
import { waterTableChange, waterTableLabel } from '@/core/paddocks/domain/rules/paddockWaterTableRules';
import { useCan } from '@/features/access/useCan';
import { useAdoptMeasuredAction } from '../shared/useAdoptMeasuredAction';
import RecordMeasureDialog, { type WaterTableMeasure } from '../water-table/RecordMeasureDialog';
import PaddockLocator from './PaddockLocator';
import ProfileSection from './ProfileSection';
import TextAction from './TextAction';

interface PaddockProfileSheetProps {
	paddock: PaddockOccupancy;
	/** Each one null without permission. */
	onRegisterUse: (() => void) | null;
	onEditEnvironments: (() => void) | null;
	onOpenMap: () => void;
}

/** "30 ha, hace 12 días". */
function waterText({ waterlogging: water }: PaddockOccupancy): string | null {
	if (!water) return null;

	const total = water.extent === 'TOTAL';
	const area = total ? 'Todo el potrero' : (formatHa(water.areaHa) ?? 'Una parte');

	return `${area}, ${water.days === 0 ? 'desde hoy' : `hace ${daysLabel(water.days)}`}`;
}

/** «El terreno»: where the paddock is and what its land is like; its records are in «Suelo y agua». */
export default function PaddockProfileSheet(props: PaddockProfileSheetProps) {
	const { paddock, onRegisterUse, onEditEnvironments, onOpenMap } = props;
	const can = useCan();
	const { adopt, pending } = useAdoptMeasuredAction();
	const [measuring, setMeasuring] = useState<WaterTableMeasure | null>(null);
	const measured = measuredArea(paddock);
	const { currentCover: cover, waterTable: depth, isOccupied } = paddock;
	// The same figure twice says nothing.
	const same = measured?.gapPct != null && Math.abs(measured.gapPct) < 0.1;
	const land = environmentBreakdown(paddock);
	// Of a free paddock, the water and its table are among its cards.
	const water = isOccupied ? waterText(paddock) : null;
	const canMeasure = can(Permission.HERD_BATCHES_WRITE);
	const missing =
		paddock.kind !== 'PASTURE'
			? []
			: [
					{ label: 'Uso del suelo', absent: !cover, onLoad: onRegisterUse },
					{ label: 'Ambiente', absent: land.length === 0, onLoad: onEditEnvironments },
					{ label: 'Napa', absent: !depth, onLoad: canMeasure ? () => setMeasuring('depth') : null },
					{
						label: 'Salinidad de la napa',
						absent: !paddock.waterTableSalinity,
						onLoad: canMeasure ? () => setMeasuring('salinity') : null
					}
				].filter((fact) => fact.absent);

	return (
		<ProfileSection
			title="El terreno"
			actions={<TextAction onClick={onOpenMap}>Ver en el mapa</TextAction>}
		>
			<PaddockLocator paddock={paddock} />
			<Fact label="Superficie">
				{paddock.areaHa ? formatHa(paddock.areaHa) : 'Sin declarar'}
				{measured && !same && (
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
			{cover && <Fact label="Uso">{coverTitle(cover)}</Fact>}
			{land.length > 0 && <Fact label="Ambiente">{highAndLowText(land)}</Fact>}
			{water && <Fact label="Con agua">{water}</Fact>}
			{isOccupied && depth && (
				<Fact label="Napa">
					{[waterTableLabel(depth), waterTableChange(depth)?.toLocaleLowerCase('es')]
						.filter(Boolean)
						.join(', ')}
				</Fact>
			)}
			{paddock.code && <Fact label="Código">{paddock.code}</Fact>}
			{paddock.notes && (
				<Fact label="Notas">
					<Box
						component="span"
						sx={{ whiteSpace: 'pre-line' }}
					>
						{paddock.notes}
					</Box>
				</Fact>
			)}
			{missing.map(({ label, onLoad }) => (
				<Fact
					key={label}
					label={label}
				>
					{onLoad ? <TextAction onClick={onLoad}>Cargar</TextAction> : <Detail>Sin cargar</Detail>}
				</Fact>
			))}
			<RecordMeasureDialog
				paddock={paddock}
				measure={measuring}
				onClose={() => setMeasuring(null)}
			/>
		</ProfileSection>
	);
}

function Detail({ alert = false, children }: { alert?: boolean; children: ReactNode }) {
	return (
		<Box
			component="span"
			sx={{ display: 'block', fontSize: '0.8125rem', color: alert ? 'warning.dark' : 'text.secondary' }}
		>
			{children}
		</Box>
	);
}

function Fact({ label, children }: { label: string; children: ReactNode }) {
	return (
		<Box
			sx={{
				display: 'flex',
				justifyContent: 'space-between',
				gap: 2,
				py: 1.25,
				borderTop: 1,
				borderColor: 'divider',
				fontSize: '0.875rem'
			}}
		>
			<Typography sx={{ flexShrink: 0, fontSize: 'inherit', color: 'text.secondary' }}>{label}</Typography>
			<Box sx={{ minWidth: 0, textAlign: 'right' }}>{children}</Box>
		</Box>
	);
}
