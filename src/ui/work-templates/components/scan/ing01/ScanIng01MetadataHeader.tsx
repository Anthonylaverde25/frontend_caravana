import React, { useState } from 'react';
import { Autocomplete, Box, Chip, Collapse, IconButton, Stack, TextField, Typography, useTheme } from '@mui/material';
import { ExpandLess as ExpandLessIcon, ExpandMore as ExpandMoreIcon } from '@mui/icons-material';

/** Header of an ING-01 sheet: the troop's destination batch and where it comes from. */
export interface Ing01Metadata {
	batchName: string;
	activityName: string;
	entryDate: string;
	providerCuit: string;
	providerRenspa: string;
	guiaDte: string;
}

interface ScanIng01MetadataHeaderProps {
	metadata: Ing01Metadata;
	onChange: (field: keyof Ing01Metadata, value: string) => void;
	/** Names of the company's activities, offered for the destination activity. */
	activityNames: string[];
	/** The company's RENSPA, used when the sheet carries none. */
	inheritedRenspa?: string | null;
}

const chipSx = { height: 24, fontSize: '0.75rem', borderRadius: '4px' } as const;

/** Collapsible ING-01 header: chips with the essentials, and the editable fields below. */
export const ScanIng01MetadataHeader: React.FC<ScanIng01MetadataHeaderProps> = ({
	metadata,
	onChange,
	activityNames,
	inheritedRenspa
}) => {
	const [isOpen, setIsOpen] = useState(true);
	const isDark = useTheme().palette.mode === 'dark';
	const { batchName, activityName, entryDate, providerCuit, providerRenspa, guiaDte } = metadata;

	return (
		<Box
			sx={{
				p: 2,
				borderBottom: '1px solid',
				borderColor: isDark ? 'rgba(255, 255, 255, 0.08)' : '#e2e8f0',
				bgcolor: isDark ? 'rgba(255, 255, 255, 0.02)' : '#fcfcfd'
			}}
		>
			<Box
				sx={{
					display: 'flex',
					justifyContent: 'space-between',
					alignItems: 'center',
					cursor: 'pointer',
					userSelect: 'none'
				}}
				onClick={() => setIsOpen((prev) => !prev)}
			>
				<Stack
					direction="row"
					spacing={1.5}
					alignItems="center"
					flexWrap="wrap"
				>
					<Box sx={{ pl: 1.5, borderLeft: (theme) => `3px solid ${theme.palette.primary.main}` }}>
						<Typography
							variant="overline"
							sx={{ color: 'text.secondary', fontWeight: 700, letterSpacing: 1 }}
						>
							Encabezado de Lote y Parámetros
						</Typography>
					</Box>

					<Chip
						size="small"
						label={batchName ? `Lote: ${batchName}` : 'Sin Nombre de Lote'}
						color={batchName ? 'primary' : 'default'}
						variant="outlined"
						sx={{ ...chipSx, fontWeight: 700 }}
					/>
					{activityName && (
						<Chip
							size="small"
							label={`Actividad: ${activityName}`}
							color="info"
							variant="outlined"
							sx={{ ...chipSx, fontWeight: 700 }}
						/>
					)}
					{entryDate && (
						<Chip
							size="small"
							label={`Fecha: ${entryDate}`}
							variant="outlined"
							sx={{ ...chipSx, fontWeight: 600 }}
						/>
					)}
				</Stack>

				<Stack
					direction="row"
					spacing={1}
					alignItems="center"
				>
					<Typography
						variant="caption"
						color="text.secondary"
						sx={{ fontWeight: 600 }}
					>
						{isOpen ? 'Ocultar Encabezado' : 'Editar Encabezado'}
					</Typography>
					<IconButton size="small">
						{isOpen ? <ExpandLessIcon fontSize="small" /> : <ExpandMoreIcon fontSize="small" />}
					</IconButton>
				</Stack>
			</Box>

			<Collapse in={isOpen}>
				<Box
					sx={{
						display: 'grid',
						gridTemplateColumns: { xs: 'minmax(0, 1fr)', sm: 'repeat(2, 1fr)', md: 'repeat(3, 1fr)' },
						gap: 2,
						mt: 2,
						pt: 1.5,
						borderTop: '1px dashed',
						borderColor: isDark ? 'rgba(255, 255, 255, 0.06)' : '#f1f5f9'
					}}
				>
					<TextField
						label="Nombre de Lote Destino"
						variant="filled"
						value={batchName}
						onChange={(e) => onChange('batchName', e.target.value)}
						size="small"
						required
						fullWidth
						InputProps={{ sx: { fontWeight: 700, borderRadius: '6px' } }}
					/>
					<Autocomplete
						freeSolo
						options={activityNames}
						value={activityName}
						onChange={(_, newValue) => onChange('activityName', newValue || '')}
						onInputChange={(_, newInputValue) => onChange('activityName', newInputValue || '')}
						renderInput={(params) => (
							<TextField
								{...params}
								label="Actividad Destino (Lote)"
								variant="filled"
								size="small"
								fullWidth
								placeholder="Ej: Cría, Recría, Invernada"
								helperText={activityNames.length > 0 ? `Disponibles: ${activityNames.join(', ')}` : ''}
								InputProps={{ ...params.InputProps, sx: { fontWeight: 600, borderRadius: '6px' } }}
							/>
						)}
					/>
					<TextField
						label="Fecha de Ingreso"
						variant="filled"
						type="date"
						value={entryDate}
						onChange={(e) => onChange('entryDate', e.target.value)}
						size="small"
						required
						fullWidth
						InputLabelProps={{ shrink: true }}
						InputProps={{ sx: { borderRadius: '6px' } }}
					/>
					<TextField
						label="CUIT Proveedor"
						variant="filled"
						value={providerCuit}
						onChange={(e) => onChange('providerCuit', e.target.value)}
						size="small"
						fullWidth
						placeholder="30-12345678-9"
						InputProps={{ sx: { borderRadius: '6px' } }}
					/>
					<TextField
						label="RENSPA Origen"
						variant="filled"
						value={providerRenspa}
						onChange={(e) => onChange('providerRenspa', e.target.value)}
						size="small"
						fullWidth
						placeholder="02.123.4.56789/00"
						helperText={!providerRenspa && inheritedRenspa ? `Hereda: ${inheritedRenspa}` : ''}
						InputProps={{ sx: { borderRadius: '6px' } }}
					/>
					<TextField
						label="Guía DTe / Remito"
						variant="filled"
						value={guiaDte}
						onChange={(e) => onChange('guiaDte', e.target.value)}
						size="small"
						fullWidth
						placeholder="DTE-99214"
						InputProps={{ sx: { borderRadius: '6px' } }}
					/>
				</Box>
			</Collapse>
		</Box>
	);
};
