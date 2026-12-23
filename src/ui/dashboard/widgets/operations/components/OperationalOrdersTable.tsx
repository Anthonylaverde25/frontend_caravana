import { useState } from 'react';
import {
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableRow,
	Typography,
	Box,
	Button
} from '@mui/material';
import TableContainer from '@/components/sheet-grid/ResponsiveTableContainer';
import { alpha } from '@mui/material/styles';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import { useNavigate } from 'react-router';
import { OperationalCategoryKey, OperationalOrderItem } from '../../../types/operationalKpis.types';
import { DASHBOARD_COLORS } from '../../../theme/dashboardTokens';
import { formatNumber } from '../../../theme/formatters';

const INITIAL_VISIBLE_ROWS = 6;

const CATEGORY_TONE: Record<OperationalCategoryKey, string> = {
	entry_orders: DASHBOARD_COLORS.accent,
	transfer_orders: DASHBOARD_COLORS.info,
	weaning_orders: DASHBOARD_COLORS.neutralDark,
	birth_orders: DASHBOARD_COLORS.ochre
};

export interface DisplayOrderItem extends OperationalOrderItem {
	categoryKey: OperationalCategoryKey;
	categoryTitle: string;
	templateCode: string;
	color: string;
}

interface OperationalOrdersTableProps {
	items: DisplayOrderItem[];
	totalCount?: number;
}

function formatDateDisplay(raw?: string | null): string {
	if (!raw) return '—';

	const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(raw);

	return match ? `${match[3]}/${match[2]}/${match[1]}` : raw;
}

