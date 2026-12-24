import { Autocomplete, Button, Stack, TextField, Typography } from '@mui/material';
import type { Forage } from '@/core/forages/domain/entities/Forage';
import type { PaddockCover, PaddockLandUse } from '@/core/paddocks/domain/entities/PaddockCover';
import { forageNames } from '@/core/paddocks/domain/rules/paddockCoverRules';
import { todayIso } from '@/core/paddocks/domain/rules/paddockRules';

interface CoverForagesFieldProps {
	landUse: PaddockLandUse;
	/** The active ones, and those the paddock has today even if switched off. */
	options: Forage[];
	value: number[];
	onChange: (forageIds: number[]) => void;
	sowingOf: (forageId: number) => string;
	onSowing: (forageId: number, date: string) => void;
	/** The use being replaced: its plants can stay. Null when there is none. */
	current: PaddockCover | null;
	errors: Record<string, string>;
}

const LABEL: Record<PaddockLandUse, string> = {
	FORAGE: '¿Con qué forrajes?',
	NATURAL: '¿Qué plantas tiene? (opcional)',
	STUBBLE: '¿De qué es el rastrojo? (opcional)',
	CROP: '¿Qué cultivo es? (opcional)'
};

const HELP: Record<PaddockLandUse, string> = {
	FORAGE: 'Podés elegir varios si es una mezcla.',
	NATURAL: 'Podés elegir varias.',
	STUBBLE: 'Si no está en la lista, como el girasol, anotalo en las notas.',
	CROP: 'Si no está en la lista, como el girasol, anotalo en las notas.'
};

/** The plants of the use and, for each one, when it was sown. */
export default function CoverForagesField(props: CoverForagesFieldProps) {
	const { landUse, options, value, onChange, sowingOf, onSowing, current, errors } = props;
	const selected = value.flatMap((id) => options.find((f) => f.id === id) ?? []);
	const staying = current?.forages.map((f) => f.forageId) ?? [];

	return (
		<Stack spacing={1.5}>
			<Autocomplete
				multiple
				disableCloseOnSelect
				options={options}
				value={selected}
				getOptionLabel={(forage) => forage.name}
				getOptionKey={(forage) => forage.id}
				isOptionEqualToValue={(a, b) => a.id === b.id}
				onChange={(_, forages) => onChange(forages.map((f) => f.id))}
				// Five at a time: the whole catalog would cover the window.
				slotProps={{ listbox: { sx: { maxHeight: 180 } } }}
				noOptionsText="No está en la lista. Se agrega en Configuración → Forrajes."
				renderOption={({ key, ...optionProps }, forage) => (
					<li
						key={key}
						{...optionProps}
					>
						{forage.name}
						<Typography
							component="span"
							sx={{ ml: 'auto', pl: 2, fontSize: '0.75rem', color: 'text.secondary' }}
						>
							{forage.lifeCycleLabel}
						</Typography>
					</li>
				)}
				renderInput={(params) => (
					<TextField
						{...params}
						label={LABEL[landUse]}
						placeholder={value.length === 0 ? 'Escribí para buscar' : undefined}
						variant="filled"
						error={!!errors.forages}
						helperText={errors.forages ?? HELP[landUse]}
						sx={{ '& .MuiFilledInput-root': { bgcolor: 'action.hover' } }}
					/>
				)}
			/>
			{current && staying.length > 0 && value.length === 0 && (
				<Button
					variant="text"
					size="small"
					onClick={() => onChange(staying)}
					sx={{ alignSelf: 'flex-start', p: 0, minWidth: 0, fontWeight: 600, textTransform: 'none' }}
				>
					{`Sigue lo que ya tiene: ${forageNames(current)}`}
				</Button>
			)}
			{selected.map((forage, index) => {
				const error = errors[`forages.${index}.sown_on`];

				return (
					<Stack
						key={forage.id}
						direction="row"
						spacing={2}
						alignItems="center"
					>
						<Typography sx={{ flex: 1, minWidth: 0, fontSize: '0.875rem', fontWeight: 500 }}>
							{forage.name}
						</Typography>
						<TextField
							type="date"
							size="small"
							label="¿Cuándo se sembró?"
							variant="filled"
							value={sowingOf(forage.id)}
							onChange={(event) => onSowing(forage.id, event.target.value)}
							error={!!error}
							helperText={error}
							slotProps={{
								inputLabel: { shrink: true },
								input: { sx: { bgcolor: 'action.hover' } },
								htmlInput: { max: todayIso(), 'aria-label': `Fecha de siembra de ${forage.name}` }
							}}
							sx={{ width: 200 }}
						/>
					</Stack>
				);
			})}
		</Stack>
	);
}
