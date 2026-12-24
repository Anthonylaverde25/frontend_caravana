import React from 'react';
import {
	Box,
	Button,
	Paper,
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableRow,
	Typography
} from '@mui/material';
import TableContainer from '@/components/sheet-grid/ResponsiveTableContainer';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import { formatDate, useTransferOrderTableStyles } from '@/ui/transfer-orders/components/transferOrderFormat';
import { KIND_LABELS, PendingOrderKind, PendingOrderRow } from '../pendingOrders';

interface PendingOrdersTableProps {
	rows: PendingOrderRow[];
	onOpen: (row: PendingOrderRow) => void;
}

const KIND_ICONS: Record<PendingOrderKind, string> = {
	ENTRY: 'heroicons-outline:arrow-down-tray',
	EXIT: 'heroicons-outline:arrow-up-tray',
	TRANSFER: 'heroicons-outline:arrows-right-left',
	SERVICE: 'heroicons-outline:heart',
	BIRTH: 'heroicons-outline:sparkles',
	WEANING: 'heroicons-outline:scissors'
};

/**
 * The orders waiting for the field, read left to right: what it is, with whom, when, and what is
 * left to do. A row opens the order where it is worked (its own tray, with the order in the drawer).
 */
export const PendingOrdersTable: React.FC<PendingOrdersTableProps> = ({ rows, onOpen }) => {
	const { headerCell, bodyCell, primaryText, captionText, zebraBg } = useTransferOrderTableStyles();

	return (
		<Paper
			elevation={0}
			sx={{
				border: 1,
				borderColor: 'divider',
				borderRadius: '4px',
				overflow: 'hidden',
				bgcolor: 'background.paper'
			}}
		>
			<TableContainer sx={{ maxHeight: 'calc(var(--page-height, 100vh) - 300px)' }}>
				<Table
					stickyHeader
					size="small"
					sx={{ minWidth: 860, borderCollapse: 'collapse' }}
				>
					<TableHead>
						<TableRow>
							<TableCell sx={{ ...headerCell, width: 44, textAlign: 'center' }}>#</TableCell>
							<TableCell sx={{ ...headerCell, minWidth: 170 }}>Orden</TableCell>
							<TableCell sx={{ ...headerCell, minWidth: 210 }}>Con quién / dónde</TableCell>
							<TableCell sx={{ ...headerCell, minWidth: 150 }}>Responsable</TableCell>
							<TableCell sx={{ ...headerCell, width: 100 }}>Fecha</TableCell>
							<TableCell sx={{ ...headerCell, minWidth: 210 }}>Qué falta</TableCell>
							<TableCell sx={{ ...headerCell, width: 110, borderRight: 0 }} />
						</TableRow>
					</TableHead>
					<TableBody>
						{rows.map((row, index) => (
							<TableRow
								key={row.key}
								hover
								onClick={() => onOpen(row)}
								sx={{
									cursor: 'pointer',
									bgcolor: index % 2 === 1 ? zebraBg : 'inherit'
								}}
							>
								<TableCell
									sx={{
										...bodyCell,
										textAlign: 'center',
										color: 'text.secondary',
										fontSize: 'data',
										fontWeight: 600
									}}
								>
									{index + 1}
								</TableCell>
								<TableCell sx={bodyCell}>
									<Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
										<FuseSvgIcon
											size={16}
											color="action"
										>
											{KIND_ICONS[row.kind]}
										</FuseSvgIcon>
										<Box>
											<Typography
												sx={{
													fontVariantNumeric: 'tabular-nums',
													fontWeight: 600,
													color: 'primary.main',
													fontSize: 'data',
													lineHeight: 1.1
												}}
											>
												{row.code}
											</Typography>
											<Typography
												variant="caption"
												sx={captionText}
											>
												{KIND_LABELS[row.kind]} · {row.statusLabel}
											</Typography>
										</Box>
									</Box>
								</TableCell>
								<TableCell sx={bodyCell}>
									<Typography sx={primaryText}>{row.counterpart}</Typography>
								</TableCell>
								<TableCell sx={bodyCell}>
									{row.responsableLabel ? (
										<Typography sx={{ ...primaryText, fontWeight: 600 }}>
											{row.responsableLabel}
										</Typography>
									) : (
										<Typography
											variant="body2"
											sx={{ color: 'text.disabled', fontStyle: 'italic', fontSize: 'support' }}
										>
											Sin asignar
										</Typography>
									)}
								</TableCell>
								<TableCell sx={bodyCell}>{formatDate(row.date)}</TableCell>
								<TableCell sx={bodyCell}>
									<Typography sx={primaryText}>{row.todo}</Typography>
								</TableCell>
								<TableCell sx={{ ...bodyCell, borderRight: 0, textAlign: 'right' }}>
									<Button
										size="small"
										variant="outlined"
										onClick={(event) => {
											event.stopPropagation();
											onOpen(row);
										}}
										sx={{
											textTransform: 'none',
											fontWeight: 600,
											borderRadius: '6px',
											py: 0.25
										}}
									>
										Abrir
									</Button>
								</TableCell>
							</TableRow>
						))}
					</TableBody>
				</Table>
			</TableContainer>
		</Paper>
	);
};

export default PendingOrdersTable;
