import React from 'react';
import { Box, CircularProgress, Paper, Stack, Typography } from '@mui/material';
import type { BirthHistoryRecord } from '@/features/gestation/hooks/useBirthHistory';
import type { WeighingIncidentDeclaration } from '@/features/milestone-weighings/types';
import type { WeaningFormMode } from '../../hooks/useWeaningOrderForm';
import { sectionTitleSx } from '../form/formStyles';
import WeaningCalvesByBatchSelector from './WeaningCalvesByBatchSelector';
import WeaningDestinationAssignBar from './WeaningDestinationAssignBar';
import WeaningCategoryAssignBar from './WeaningCategoryAssignBar';
import WeighLaterBar from '@/ui/milestone-weighings/components/WeighLaterBar';
import type { DestinationChoice, useCalfDestinations } from './useCalfDestinations';
import type { useCalfMeasures } from './useCalfMeasures';
import type { useCalfCategories } from './useCalfCategories';
import type { useCalfRowProblems } from './useCalfRowProblems';

interface WeaningCalvesPanelProps {
	mode: WeaningFormMode;
	isLoading: boolean;
	births: BirthHistoryRecord[];
	calfIds: number[];
	onCalfIdsChange: (ids: number[]) => void;
	focusIds?: number[];
	heldBy: string | null;
	perCalf: boolean;
	choices: DestinationChoice[];
	emptyLabel: string;
	pickedCalves: BirthHistoryRecord[];
	calfDestinations: ReturnType<typeof useCalfDestinations>;
	calfMeasures: ReturnType<typeof useCalfMeasures>;
	calfCategories: ReturnType<typeof useCalfCategories>;
	rowProblems: ReturnType<typeof useCalfRowProblems>;
	/** Why a destination cannot take a calf, shown on its option of the row. */
	refusalOf: (calf: BirthHistoryRecord, ref: string) => string | null;
	/** One destination to many calves: those it does not take are left out, and the form says so. */
	onAssignCalves: (calfIds: number[], ref: string | null) => void;
	weighingIncident: WeighingIncidentDeclaration | null;
	onWeighingIncidentChange: (incident: WeighingIncidentDeclaration | null) => void;
}

/**
 * "4. Crías al pie" right-hand panel of the weaning start dialog: batch selector grid and bulk
 * destination, category, and weigh-later toolbars.
 */
export const WeaningCalvesPanel: React.FC<WeaningCalvesPanelProps> = ({
	mode,
	isLoading,
	births,
	calfIds,
	onCalfIdsChange,
	focusIds,
	heldBy,
	perCalf,
	choices,
	emptyLabel,
	pickedCalves,
	calfDestinations,
	calfMeasures,
	calfCategories,
	rowProblems,
	refusalOf,
	onAssignCalves,
	weighingIncident,
	onWeighingIncidentChange
}) => (
	<Paper
		variant="outlined"
		sx={{ p: 2, borderRadius: '8px', position: { lg: 'sticky' }, top: 0 }}
	>
		<Typography sx={{ ...sectionTitleSx, mb: 1.5 }}>4. Crías al pie</Typography>
		{isLoading ? (
			<Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
				<CircularProgress size={28} />
			</Box>
		) : (
			<WeaningCalvesByBatchSelector
				births={births}
				selected={calfIds}
				onChange={onCalfIdsChange}
				focusIds={focusIds}
				heldBy={heldBy}
				maxHeight={{ xs: 440, lg: 'calc(var(--page-height, 100vh) - 230px)' }}
				destination={
					perCalf
						? {
								choices,
								emptyLabel,
								refOf: calfDestinations.refOf,
								refusalOf,
								onChange: (id, ref) => calfDestinations.assign([id], ref)
							}
						: undefined
				}
				measures={
					mode === 'register'
						? { valueOf: calfMeasures.valueOf, onChange: calfMeasures.set }
						: undefined
				}
				categories={mode === 'register' ? calfCategories : undefined}
				problems={rowProblems}
				toolbar={
					(perCalf || mode === 'register') && (
						<Stack spacing={1}>
							{perCalf && (
								<WeaningDestinationAssignBar
									calves={pickedCalves}
									choices={choices}
									emptyLabel={emptyLabel}
									required={mode === 'register'}
									refOf={calfDestinations.refOf}
									onAssign={onAssignCalves}
								/>
							)}
							{mode === 'register' && (
								<WeaningCategoryAssignBar
									calves={pickedCalves}
									categories={calfCategories}
								/>
							)}
							{mode === 'register' && (
								<WeighLaterBar
									milestone="WEANING"
									incident={weighingIncident}
									onIncidentChange={onWeighingIncidentChange}
									missing={calfMeasures.missingIds(calfIds).length}
									weighLater={calfMeasures.notWeighedIds(calfIds).length}
									onMarkMissing={() =>
										calfMeasures.markNotWeighed(calfMeasures.missingIds(calfIds))
									}
								/>
							)}
						</Stack>
					)
				}
			/>
		)}
	</Paper>
);

export default WeaningCalvesPanel;
