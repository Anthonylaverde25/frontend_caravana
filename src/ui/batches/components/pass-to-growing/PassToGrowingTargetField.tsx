import { Box, FormControlLabel, FormHelperText, MenuItem, Radio, RadioGroup, Stack, TextField, Typography } from '@mui/material';
import ManagementSystemSelector from '../create/ManagementSystemSelector';
import type { PassTarget } from '@/core/batches/domain/rules/passToGrowing';
import type { PassToGrowing } from './usePassToGrowing';

const fieldSx = { bgcolor: 'action.hover' };

/** «¿A qué lote?»: one of Recría that is in this paddock, or a new one here. */
export default function PassToGrowingTargetField({ form }: { form: PassToGrowing }) {
	const { target, options, errors } = form;

	return (
		<Box>
			<Typography sx={{ fontSize: 'data', fontWeight: 600 }}>¿A qué lote pasan?</Typography>
			<RadioGroup
				value={target ?? ''}
				onChange={(e) => {
					form.setTarget(e.target.value as PassTarget);
					form.clearError('target');
				}}
			>
				<FormControlLabel
					value="EXISTING"
					disabled={options.length === 0}
					control={<Radio size="small" />}
					label={
						<Typography sx={{ fontSize: 'data' }}>
							{options.length === 0
								? 'A uno de Recría de este potrero (no hay ninguno que las reciba)'
								: 'A uno de Recría de este potrero'}
						</Typography>
					}
				/>
				{target === 'EXISTING' && (
					<TextField
						select
						fullWidth
						size="small"
						variant="filled"
						label="Lote de Recría"
						value={options.some((b) => b.id === form.targetBatchId) ? form.targetBatchId : ''}
						onChange={(e) => {
							form.setTargetBatchId(Number(e.target.value));
							form.clearError('target_batch_id');
						}}
						error={!!errors.target_batch_id}
						helperText={errors.target_batch_id}
						sx={fieldSx}
					>
						{options.map((batch) => (
							<MenuItem
								key={batch.id}
								value={batch.id}
							>
								{batch.name}
							</MenuItem>
						))}
					</TextField>
				)}
				<FormControlLabel
					value="NEW"
					control={<Radio size="small" />}
					label={<Typography sx={{ fontSize: 'data' }}>A uno nuevo en este potrero</Typography>}
				/>
				{target === 'NEW' && (
					<Stack spacing={2}>
						<TextField
							fullWidth
							size="small"
							variant="filled"
							label="Nombre del lote"
							value={form.name}
							onChange={(e) => {
								form.setName(e.target.value);
								form.clearError('new_batch.name');
							}}
							inputProps={{ maxLength: 100 }}
							error={!!errors['new_batch.name']}
							helperText={errors['new_batch.name']}
							sx={fieldSx}
						/>
						<ManagementSystemSelector
							value={form.isConfined}
							onChange={(value) => {
								form.setIsConfined(value);
								form.clearError('new_batch.is_confined');
							}}
							error={errors['new_batch.is_confined']}
						/>
					</Stack>
				)}
			</RadioGroup>
			{errors.target && <FormHelperText error>{errors.target}</FormHelperText>}
		</Box>
	);
}
