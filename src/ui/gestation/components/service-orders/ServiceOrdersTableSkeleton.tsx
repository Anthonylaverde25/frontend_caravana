import {
	Skeleton,
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableRow,
	alpha, useTheme
} from '@mui/material';
import TableContainer from '@/components/sheet-grid/ResponsiveTableContainer';

interface ServiceOrdersTableSkeletonProps {
	rowCount?: number;
}

export function ServiceOrdersTableSkeleton({ rowCount = 5 }: ServiceOrdersTableSkeletonProps) {
	const theme = useTheme();
	const headerBg = theme.palette.background.default;
	const zebraBg = alpha(theme.palette.text.primary, 0.02);
	const headerBorder = theme.palette.divider;
	const bodyBorder = theme.palette.divider;

	const headerCellStyle = {
		py: 1.2,
		px: 1.5,
		fontSize: 'support',
		fontWeight: 600,
		color: 'text.secondary',
		borderBottom: '1px solid',
		borderRight: '1px solid',
		borderColor: headerBorder,
		whiteSpace: 'nowrap' as const,
		bgcolor: headerBg
	};

	const bodyCellStyle = {
		px: 1.5,
		py: 1.1,
		borderRight: '1px solid',
		borderBottom: '1px solid',
		borderColor: bodyBorder
	};

	return (
		<TableContainer>
			<Table
				size="small"
				sx={{ borderCollapse: 'collapse', minWidth: { xs: 0, sm: 900 } }}
			>
				<TableHead>
					<TableRow>
						<TableCell sx={{ ...headerCellStyle, minWidth: 140 }}>Código</TableCell>
						<TableCell sx={{ ...headerCellStyle, minWidth: 180 }}>Lote</TableCell>
						<TableCell sx={{ ...headerCellStyle, minWidth: 110 }}>Toros</TableCell>
						<TableCell sx={{ ...headerCellStyle, minWidth: 120 }}>Vientres</TableCell>
						<TableCell sx={{ ...headerCellStyle, minWidth: 140 }}>Fecha Planificada</TableCell>
						<TableCell sx={{ ...headerCellStyle, minWidth: 130 }}>Estado</TableCell>
						<TableCell
							align="right"
							sx={{ ...headerCellStyle, minWidth: 130, borderRight: 0, textAlign: 'right' }}
						>
							Acciones
						</TableCell>
					</TableRow>
				</TableHead>
				<TableBody>
					{Array.from({ length: rowCount }).map((_, index) => {
						const rowBg = index % 2 === 1 ? zebraBg : 'inherit';

						return (
							<TableRow
								key={index}
								sx={{ bgcolor: rowBg }}
							>
								<TableCell sx={bodyCellStyle}>
									<Skeleton
										variant="text"
										width={85}
										height={22}
									/>
								</TableCell>
								<TableCell sx={bodyCellStyle}>
									<Skeleton
										variant="text"
										width={130}
										height={22}
									/>
								</TableCell>
								<TableCell sx={bodyCellStyle}>
									<Skeleton
										variant="rounded"
										width={60}
										height={20}
										sx={{ borderRadius: '4px' }}
									/>
								</TableCell>
								<TableCell sx={bodyCellStyle}>
									<Skeleton
										variant="rounded"
										width={75}
										height={20}
										sx={{ borderRadius: '4px' }}
									/>
								</TableCell>
								<TableCell sx={bodyCellStyle}>
									<Skeleton
										variant="text"
										width={80}
										height={22}
									/>
								</TableCell>
								<TableCell sx={bodyCellStyle}>
									<Skeleton
										variant="rounded"
										width={85}
										height={20}
										sx={{ borderRadius: '4px' }}
									/>
								</TableCell>
								<TableCell
									align="right"
									sx={{ ...bodyCellStyle, borderRight: 0 }}
								>
									<Skeleton
										variant="rounded"
										width={100}
										height={24}
										sx={{ ml: 'auto', borderRadius: '4px' }}
									/>
								</TableCell>
							</TableRow>
						);
					})}
				</TableBody>
			</Table>
		</TableContainer>
	);
}

export default ServiceOrdersTableSkeleton;