export function OperationalOrdersTable({ items, totalCount }: OperationalOrdersTableProps) {
	const navigate = useNavigate();
	const [expanded, setExpanded] = useState(false);

	const getRouteForCategory = (key: OperationalCategoryKey) => {
		switch (key) {
			case 'entry_orders':
				return '/entry-orders';
			case 'transfer_orders':
				return '/transfer-orders';
			case 'weaning_orders':
				return '/weaning-orders';
			case 'birth_orders':
				return '/birth-orders';
		}
	};

	if (items.length === 0) {
		return (
			<Box sx={{ py: 4.5, textAlign: 'center' }}>
				<FuseSvgIcon
					size={26}
					sx={{ color: 'text.disabled', mb: 0.75 }}
				>
					heroicons-outline:check-circle
				</FuseSvgIcon>
				<Typography sx={{ fontSize: '0.84rem', fontWeight: 600, color: 'text.secondary' }}>
					No hay órdenes pendientes en esta categoría
				</Typography>
				<Typography sx={{ fontSize: '0.73rem', color: 'text.disabled', mt: 0.25 }}>
					Todas las tareas programadas se encuentran ejecutadas o cerradas.
				</Typography>
			</Box>
		);
	}

	const visibleItems = expanded ? items : items.slice(0, INITIAL_VISIBLE_ROWS);
	const hiddenCount = Math.max(0, items.length - visibleItems.length);

	return (
		<Box>
			<TableContainer sx={{ overflowX: 'auto' }}>
				<Table
					size="small"
					sx={{ tableLayout: 'fixed', minWidth: 700 }}
				>
					<TableHead>
						<TableRow
							sx={{
								'& th': {
									fontSize: '0.71875rem',
									fontWeight: 600,
									color: 'text.secondary',
									bgcolor: 'background.paper',
									py: 1,
									borderBottom: 1,
									borderColor: 'divider',
									whiteSpace: 'nowrap'
								}
							}}
						>
							<TableCell sx={{ width: 172, pl: 2.25 }}>Código</TableCell>
							<TableCell sx={{ width: 88 }}>Tipo</TableCell>
							<TableCell>Destino / Proveedor</TableCell>
							<TableCell
								align="right"
								sx={{ width: 92, pr: 3 }}
							>
								Cabezas
							</TableCell>
							<TableCell sx={{ width: 108 }}>Fecha</TableCell>
							<TableCell sx={{ width: 142 }}>Estado</TableCell>
							<TableCell
								align="right"
								sx={{ width: 42, pr: 2 }}
							/>
						</TableRow>
					</TableHead>
					<TableBody>
						{visibleItems.map((item) => {
							const detail =
								item.provider_name ??
								item.batch_name ??
								item.target_batch_name ??
								(item.weaning_type ? `Destete ${item.weaning_type}` : 'Establecimiento');

							const route = getRouteForCategory(item.categoryKey);
							const toneColor = CATEGORY_TONE[item.categoryKey] ?? DASHBOARD_COLORS.neutralDark;

							return (
								<TableRow
									key={`${item.categoryKey}_${item.id}`}
									hover
									onClick={() => navigate(route)}
									sx={{
										cursor: 'pointer',
										'& td': {
											fontSize: '0.8125rem',
											py: 1.05,
											borderColor: (theme) =>
												theme.palette.mode === 'dark'
													? 'rgba(255,255,255,0.06)'
													: 'rgba(15,23,42,0.06)'
										},
										'&:last-child td': { borderBottom: 0 },
										'&:hover .row-chevron': { color: 'primary.main', transform: 'translateX(2px)' }
									}}
								>
									<TableCell
										title={item.code}
										sx={{
											pl: 2.25,
											pr: 1.5,
											fontFamily: 'monospace',
											fontWeight: 700,
											fontSize: '0.76rem !important',
											color: 'text.primary',
											whiteSpace: 'nowrap',
											overflow: 'hidden',
											textOverflow: 'ellipsis'
										}}
									>
										{item.code}
									</TableCell>
									<TableCell>
										<Box
											component="span"
											sx={{
												display: 'inline-flex',
												alignItems: 'center',
												px: 0.75,
												py: 0.1875,
												borderRadius: '3px',
												fontSize: '0.6875rem',
												fontWeight: 700,
												color: toneColor,
												bgcolor: alpha(toneColor, 0.1),
												border: `1px solid ${alpha(toneColor, 0.25)}`,
												lineHeight: 1.3
											}}
										>
											{item.templateCode}
										</Box>
									</TableCell>
									<TableCell
										title={detail}
										sx={{
											overflow: 'hidden',
											textOverflow: 'ellipsis',
											whiteSpace: 'nowrap',
											color: 'text.primary'
										}}
									>
										{detail}
									</TableCell>
									<TableCell
										align="right"
										sx={{
											pr: 3,
											fontWeight: 600,
											fontVariantNumeric: 'tabular-nums',
											color: 'text.primary'
										}}
									>
										{formatNumber(item.planned_heads)}
									</TableCell>
									<TableCell
										sx={{
											color: 'text.secondary',
											fontSize: '0.75rem !important',
											fontVariantNumeric: 'tabular-nums',
											whiteSpace: 'nowrap'
										}}
									>
										{formatDateDisplay(item.date)}
									</TableCell>
									<TableCell>
										<Box
											component="span"
											sx={{
												display: 'inline-flex',
												alignItems: 'center',
												px: 0.75,
												py: 0.1875,
												borderRadius: '3px',
												border: 1,
												borderColor: 'divider',
												fontSize: '0.7rem',
												fontWeight: 500,
												color: 'text.secondary',
												whiteSpace: 'nowrap',
												lineHeight: 1.3
											}}
										>
											{item.status_label || item.status}
										</Box>
									</TableCell>
									<TableCell
										align="right"
										sx={{ pr: 2 }}
									>
										<FuseSvgIcon
											className="row-chevron"
											size={15}
											sx={{
												color: 'text.disabled',
												transition: 'color 120ms ease, transform 120ms ease',
												verticalAlign: 'middle'
											}}
										>
											heroicons-outline:arrow-right
										</FuseSvgIcon>
									</TableCell>
								</TableRow>
							);
						})}
					</TableBody>
				</Table>
			</TableContainer>

			{(items.length > INITIAL_VISIBLE_ROWS || (totalCount !== undefined && totalCount > items.length)) && (
				<Box
					sx={{
						px: 2.25,
						py: 1,
						borderTop: 1,
						borderColor: 'divider',
						display: 'flex',
						alignItems: 'center',
						justifyContent: 'space-between',
						bgcolor: (theme) =>
							theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.015)' : 'rgba(15,23,42,0.012)'
					}}
				>
					<Typography sx={{ fontSize: '0.73rem', color: 'text.secondary', fontVariantNumeric: 'tabular-nums' }}>
						{totalCount !== undefined && totalCount > items.length
							? `Mostrando ${visibleItems.length} recientes de ${totalCount} pendientes`
							: expanded
								? `Mostrando las ${items.length} órdenes pendientes`
								: `Mostrando ${visibleItems.length} de ${items.length} órdenes pendientes`}
					</Typography>
					{items.length > INITIAL_VISIBLE_ROWS && (
						<Button
							size="small"
							variant="text"
							onClick={() => setExpanded((prev) => !prev)}
							sx={{
								textTransform: 'none',
								fontSize: '0.75rem',
								fontWeight: 600,
								minWidth: 0,
								px: 1,
								py: 0.25,
								color: 'primary.main'
							}}
						>
							{expanded ? 'Mostrar menos' : `Ver ${hiddenCount} más`}
						</Button>
					)}
				</Box>
			)}
		</Box>
	);
}
