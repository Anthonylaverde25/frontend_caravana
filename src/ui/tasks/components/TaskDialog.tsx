import { useEffect, useState } from 'react';
import { Button, MenuItem, Stack, TextField } from '@mui/material';
import { useSnackbar } from 'notistack';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import CatalogDialogFrame from '@/ui/items/components/CatalogDialogFrame';
import { readApiErrors } from '@/ui/items/components/apiErrors';
import { useEmployeeOptions, useSaveTask } from '@/features/tasks/hooks/useTasks';
import type { CompanyTask, TaskPayload } from '@/features/tasks/types';
import { URGENCY_OPTIONS } from './taskFormat';

interface TaskDialogProps {
	open: boolean;
	/** The task to edit; none to create one. */
	task: CompanyTask | null;
	/** Optional callback invoked when the user chooses "Crear y WhatsApp" on a new task. */
	onCreatedAndNotify?: (created: CompanyTask) => void;
	onClose: () => void;
}

const inputSx = { bgcolor: 'action.hover' };
const NOBODY = '';

const draftOf = (task: CompanyTask | null): TaskPayload => ({
	description: task?.description ?? '',
	urgency: task?.urgency ?? 'not_urgent',
	employee_id: task?.assignee?.id ?? null,
	scheduled_for: task?.scheduled_for ?? null
});

/** Creates or edits a task: what, how urgent, for whom and for which day (the last two optional). */
export default function TaskDialog({ open, task, onCreatedAndNotify, onClose }: TaskDialogProps) {
	const { enqueueSnackbar } = useSnackbar();

	const save = useSaveTask();
	const { data: employees = [] } = useEmployeeOptions();
	const [draft, setDraft] = useState<TaskPayload>(() => draftOf(task));
	const [errors, setErrors] = useState<Record<string, string>>({});
	const [domain, setDomain] = useState<string | null>(null);

	useEffect(() => {
		if (!open) return;
		setDraft(draftOf(task));
		setErrors({});
		setDomain(null);
	}, [open, task]);

	const set = <K extends keyof TaskPayload>(key: K, value: TaskPayload[K]) => {
		setDraft((d) => ({ ...d, [key]: value }));
		setErrors(({ [key]: _cleared, ...rest }) => rest);
	};

	const submit = async (notifyAfterCreate = false) => {
		try {
			const saved = await save.mutateAsync({ id: task?.id, payload: draft });
			enqueueSnackbar(task ? 'Tarea actualizada.' : 'Tarea creada.', { variant: 'success' });
			onClose();
			if (notifyAfterCreate && !task && onCreatedAndNotify) {
				onCreatedAndNotify(saved);
			}
		} catch (error) {
			const { fields, domain: message } = readApiErrors(error, 'No se pudo guardar la tarea.');
			setErrors(fields);
			setDomain(message);
		}
	};

	return (
		<CatalogDialogFrame
			open={open}
			title={task ? 'Editar tarea' : 'Nueva tarea'}
			onClose={onClose}
			onSubmit={() => void submit(false)}
			submitLabel={task ? 'Guardar' : 'Crear tarea'}
			pending={save.isPending}
			error={domain}
			extraActions={
				!task && onCreatedAndNotify ? (
					<Button
						type="button"
						variant="outlined"
						disabled={save.isPending}
						onClick={() => void submit(true)}
						startIcon={<FuseSvgIcon size={16}>heroicons-outline:chat-bubble-left-ellipsis</FuseSvgIcon>}
						sx={{
							fontWeight: 600,
							borderRadius: '6px',
							textTransform: 'none',
							px: 2
						}}
					>
						Crear y WhatsApp
					</Button>
				) : undefined
			}
		>
			<Stack spacing={2}>
				<TextField
					label="Tarea"
					variant="filled"
					fullWidth
					multiline
					minRows={3}
					value={draft.description}
					onChange={(e) => set('description', e.target.value)}
					InputProps={{ sx: inputSx }}
					error={!!errors.description}
					helperText={errors.description}
				/>
				<TextField
					select
					label="Urgencia"
					variant="filled"
					fullWidth
					value={draft.urgency}
					onChange={(e) => set('urgency', e.target.value as TaskPayload['urgency'])}
					InputProps={{ sx: inputSx }}
				>
					{URGENCY_OPTIONS.map((option) => (
						<MenuItem
							key={option.value}
							value={option.value}
						>
							{option.label}
						</MenuItem>
					))}
				</TextField>
				<TextField
					select
					label="Responsable"
					variant="filled"
					fullWidth
					value={draft.employee_id ?? NOBODY}
					onChange={(e) => set('employee_id', e.target.value === NOBODY ? null : Number(e.target.value))}
					InputProps={{ sx: inputSx }}
					error={!!errors.employee_id}
					helperText={errors.employee_id ?? 'Empleado de la empresa que la tiene que hacer.'}
				>
					<MenuItem value={NOBODY}>
						<em>Sin asignar</em>
					</MenuItem>
					{employees.map((employee) => (
						<MenuItem
							key={employee.id}
							value={employee.id}
						>
							{employee.name}
						</MenuItem>
					))}
				</TextField>
				<TextField
					type="date"
					label="Programada para"
					variant="filled"
					fullWidth
					value={draft.scheduled_for ?? ''}
					onChange={(e) => set('scheduled_for', e.target.value || null)}
					InputLabelProps={{ shrink: true }}
					InputProps={{ sx: inputSx }}
					error={!!errors.scheduled_for}
					helperText={errors.scheduled_for ?? 'Opcional.'}
				/>
			</Stack>
		</CatalogDialogFrame>
	);
}
