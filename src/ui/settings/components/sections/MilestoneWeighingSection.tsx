import { useMemo, useState } from 'react';
import { Alert, Box, CircularProgress, TableBody, TableCell, TableHead, TableRow, Typography } from '@mui/material';
import SheetGrid from '@/components/sheet-grid/SheetGrid';
import { useGridCellStyles } from '@/components/sheet-grid/useGridCellStyles';
import { Permission } from '@/core/access/permissions';
import { useCan } from '@/features/access/useCan';
import {
	useMilestoneWeighingWindows,
	useSaveMilestoneWeighingWindows
} from '@/features/milestone-weighings/hooks/useMilestoneWeighings';
import type { MilestoneWeighingWindow, WeighingMilestone } from '@/features/milestone-weighings/types';
import SettingsSection from '../SettingsSection';
import SettingsDraftBar from '../SettingsDraftBar';
import MilestoneWindowRow from './milestone-weighing/MilestoneWindowRow';
import { WINDOW_FIELDS, type WindowField } from './milestone-weighing/milestoneWindowFields';

type Draft = Record<WeighingMilestone, Record<WindowField, string>>;

const toDraft = (windows: MilestoneWeighingWindow[]): Draft =>
	Object.fromEntries(
		windows.map((w) => [w.milestone, Object.fromEntries(WINDOW_FIELDS.map((f) => [f.key, String(w[f.key])]))])
	) as Draft;

/** Days must grow stage by stage and stay within a year: said in plain words, the server checks again. */
const problemOf = (values: Record<WindowField, string>): string | null => {
	const days = WINDOW_FIELDS.map((f) => Number(values[f.key]));

	if (days.some((d, i) => values[WINDOW_FIELDS[i].key].trim() === '' || !Number.isInteger(d) || d < 0)) {
		return 'Cada límite es un número entero de días.';
	}

	if (days.some((d, i) => i > 0 && d <= days[i - 1])) return 'Cada etapa tiene que terminar después que la anterior.';

	if (days[days.length - 1] > 365) return 'El último aviso no puede pasar de 365 días.';

	return null;
};

/**
 * "Pesadas al nacer y al destete": how late a birth or weaning weight may still be taken. Five
 * stages (en plazo, atrasado, crítico, último aviso, vencido) with four limits in days; past the
 * last, the weight is a control and a novedad opens. Changing them never rewrites weights taken.
 */
export default function MilestoneWeighingSection() {
	const { headSx } = useGridCellStyles();
	const { data: windows = [], isLoading, isError } = useMilestoneWeighingWindows();
	const save = useSaveMilestoneWeighingWindows();
	const readOnly = !useCan()(Permission.SETTINGS_LIVESTOCK_WRITE);
	const stored = useMemo(() => toDraft(windows), [windows]);
	// Only the edits live in state: until something is typed, the section shows what is stored.
	const [edited, setEdited] = useState<Draft | null>(null);
	const [tried, setTried] = useState(false);
	const draft = edited ?? stored;
	const dirty = edited !== null && JSON.stringify(edited) !== JSON.stringify(stored);
	const problems = Object.fromEntries(
		windows.map((w) => [w.milestone, draft[w.milestone] ? problemOf(draft[w.milestone]) : null])
	);

	const handleSave = () => {
		setTried(true);

		if (Object.values(problems).some(Boolean)) return;

		save.mutate(
			windows.map((w) => ({
				milestone: w.milestone,
				...(Object.fromEntries(WINDOW_FIELDS.map((f) => [f.key, Number(draft[w.milestone][f.key])])) as Record<
					WindowField,
					number
				>)
			})),
			{
				onSuccess: () => {
					setEdited(null);
					setTried(false);
				}
			}
		);
	};

	return (
		<SettingsSection id="milestone-weighing">
			{isLoading ? (
				<Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}>
					<CircularProgress size={28} />
				</Box>
			) : isError ? (
				<Alert
					severity="error"
					sx={{ fontSize: 'support', py: 0.5 }}
				>
					No se pudieron cargar los plazos de pesada.
				</Alert>
			) : (
				<>
					<SheetGrid minWidth={760}>
						<TableHead>
							<TableRow>
								<TableCell sx={{ ...headSx, minWidth: 180 }}>Peso</TableCell>
								{WINDOW_FIELDS.map((f) => (
									<TableCell
										key={f.key}
										sx={{ ...headSx, width: 120 }}
									>
										{f.label} (días)
									</TableCell>
								))}
								<TableCell sx={{ ...headSx, width: 130 }} />
							</TableRow>
						</TableHead>
						<TableBody>
							{windows.map((w) => (
								<MilestoneWindowRow
									key={w.milestone}
									window={w}
									draft={draft[w.milestone] ?? stored[w.milestone]}
									readOnly={readOnly}
									error={tried ? problems[w.milestone] : null}
									onChange={(field, value) =>
										setEdited({
											...draft,
											[w.milestone]: { ...draft[w.milestone], [field]: value }
										})
									}
								/>
							))}
						</TableBody>
					</SheetGrid>
					{tried &&
						Object.entries(problems)
							.filter(([, p]) => p)
							.map(([milestone, p]) => (
								<Alert
									key={milestone}
									severity="error"
									sx={{ fontSize: 'support', py: 0.5 }}
								>
									{milestone === 'BIRTH' ? 'Peso al nacer' : 'Peso de destete'}: {p}
								</Alert>
							))}
					<Typography sx={{ fontSize: 'support', color: 'text.secondary' }}>
						Los días se cuentan desde el nacimiento o el destete. Una cría que se pesa después queda en
						«Pesadas pendientes» con su etapa; pasado el último aviso, el peso ya no es de nacimiento o
						destete: se toma como pesada de control y se abre una novedad. Cambiar los plazos no cambia los
						pesos ya cargados.
					</Typography>
					{dirty && !readOnly && (
						<SettingsDraftBar
							message="Plazos de pesada sin guardar."
							isPending={save.isPending}
							onDiscard={() => {
								setEdited(null);
								setTried(false);
							}}
							onSave={handleSave}
						/>
					)}
				</>
			)}
		</SettingsSection>
	);
}
