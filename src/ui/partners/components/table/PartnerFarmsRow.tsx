import { Box, TableBody, TableCell, TableHead, TableRow } from '@mui/material';
import { SheetGrid } from '@/components/sheet-grid/SheetGrid';
import { useGridCellStyles } from '@/components/sheet-grid/useGridCellStyles';
import { StatusDot } from '@/components/status-tag/StatusTag';
import type { Partner } from '@/core/partners/domain/entities/Partner';
import { EMPTY_PARTNER_VALUE, farmLocationLabel } from '../../utils/partnerFormat';

/** The origin farms of a partner, in the open row under it. */
export default function PartnerFarmsRow({ partner, colSpan }: { partner: Partner; colSpan: number }) {
	const { cellSx, headSx, indexSx, textCellSx, zebraBg } = useGridCellStyles();
	const line = { ...textCellSx, height: 36, fontSize: 'support' } as const;

	return (
		<TableRow>
			<TableCell
				colSpan={colSpan}
				sx={{ ...cellSx, bgcolor: 'background.paper' }}
			>
				<Box sx={{ p: 1.5, maxWidth: 900 }}>
					<SheetGrid minWidth={640}>
						<TableHead>
							<TableRow>
								<TableCell sx={indexSx}>#</TableCell>
								<TableCell sx={headSx}>Campo</TableCell>
								<TableCell sx={headSx}>Ubicación</TableCell>
								<TableCell sx={{ ...headSx, width: 190 }}>RENSPA</TableCell>
								<TableCell sx={{ ...headSx, width: 110 }}>Estado</TableCell>
							</TableRow>
						</TableHead>
						<TableBody>
							{(partner.farms ?? []).map((farm, index) => (
								<TableRow
									key={farm.id ?? index}
									sx={{ bgcolor: index % 2 === 1 ? zebraBg : undefined }}
								>
									<TableCell sx={indexSx}>{index + 1}</TableCell>
									<TableCell sx={{ ...line, fontWeight: 600 }}>{farm.name}</TableCell>
									<TableCell sx={line}>{farmLocationLabel(farm)}</TableCell>
									<TableCell sx={{ ...line, fontVariantNumeric: 'tabular-nums' }}>
										{farm.renspa || EMPTY_PARTNER_VALUE}
									</TableCell>
									<TableCell sx={line}>
										<Box
											component="span"
											sx={{ display: 'inline-flex', alignItems: 'center', gap: 1 }}
										>
											<StatusDot tone={farm.is_active ? 'done' : 'neutral'} />
											{farm.is_active ? 'Activo' : 'Inactivo'}
										</Box>
									</TableCell>
								</TableRow>
							))}
						</TableBody>
					</SheetGrid>
				</Box>
			</TableCell>
		</TableRow>
	);
}
