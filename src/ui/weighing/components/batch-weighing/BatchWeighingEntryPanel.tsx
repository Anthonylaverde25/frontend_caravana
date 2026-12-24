import { Alert, Checkbox, FormControlLabel, Paper, Stack, Tooltip, Typography } from '@mui/material';
import type { BatchWeighingEntry } from '@/core/weighing/domain/entities/Weighing';
import type { CageGroupsSummary } from '@/core/weighing/domain/services/cageGroups';
import { sectionTitleSx } from '@/ui/weaning-orders/components/form/formStyles';
import { BatchWeighingSummary } from './BatchWeighingSummary';
import { CageGroupsSheet } from './CageGroupsSheet';
import { CategoryAveragesSheet } from './CategoryAveragesSheet';
import { SexTogetherOptions } from './SexTogetherOptions';
import {
	BatchWeighingFormErrors,
	BatchWeighingFormState,
	loadsByCategory,
	WeighingSheetCategory
} from './batchWeighingFormModel';
import type { SexSplitCategory } from './weighingSexRows';

interface BatchWeighingEntryPanelProps {
	entry: BatchWeighingEntry;
	form: BatchWeighingFormState;
	categories: WeighingSheetCategory[];
	errors: BatchWeighingFormErrors;
	summary: CageGroupsSummary;
	loading: boolean;
	loadFailed: boolean;
	serverError: string | null;
	sexSplit: SexSplitCategory[];
	sexesTogether: Set<string>;
	onToggleSexes: (categoryId: string, together: boolean) => void;
	onToggleTare: (withTare: boolean) => void;
	onChange: (patch: Partial<BatchWeighingFormState>) => void;
	onAverageTyped: () => void;
}

/**
 * "3.": what the scale said about the batch, one row per category (and per sex of a category of
 * both), or its cages.
 */
export function BatchWeighingEntryPanel({
	entry,
	form,
	categories,
	errors,
	summary,
	loading,
	loadFailed,
	serverError,
	sexSplit,
	sexesTogether,
	onToggleSexes,
	onToggleTare,
	onChange,
	onAverageTyped
}: BatchWeighingEntryPanelProps) {
	return (
		<Paper
			variant="outlined"
			sx={{ p: 2, borderRadius: '8px', minWidth: 0 }}
		>
			<Stack
				direction="row"
				alignItems="center"
				justifyContent="space-between"
				sx={{ mb: 1.5, minHeight: 28 }}
			>
				<Typography sx={sectionTitleSx}>
					{entry === 'BY_CATEGORY' ? '3. Promedio por categoría' : '3. Jaulas'}
				</Typography>
				{entry === 'LOADS' && (
					<Tooltip title="Para un camión pesado cargado y vacío, o una balanza que no se puso en cero">
						<FormControlLabel
							control={
								<Checkbox
									size="small"
									checked={form.withTare}
									onChange={(e) => onToggleTare(e.target.checked)}
								/>
							}
							label={<Typography variant="caption">Descontar tara</Typography>}
							sx={{ mr: 0 }}
						/>
					</Tooltip>
				)}
			</Stack>

			<SexTogetherOptions
				categories={sexSplit}
				together={sexesTogether}
				onToggle={onToggleSexes}
			/>
			<Stack spacing={1.5}>
				{entry === 'BY_CATEGORY' ? (
					<CategoryAveragesSheet
						categories={categories}
						loading={loading}
						averages={form.averages}
						rowErrors={errors.averageRows}
						type={form.type}
						date={form.date}
						onChange={(key, value) => {
							onChange({ averages: { ...form.averages, [key]: value } });
							onAverageTyped();
						}}
					/>
				) : (
					<>
						<CageGroupsSheet
							groups={form.groups}
							categories={categories}
							rowErrors={errors.rows}
							withTare={form.withTare}
							summary={summary}
							onChange={(groups) => onChange({ groups })}
						/>
						<BatchWeighingSummary loads={loadsByCategory(form, categories)} />
					</>
				)}
				{loadFailed && (
					<Alert
						severity="error"
						sx={{ fontSize: 'support', py: 0.5 }}
					>
						No se pudo cargar la composición del lote.
					</Alert>
				)}
				{errors.averages && (
					<Alert
						severity="error"
						sx={{ fontSize: 'support', py: 0.5 }}
					>
						{errors.averages}
					</Alert>
				)}
				{serverError && (
					<Alert
						severity="error"
						sx={{ fontSize: 'support', py: 0.5 }}
					>
						{serverError}
					</Alert>
				)}
			</Stack>
		</Paper>
	);
}
