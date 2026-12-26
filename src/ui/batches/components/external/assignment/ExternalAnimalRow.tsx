import { Checkbox, Chip, TableCell, TableRow, Typography } from '@mui/material';
import type { Batch } from '@/core/batches/domain/entities/Batch';
import type { Caravan } from '@/core/caravans/domain/entities/Caravan';
import { useExternalGridStyles } from './externalGridStyles';

interface ExternalAnimalRowProps {
	caravan: Caravan;
	/** Its place on what is shown, for the stripes. */
	index: number;
	/** The number it is listed with. */
	number: number;
	selected: boolean;
	onToggle: (id: number) => void;
	/** Given in the flat listing: the batch and supplier it comes from. */
	batch?: Batch;
}

/** One purchased animal; a click anywhere on it marks it. */
export function ExternalAnimalRow({ caravan, index, number, selected, onToggle, batch }: ExternalAnimalRowProps) {
	const { bodyCell, zebraBg } = useExternalGridStyles();
	const caption = { color: 'text.secondary', fontSize: 'min', display: 'block' };

	return (
		<TableRow
			hover
			onClick={() => onToggle(caravan.id)}
			sx={{
				cursor: 'pointer',
				bgcolor: selected ? 'primary.soft' : index % 2 === 1 ? zebraBg : 'inherit',
				transition: 'background-color 0.15s ease'
			}}
		>
			<TableCell sx={{ ...bodyCell, textAlign: 'center', p: 0.5 }}>
				<Checkbox
					checked={selected}
					size="small"
					sx={{ p: 0.5 }}
				/>
			</TableCell>
			<TableCell
				sx={{ ...bodyCell, textAlign: 'center', color: 'text.secondary', fontSize: 'data', fontWeight: 600 }}
			>
				{number}
			</TableCell>
			<TableCell sx={bodyCell}>
				<Typography
					sx={{
						fontVariantNumeric: 'tabular-nums',
						fontWeight: 600,
						color: 'primary.main',
						fontSize: 'data',
						lineHeight: 1.1
					}}
				>
					#{caravan.identification}
				</Typography>
				{(!batch || caravan.category) && (
					<Typography
						variant="caption"
						sx={caption}
					>
						{caravan.breed || ''}
					</Typography>
				)}
			</TableCell>
			<TableCell sx={bodyCell}>
				<Typography
					variant="body2"
					sx={{ fontWeight: 600, fontSize: 'support', color: 'text.secondary' }}
				>
					{caravan.category_name || caravan.category || '-'}
				</Typography>
				{caravan.subcategory_name && (
					<Typography
						variant="caption"
						sx={caption}
					>
						{caravan.subcategory_name}
					</Typography>
				)}
			</TableCell>
			<TableCell sx={bodyCell}>
				<Chip
					size="small"
					label={caravan.sex === 'M' ? 'Macho' : 'Hembra'}
					color={caravan.sex === 'M' ? 'info' : 'secondary'}
					variant="outlined"
					sx={{ fontWeight: 600, fontSize: 'min', height: 22 }}
				/>
			</TableCell>
			<TableCell sx={{ ...bodyCell, fontSize: 'data' }}>{caravan.breed || '-'}</TableCell>
			<TableCell sx={{ ...bodyCell, fontSize: 'data' }}>{caravan.teeth} D</TableCell>
			<TableCell sx={{ ...bodyCell, fontSize: 'data' }}>
				{caravan.entry_weight ? `${caravan.entry_weight} kg` : '-'}
			</TableCell>
			{batch && (
				<TableCell sx={bodyCell}>
					<Typography
						variant="body2"
						sx={{ fontWeight: 600, fontSize: 'support', color: 'text.primary' }}
					>
						{batch.name}
					</Typography>
					<Typography
						variant="caption"
						sx={caption}
					>
						{batch.provider_name || 'Proveedor Externo'}
					</Typography>
				</TableCell>
			)}
			<TableCell sx={{ ...bodyCell, fontSize: 'data' }}>{caravan.renspa || 'NO_DEFINIDO'}</TableCell>
			<TableCell sx={{ ...bodyCell, borderRight: 0 }}>
				<Chip
					size="small"
					label="En Lote Externo"
					color="warning"
					variant="outlined"
				/>
			</TableCell>
		</TableRow>
	);
}

export default ExternalAnimalRow;
