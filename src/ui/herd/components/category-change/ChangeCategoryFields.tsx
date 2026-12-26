import {
	Box,
	FormControl,
	FormControlLabel,
	FormHelperText,
	FormLabel,
	InputLabel,
	ListSubheader,
	MenuItem,
	Radio,
	RadioGroup,
	Select,
	Stack,
	TextField,
	Typography
} from '@mui/material';
import {
	MANUAL_CATEGORY_CHANGE_CAUSES,
	type ManualCategoryChangeCause
} from '@/core/caravans/domain/entities/CategoryChangeRequest';
import type { TargetOption } from '@/core/caravans/domain/rules/changeCategory';

interface ChangeCategoryFieldsProps {
	options: TargetOption[];
	targetKey: string;
	cause: ManualCategoryChangeCause;
	occurredOn: string;
	notes: string;
	targetError?: string | null;
	onTargetChange: (key: string) => void;
	onCauseChange: (cause: ManualCategoryChangeCause) => void;
	onOccurredOnChange: (value: string) => void;
	onNotesChange: (value: string) => void;
}

const filledSx = {
	'& .MuiFilledInput-root': {
		bgcolor: (theme: { palette: { action: { hover: string } } }) => theme.palette.action.hover,
		borderRadius: '6px'
	}
} as const;

/** Target category, motive, date and note of a manual category change. */
export function ChangeCategoryFields({
	options,
	targetKey,
	cause,
	occurredOn,
	notes,
	targetError,
	onTargetChange,
	onCauseChange,
	onOccurredOnChange,
	onNotesChange
}: ChangeCategoryFieldsProps) {
	const target = options.find((o) => o.key === targetKey) ?? null;
	const onlyCorrection = Boolean(target?.requiresCorrection);
	const groups = [...new Set(options.map((o) => o.group))];

	return (
		<Stack spacing={2}>
			<FormControl
				size="small"
				variant="filled"
				error={Boolean(targetError)}
				sx={filledSx}
			>
				<InputLabel id="change-category-target-label">Nueva categoría</InputLabel>
				<Select
					labelId="change-category-target-label"
					value={targetKey}
					onChange={(e) => onTargetChange(e.target.value)}
					renderValue={(key) => options.find((o) => o.key === key)?.label ?? ''}
					MenuProps={{ PaperProps: { sx: { maxHeight: 420 } } }}
				>
					{groups.flatMap((group) => [
						// A heading only where the category opens into subcategories.
						...(options.filter((o) => o.group === group).length > 1
							? [
									<ListSubheader
										key={`h-${group}`}
										sx={{ lineHeight: '32px', fontSize: 'min', fontWeight: 600 }}
									>
										{group}
									</ListSubheader>
								]
							: []),
						...options
							.filter((o) => o.group === group)
							.map((o) => (
								<MenuItem
									key={o.key}
									value={o.key}
									disabled={o.isCurrent || Boolean(o.refusedReason)}
									sx={{ display: 'block', whiteSpace: 'normal' }}
								>
									<Typography sx={{ fontSize: 'data' }}>
										{o.label}
										{o.isCurrent ? ' · actual' : ''}
									</Typography>
									{(o.refusedReason || o.requiresCorrection) && (
										<Typography
											variant="caption"
											sx={{
												color: o.refusedReason ? 'text.disabled' : 'warning.dark',
												display: 'block'
											}}
										>
											{o.refusedReason ?? 'Sólo como corrección de carga'}
										</Typography>
									)}
								</MenuItem>
							))
					])}
				</Select>
				{targetError && <FormHelperText>{targetError}</FormHelperText>}
			</FormControl>

			<FormControl>
				<FormLabel sx={{ fontSize: 'support', fontWeight: 600, color: 'text.secondary', mb: 0.5 }}>
					Motivo
				</FormLabel>
				<RadioGroup
					value={cause}
					onChange={(e) => onCauseChange(e.target.value as ManualCategoryChangeCause)}
				>
					{MANUAL_CATEGORY_CHANGE_CAUSES.map((option) => (
						<FormControlLabel
							key={option.value}
							value={option.value}
							disabled={onlyCorrection && option.value === 'MANAGEMENT_DECISION'}
							control={<Radio size="small" />}
							sx={{ alignItems: 'flex-start', mb: 0.5, '& .MuiRadio-root': { pt: 0.25 } }}
							label={
								<Box>
									<Typography sx={{ fontSize: 'data', fontWeight: 600 }}>
										{option.label}
									</Typography>
									<Typography
										variant="caption"
										sx={{ color: 'text.secondary' }}
									>
										{option.hint}
									</Typography>
								</Box>
							}
						/>
					))}
				</RadioGroup>
				{onlyCorrection && target?.reason && (
					<FormHelperText
						sx={{ mx: 0, color: 'warning.dark' }}
					>{`No es una decisión de manejo: ${target.reason}.`}</FormHelperText>
				)}
			</FormControl>

			<Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'minmax(0, 1fr)', sm: '180px 1fr' }, gap: 2 }}>
				<TextField
					label="Fecha"
					type="date"
					size="small"
					variant="filled"
					value={occurredOn}
					onChange={(e) => onOccurredOnChange(e.target.value)}
					slotProps={{ inputLabel: { shrink: true } }}
					sx={filledSx}
				/>
				<TextField
					label="Nota (opcional)"
					size="small"
					variant="filled"
					value={notes}
					onChange={(e) => onNotesChange(e.target.value)}
					placeholder={cause === 'CORRECTION' ? 'Qué estaba mal en la carga' : 'Por qué cambia'}
					slotProps={{ htmlInput: { maxLength: 500 } }}
					sx={filledSx}
				/>
			</Box>
		</Stack>
	);
}

export default ChangeCategoryFields;
