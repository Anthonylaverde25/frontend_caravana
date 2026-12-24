import { Autocomplete, Button, Checkbox, FormControlLabel, Stack, TextField, Typography } from '@mui/material';
import type { Forage } from '@/core/forages/domain/entities/Forage';
import type { PaddockCover, PaddockLandUse } from '@/core/paddocks/domain/entities/PaddockCover';
import { forageNames, growsByItself } from '@/core/paddocks/domain/rules/paddockCoverRules';
import { todayIso } from '@/core/paddocks/domain/rules/paddockRules';
import type { useCoverPlants } from './useCoverPlants';

interface CoverForagesFieldProps {
	landUse: PaddockLandUse;
	/** The active ones, and those the paddock has today even if switched off. */
	options: Forage[];
	plants: Pick<
		ReturnType<typeof useCoverPlants>,
		'forageIds' | 'isSown' | 'sowingOf' | 'setForageIds' | 'setSowing' | 'setSown'
	>;
	/** A use that already ended is asked about in the past. */
	past?: boolean;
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

const PAST_LABEL: Record<PaddockLandUse, string> = {
	FORAGE: '¿Con qué forrajes?',
	NATURAL: '¿Qué plantas tenía? (opcional)',
	STUBBLE: '¿De qué era el rastrojo? (opcional)',
	CROP: '¿Qué cultivo era? (opcional)'
};

const HELP: Record<PaddockLandUse, string> = {
	FORAGE: 'Podés elegir varios si es una mezcla.',
	NATURAL: 'Podés elegir varias. Marcá sólo las que sembraron.',
	STUBBLE: 'Si no está en la lista, como el girasol, anotalo en las notas.',
	CROP: 'Si no está en la lista, como el girasol, anotalo en las notas.'
};

/** The plants of the use and when each one was sown; in a natural field, only of those somebody sowed. */
export default function CoverForagesField(props: CoverForagesFieldProps) {
	const { landUse, options, plants, past = false, current, errors } = props;
	const value = plants.forageIds;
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
				onChange={(_, forages) => plants.setForageIds(forages.map((f) => f.id))}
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
						label={(past ? PAST_LABEL : LABEL)[landUse]}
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
					onClick={() => plants.setForageIds(staying)}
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
						useFlexGap
						flexWrap="wrap"
						alignItems="center"
						columnGap={2}
						rowGap={0.5}
					>
						<Typography sx={{ flex: '1 1 120px', minWidth: 0, fontSize: '0.875rem', fontWeight: 500 }}>
							{forage.name}
						</Typography>
						{growsByItself(landUse) && (
							<FormControlLabel
								control={
									<Checkbox
										size="small"
										checked={plants.isSown(forage.id)}
										onChange={(event) => plants.setSown(forage.id, event.target.checked)}
										slotProps={{ input: { 'aria-label': `Sembramos ${forage.name}` } }}
									/>
								}
								label="La sembramos"
								slotProps={{ typography: { sx: { fontSize: '0.875rem' } } }}
								sx={{ mr: 0 }}
							/>
						)}
						{plants.isSown(forage.id) && (
							<TextField
								type="date"
								size="small"
								label="¿Cuándo se sembró?"
								variant="filled"
								value={plants.sowingOf(forage.id)}
								onChange={(event) => plants.setSowing(forage.id, event.target.value)}
								error={!!error}
								helperText={error}
								slotProps={{
									inputLabel: { shrink: true },
									input: { sx: { bgcolor: 'action.hover' } },
									htmlInput: {
										max: todayIso(),
										'aria-label': `Fecha de siembra de ${forage.name}`
									}
								}}
								sx={{ width: 200 }}
							/>
						)}
					</Stack>
				);
			})}
		</Stack>
	);
}
