import { Box, Link, Stack, TableBody, TableCell, TableHead, TableRow, Typography } from '@mui/material';
import { Link as RouterLink } from 'react-router';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import { ItemDetail } from '@/core/items/domain/entities/Item';
import { formatCuit } from '@/core/shared/domain/cuit';
import { formatQuantity } from '@/core/items/domain/rules/presentationName';
import { formatDate, formatMoney } from '@/core/stock/domain/rules/quantityFormat';
import { SheetGrid } from '@/components/sheet-grid/SheetGrid';
import { SheetGridEmptyRow } from '@/components/sheet-grid/SheetGridEmptyRow';
import { useGridCellStyles } from '@/components/sheet-grid/useGridCellStyles';
import SemenProfileCard from '@/ui/semen/components/profile/SemenProfileCard';
import ItemProfile from './ItemProfile';
import ItemKpiRow from './ItemKpiRow';
import ItemSection, { ItemSectionAction } from './ItemSection';

interface ItemSummaryTabProps {
	item: ItemDetail;
	onAddPresentation: () => void;
	onEditProviders: () => void;
	onShowPresentations: () => void;
	onShowProviders: () => void;
}

/**
 * The "General" summary sheet of an item (mirrors PartnerSummaryTab): left aside profile
 * paired with hairline-separated KPIs, commercial presentations, linked providers, and semen profile.
 */
export default function ItemSummaryTab({
	item,
	onAddPresentation,
	onEditProviders,
	onShowPresentations,
	onShowProviders
}: ItemSummaryTabProps) {
	const { headSx, indexSx, textCellSx, zebraBg } = useGridCellStyles();
	const symbol = item.unit?.symbol ?? '';

	return (
		<Box sx={{ flex: 1, display: 'flex', flexWrap: 'wrap', alignItems: 'stretch', bgcolor: 'background.paper' }}>
			<ItemProfile
				item={item}
				onEditProviders={onEditProviders}
				onShowProviders={onShowProviders}
			/>

			<Box sx={{ flex: '999 1 560px', minWidth: 0, '& > * + *': { borderTop: 1, borderColor: 'divider' } }}>
				<ItemKpiRow item={item} />

				{item.semenProfile && (
					<ItemSection title="Ficha del semen">
						<SemenProfileCard itemId={item.id} profile={item.semenProfile} />
					</ItemSection>
				)}

				<ItemSection
					title="Presentaciones comerciales"
					actions={
						<Stack direction="row" spacing={2} alignItems="center">
							{item.presentations.length > 5 && (
								<ItemSectionAction
									label={`Ver todas (${item.presentations.length})`}
									icon={null}
									onClick={onShowPresentations}
								/>
							)}
							<ItemSectionAction
								label="Agregar presentación"
								disabled={!item.isActive}
								onClick={onAddPresentation}
							/>
						</Stack>
					}
				>
					<SheetGrid minWidth={520}>
						<TableHead>
							<TableRow>
								<TableCell sx={indexSx}>#</TableCell>
								<TableCell sx={headSx}>Nombre</TableCell>
								<TableCell sx={{ ...headSx, width: 160 }} align="right">Contiene</TableCell>
								<TableCell sx={{ ...headSx, width: 110, borderRight: 0 }}>Estado</TableCell>
							</TableRow>
						</TableHead>
						<TableBody>
							{item.presentations.length === 0 && (
								<SheetGridEmptyRow colSpan={4}>
									Sin presentaciones: se carga directamente en {symbol || 'su unidad'}.
								</SheetGridEmptyRow>
							)}
							{item.presentations.slice(0, 5).map((p, index) => {
								const muted = p.isActive ? {} : { color: 'text.disabled' };
								return (
									<TableRow key={p.id} hover sx={{ bgcolor: index % 2 === 1 ? zebraBg : undefined }}>
										<TableCell sx={indexSx}>{index + 1}</TableCell>
										<TableCell sx={{ ...textCellSx, fontWeight: 600, ...muted }}>{p.name}</TableCell>
										<TableCell sx={{ ...textCellSx, ...muted }} align="right">
											{formatQuantity(p.factorToItemUnit)} {symbol}
										</TableCell>
										<TableCell sx={{ ...textCellSx, ...muted, borderRight: 0 }}>
											{p.isActive ? 'Activa' : 'Desactivada'}
										</TableCell>
									</TableRow>
								);
							})}
						</TableBody>
					</SheetGrid>
				</ItemSection>

				<ItemSection
					title="Proveedores que lo venden"
					actions={
						<Stack direction="row" spacing={2} alignItems="center">
							{item.providers.length > 5 && (
								<ItemSectionAction
									label={`Ver todos (${item.providers.length})`}
									icon={null}
									onClick={onShowProviders}
								/>
							)}
							<ItemSectionAction label="Editar proveedores" icon="edit" onClick={onEditProviders} />
						</Stack>
					}
				>
					<SheetGrid minWidth={680}>
						<TableHead>
							<TableRow>
								<TableCell sx={indexSx}>#</TableCell>
								<TableCell sx={headSx}>Proveedor</TableCell>
								<TableCell sx={{ ...headSx, width: 140 }}>CUIT</TableCell>
								<TableCell sx={{ ...headSx, width: 100 }} align="center">Preferido</TableCell>
								<TableCell sx={{ ...headSx, width: 260, borderRight: 0 }}>Última compra</TableCell>
							</TableRow>
						</TableHead>
						<TableBody>
							{item.providers.length === 0 && (
								<SheetGridEmptyRow colSpan={5}>Todavía no hay proveedores vinculados.</SheetGridEmptyRow>
							)}
							{item.providers.slice(0, 5).map((p, index) => (
								<TableRow key={p.providerId} hover sx={{ bgcolor: index % 2 === 1 ? zebraBg : undefined }}>
									<TableCell sx={indexSx}>{index + 1}</TableCell>
									<TableCell sx={{ ...textCellSx, fontWeight: 600 }}>{p.name}</TableCell>
									<TableCell sx={{ ...textCellSx, fontVariantNumeric: 'tabular-nums' }}>{formatCuit(p.cuit)}</TableCell>
									<TableCell sx={{ ...textCellSx, color: 'warning.main' }} align="center">
										{p.isPreferred ? <FuseSvgIcon size={18}>heroicons-solid:star</FuseSvgIcon> : ''}
									</TableCell>
									<TableCell sx={{ ...textCellSx, fontSize: 'data', borderRight: 0 }}>
										{p.lastPurchase ? (
											<>
												{formatDate(p.lastPurchase.issuedAt)} · {formatMoney(p.lastPurchase.unitPrice)} por{' '}
												{p.lastPurchase.inputLabel} ·{' '}
												<Link
													component={RouterLink}
													to={`/fiscal-documents/${p.lastPurchase.fiscalDocumentId}`}
													onClick={(e) => e.stopPropagation()}
												>
													{p.lastPurchase.label}
												</Link>
											</>
										) : (
											<Typography component="span" variant="body2" color="text.disabled">
												Sin compras cargadas
											</Typography>
										)}
									</TableCell>
								</TableRow>
							))}
						</TableBody>
					</SheetGrid>
				</ItemSection>
			</Box>
		</Box>
	);
}

