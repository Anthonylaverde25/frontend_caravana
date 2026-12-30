import type { BatchReproductiveState } from '@/core/batches/domain/entities/BatchOverview';
import Lser01SheetButton from '@/ui/batches/components/details/Lser01SheetButton';
import HerdBatchSection, { HerdBatchSectionAction } from './HerdBatchSection';
import { HerdBatchFigure, HerdBatchFigureRow } from './HerdBatchFigures';
import { formatPercent } from '../../../utils/herdFormat';

interface HerdBatchReproductionPanelProps {
	reproductive: BatchReproductiveState;
	/** The running service, when there is one: the action opens it instead of starting another. */
	activeServiceCode: string | null;
	onOpenService: () => void;
	onStartService: (() => void) | null;
	/** LSER-01 start sheet: printed from the batch's planned order, or asks to plan one. */
	lser01SheetBatchId: number | null;
}

/** The females of a batch that breeds or was in a service: pregnant, empty, without diagnosis, and overdue births. */
export function HerdBatchReproductionPanel({
	reproductive,
	activeServiceCode,
	onOpenService,
	onStartService,
	lser01SheetBatchId
}: HerdBatchReproductionPanelProps) {
	return (
		<HerdBatchSection
			title="Reproducción"
			actions={
				<>
					{lser01SheetBatchId !== null && (
						<Lser01SheetButton
							batchId={lser01SheetBatchId}
							renderTrigger={(open, label) => (
								<HerdBatchSectionAction
									label={label}
									onClick={open}
									icon={null}
								/>
							)}
						/>
					)}
					{activeServiceCode ? (
						<HerdBatchSectionAction
							label={`Servicio ${activeServiceCode}`}
							onClick={onOpenService}
							icon={null}
						/>
					) : (
						onStartService && (
							<HerdBatchSectionAction
								label="Iniciar servicio"
								onClick={onStartService}
							/>
						)
					)}
				</>
			}
		>
			<HerdBatchFigureRow>
				<HerdBatchFigure
					label="Preñadas"
					value={reproductive.pregnant}
					hint={`${formatPercent(reproductive.pregnant, reproductive.females)} de ${reproductive.females} ${reproductive.females === 1 ? 'vientre' : 'vientres'}`}
					tone={reproductive.pregnant > 0 ? 'success' : 'default'}
				/>
				<HerdBatchFigure
					label="Vacías"
					value={reproductive.empty}
					hint="Por su último tacto"
				/>
				<HerdBatchFigure
					label="Sin diagnóstico"
					value={reproductive.undiagnosed}
					hint="Sin tacto, o servidas de nuevo"
				/>
				<HerdBatchFigure
					label="Partos vencidos"
					value={reproductive.overdue}
					hint="Riesgo para la hembra"
					tone={reproductive.overdue > 0 ? 'error' : 'default'}
				/>
			</HerdBatchFigureRow>
		</HerdBatchSection>
	);
}

export default HerdBatchReproductionPanel;
