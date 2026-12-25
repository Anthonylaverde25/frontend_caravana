import { Chip, TableBody, TableCell, TableHead, TableRow, Typography } from '@mui/material';
import SheetGrid from '@/components/sheet-grid/SheetGrid';
import SheetGridEmptyRow from '@/components/sheet-grid/SheetGridEmptyRow';
import { useGridCellStyles } from '@/components/sheet-grid/useGridCellStyles';
import PartnerSection, { PartnerSectionAction } from './summary/PartnerSection';
import { EMPTY_PARTNER_VALUE, farmLocationLabel } from '../../utils/partnerFormat';

interface PartnerFarmsTabProps {
	farms: any[];
	onAddFarm: () => void;
}

const COLUMNS = 5;

/** Full spreadsheet grid of origin farms associated with the partner. */
export default function PartnerFarmsTab({ farms, onAddFarm }: PartnerFarmsTabProps) {
	const { headSx, indexSx, textCellSx, zebraBg } = useGridCellStyles();

	return (
		<PartnerSection
			title="Establecimientos y granjas"
			actions={<PartnerSectionAction label="Añadir establecimiento" onClick={onAddFarm} />}
		>
			<SheetGrid minWidth={720} maxHeight={{ xs: 480, lg: 'calc(var(--page-height, 100vh) - 340px)' }}>
				<TableHead>
					<TableRow>
						<TableCell sx={indexSx}>#</TableCell>
						<TableCell sx={{ ...headSx, minWidth: 220 }}>Establecimiento / Granja</TableCell>
						<TableCell sx={{ ...headSx, minWidth: 220 }}>Ubicación</TableCell>
						<TableCell sx={{ ...headSx, width: 170 }}>RENSPA</TableCell>
						<TableCell sx={{ ...headSx, width: 110, borderRight: 0 }}>Estado</TableCell>
					</TableRow>
				</TableHead>
				<TableBody>
					{farms.length === 0 && (
						<SheetGridEmptyRow colSpan={COLUMNS}>
							Todavía no tiene establecimientos registrados.
						</SheetGridEmptyRow>
					)}
					{farms.map((farm: any, index: number) => (
						<TableRow key={farm.id ?? index} hover sx={{ bgcolor: index % 2 === 1 ? zebraBg : undefined }}>
							<TableCell sx={indexSx}>{index + 1}</TableCell>
							<TableCell sx={{ ...textCellSx, fontWeight: 600 }}>{farm.name}</TableCell>
							<TableCell sx={{ ...textCellSx, color: farmLocationLabel(farm) === EMPTY_PARTNER_VALUE ? 'text.disabled' : undefined }}>
								{farmLocationLabel(farm)}
							</TableCell>
							<TableCell sx={textCellSx}>
								{farm.renspa ? (
									<Typography sx={{ fontVariantNumeric: 'tabular-nums', fontWeight: 600, fontSize: 'support', color: 'primary.main' }}>
										{farm.renspa}
									</Typography>
								) : (
									<Typography component="span" sx={{ color: 'text.disabled', fontSize: 'data' }}>
										{EMPTY_PARTNER_VALUE}
									</Typography>
								)}
							</TableCell>
							<TableCell sx={{ ...textCellSx, borderRight: 0 }}>
								<Chip
									label={farm.is_active !== false ? 'Activa' : 'Inactiva'}
									size="small"
									color={farm.is_active !== false ? 'success' : 'default'}
									variant="outlined"
									sx={{ height: 20, fontSize: 'min', fontWeight: 600 }}
								/>
							</TableCell>
						</TableRow>
					))}
				</TableBody>
			</SheetGrid>
		</PartnerSection>
	);
}

