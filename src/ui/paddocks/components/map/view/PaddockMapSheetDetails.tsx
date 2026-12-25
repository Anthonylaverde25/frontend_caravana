import { Box, Typography } from '@mui/material';
import type { Paddock } from '@/core/paddocks/domain/entities/Paddock';
import type { PaddockOccupancy } from '@/core/paddocks/domain/entities/PaddockOccupancy';
import { measuredArea } from '@/core/paddocks/domain/rules/boundaryRules';
import { daysLabel, formatHa } from '@/core/paddocks/domain/rules/paddockRules';
import { useAdoptMeasuredAction } from '../../shared/useAdoptMeasuredAction';
import DrawerAction from '@/components/detail-drawer/DrawerAction';
import DrawerFact from '@/components/detail-drawer/DrawerFact';
import PaddockMapEnvironment from './PaddockMapEnvironment';

interface PaddockMapSheetDetailsProps {
	paddock: Paddock;
	/** Null for an archived paddock: it has no state today. */
	occupancy: PaddockOccupancy | null;
	drawnBy: string | null;
	canEditArea: boolean;
}

/** "2,8 % menos que lo declarado"; the declared hectares are already under the name. */
function gapText(gapPct: number | null): string {
	if (gapPct === null) return 'Sin superficie declarada';

	const size = Math.abs(gapPct).toLocaleString('es-AR', { maximumFractionDigits: 1 });

	return size === '0' ? 'Igual a lo declarado' : `${size} % ${gapPct > 0 ? 'más' : 'menos'} que lo declarado`;
}

/** What the paddock is, whoever is inside: its kinds of land, its rest target and its measured surface. */
export default function PaddockMapSheetDetails({
	paddock,
	occupancy,
	drawnBy,
	canEditArea
}: PaddockMapSheetDetailsProps) {
	const { adopt, pending } = useAdoptMeasuredAction();
	const measured = measuredArea(paddock);
	const target = paddock.effectiveRestTargetDays;
	const hasEnvironment = occupancy?.kind === 'PASTURE';

	if (!hasEnvironment && target === null && !measured) {
		return (
			<Typography sx={{ px: 3, py: 2, fontSize: 'data', color: 'text.secondary' }}>
				Todavía no tiene detalles cargados.
			</Typography>
		);
	}

	return (
		<Box sx={{ px: 3, py: 1.5 }}>
			{hasEnvironment && <PaddockMapEnvironment paddock={occupancy} />}
			{target !== null && (
				<DrawerFact
					icon="heroicons-outline:clock"
					label="Descanso objetivo"
					value={daysLabel(target)}
					detail={paddock.restTargetDays === null ? 'Por defecto' : undefined}
				/>
			)}
			{measured && (
				<DrawerFact
					icon="lucide:ruler"
					label="Medido en el mapa"
					value={formatHa(paddock.measuredAreaHa) ?? '—'}
					detail={gapText(measured.gapPct)}
					action={
						canEditArea &&
						measured.adoptable && (
							<DrawerAction
								label="Usar las medidas como superficie"
								text="Usar"
								disabled={pending}
								onClick={() => adopt(paddock)}
							/>
						)
					}
				/>
			)}
			{drawnBy && (
				<Typography sx={{ mt: 1.5, fontSize: 'support', color: 'text.secondary' }}>
					Contorno dibujado por {drawnBy}
				</Typography>
			)}
		</Box>
	);
}
