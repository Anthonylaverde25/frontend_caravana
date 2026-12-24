import { Alert, Checkbox, FormControlLabel, Paper, Stack, Tooltip, Typography } from '@mui/material';
import type { BatchWeighingEntry } from '@/core/weighing/domain/entities/Weighing';
import type { CageGroupsSummary } from '@/core/weighing/domain/services/cageGroups';
import { sectionTitleSx } from '@/ui/weaning-orders/components/form/formStyles';
import { BatchWeighingSummary } from '../batch-weighing/BatchWeighingSummary';
import { CageGroupsSheet } from '../batch-weighing/CageGroupsSheet';
import { CategoryAveragesSheet } from '../batch-weighing/CategoryAveragesSheet';
import {
	BatchWeighingFormErrors,
	BatchWeighingFormState,
	loadsByCategory
} from '../batch-weighing/batchWeighingFormModel';
import { SexTogetherOptions } from '../batch-weighing/SexTogetherOptions';
import type { SexSplitCategory } from '../batch-weighing/weighingSexRows';
import { WeighedTogetherOptions } from './WeighedTogetherOptions';
import type { PaddockSheetRow, SharedCategory } from './paddockWeighingFormModel';

interface PaddockWeighingEntryPanelProps {
	entry: BatchWeighingEntry;
	form: BatchWeighingFormState;
	rows: PaddockSheetRow[];
	errors: BatchWeighingFormErrors;
	summary: CageGroupsSummary;
	loading: boolean;
	loadFailed: boolean;
	serverError: string | null;
	shared: SharedCategory[];
	together: Set<string>;
	onToggleTogether: (categoryKey: string, together: boolean) => void;
	sexSplit: SexSplitCategory[];
	sexesTogether: Set<string>;
	onToggleSexes: (categoryId: string, together: boolean) => void;
	onToggleTare: (withTare: boolean) => void;
	onChange: (patch: Partial<BatchWeighingFormState>) => void;
	onAverageTyped: () => void;
}

/**
 * "3.": what the scale said, one row per category of each batch, or the cages, each one declaring
 * its batch and category. The same sheets as «Pesar lote».
 */
export function PaddockWeighingEntryPanel({
	entry,
	form,
	rows,
	errors,
	summary,
	loading,
	loadFailed,
	serverError,
	shared,
	together,
	onToggleTogether,
	sexSplit,
	sexesTogether,
	onToggleSexes,
	onToggleTare,
	onChange,
	onAverageTyped
}: PaddockWeighingEntryPanelProps) {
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
					{entry === 'BY_CATEGORY' ? '3. Promedio por lote y categoría' : '3. Jaulas'}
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
			<WeighedTogetherOptions
				shared={shared}
				together={together}
				onToggle={onToggleTogether}
			/>

			<Stack spacing={1.5}>
				{entry === 'BY_CATEGORY' ? (
					<CategoryAveragesSheet
						categories={rows}
						loading={loading}
						averages={form.averages}
						rowErrors={errors.averageRows}
						type={form.type}
						date={form.date}
						rowLabel="Lote · categoría"
						emptyLabel="El potrero no tiene animales para pesar."
						onChange={(key, value) => {
							onChange({ averages: { ...form.averages, [key]: value } });
							onAverageTyped();
						}}
					/>
				) : (
					<>
						<CageGroupsSheet
							groups={form.groups}
							categories={rows}
							rowErrors={errors.rows}
							withTare={form.withTare}
							summary={summary}
							rowLabel="Lote · categoría"
							onChange={(groups) => onChange({ groups })}
						/>
						<BatchWeighingSummary loads={loadsByCategory(form, rows)} />
					</>
				)}
				{loadFailed && (
					<Alert
						severity="error"
						sx={{ fontSize: 'support', py: 0.5 }}
					>
						No se pudo cargar la composición del potrero.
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
