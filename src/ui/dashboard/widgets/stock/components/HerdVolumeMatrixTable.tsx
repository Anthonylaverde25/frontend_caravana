import {
	Box,
	Table,
	TableBody,
	TableCell,
	TableFooter,
	TableHead,
	TableRow,
	Typography,
	LinearProgress,
	Chip,
	Paper
} from '@mui/material';
import TableContainer from '@/components/sheet-grid/ResponsiveTableContainer';
import { HerdSexBreakdown, HerdCategoryBreakdown } from '../types/herdGraph.types';
import { formatNumber, formatPercent } from '../../../theme/formatters';

export interface SexVolumeMatrixTableProps {
	data: HerdSexBreakdown;
	totalHerdHeads: number;
	accentColor: string;
	lightBgColor?: string;
	borderTone?: string;
	hideOuterHeader?: boolean;
}

export function SexVolumeMatrixTable({
	data,
	totalHerdHeads,
	accentColor,
	lightBgColor = 'rgba(0, 0, 0, 0.03)',
	borderTone = 'divider',
	hideOuterHeader = false
}: SexVolumeMatrixTableProps) {
	return (
		<Paper
			elevation={0}
			sx={{
				borderRadius: '8px',
				border: 1,
				borderColor: 'divider',
				overflow: 'hidden',
				display: 'flex',
				flexDirection: 'column',
				height: '100%',
				bgcolor: 'background.paper'
			}}
		>
			{/* Optional Sex Header Banner */}
			{!hideOuterHeader && (
				<Box
					sx={{
						px: 2.5,
						py: 1.5,
						bgcolor: lightBgColor,
						borderBottom: 1,
						borderColor: borderTone,
						display: 'flex',
						alignItems: 'center',
						justifyContent: 'space-between',
						gap: 1.5
					}}
				>
					<Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25 }}>
						<Box
							sx={{
								width: 10,
								height: 10,
								borderRadius: '50%',
								bgcolor: accentColor
							}}
						/>
						<Typography
							sx={{
								fontSize: 'data',
								fontWeight: 600,
								color: 'text.primary',
								letterSpacing: '0.01em'
							}}
						>
							{data.label}
						</Typography>
					</Box>
					<Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
						<Typography
							sx={{
								fontSize: 'section',
								fontWeight: 600,
								color: accentColor,
								fontVariantNumeric: 'tabular-nums'
							}}
						>
							{formatNumber(data.heads)} <Box component="span" sx={{ fontSize: 'min', fontWeight: 600 }}>cab.</Box>
						</Typography>
						<Chip
							size="small"
							label={`${formatPercent(data.pctOfTotal, 1)} del rodeo`}
							sx={{
								bgcolor: 'background.paper',
								color: 'text.primary',
								fontWeight: 600,
								fontSize: 'min',
								border: 1,
								borderColor: 'divider'
							}}
						/>
					</Box>
				</Box>
			)}

			{/* Matrix Table */}
			<TableContainer phoneLayout="scroll" sx={{ flexGrow: 1 }}>
				<Table size="small" sx={{ '& td, & th': { fontVariantNumeric: 'tabular-nums' } }}>
					<TableHead>
						<TableRow sx={{ bgcolor: 'action.hover' }}>
							<TableCell sx={{ fontWeight: 600, fontSize: 'support', py: 1.25, color: 'text.secondary' }}>
								Categoría
							</TableCell>
							<TableCell align="right" sx={{ fontWeight: 600, fontSize: 'support', py: 1.25, color: 'text.secondary', width: 85 }}>
								Cabezas
							</TableCell>
							<TableCell sx={{ fontWeight: 600, fontSize: 'support', py: 1.25, color: 'text.secondary', minWidth: 120 }}>
								Volumen en sexo
							</TableCell>
							<TableCell align="right" sx={{ fontWeight: 600, fontSize: 'support', py: 1.25, color: 'text.secondary', width: 75 }}>
								% Rodeo
							</TableCell>
						</TableRow>
					</TableHead>
					<TableBody>
						{data.categories.map((cat: HerdCategoryBreakdown) => (
							<TableRow
								key={cat.id}
								hover
								sx={{
									'&:last-child td': { borderBottom: 0 },
									transition: 'background-color 0.15s ease'
								}}
							>
								{/* Categoría */}
								<TableCell sx={{ py: 1.25 }}>
									<Typography sx={{ fontSize: 'data', fontWeight: 600, color: 'text.primary' }}>
										{cat.label}
									</Typography>
									{cat.description && (
										<Typography sx={{ fontSize: 'min', color: 'text.secondary', mt: 0.25 }}>
											{cat.description}
										</Typography>
									)}
								</TableCell>

								{/* Cabezas */}
								<TableCell align="right" sx={{ py: 1.25 }}>
									<Typography sx={{ fontSize: 'data', fontWeight: 600, color: 'text.primary' }}>
										{formatNumber(cat.heads)}
									</Typography>
								</TableCell>

								{/* Barra de Volumen en Sexo */}
								<TableCell sx={{ py: 1.25 }}>
									<Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25 }}>
										<LinearProgress
											variant="determinate"
											value={cat.pctOfSex}
											sx={{
												flexGrow: 1,
												height: 8,
												borderRadius: 4,
												bgcolor: 'action.hover',
												'& .MuiLinearProgress-bar': {
													bgcolor: cat.color,
													borderRadius: 4
												}
											}}
										/>
										<Typography
											sx={{
												fontSize: 'support',
												fontWeight: 600,
												color: 'text.primary',
												minWidth: 42,
												textAlign: 'right'
											}}
										>
											{formatPercent(cat.pctOfSex, 1)}
										</Typography>
									</Box>
								</TableCell>

								{/* % del Rodeo */}
								<TableCell align="right" sx={{ py: 1.25 }}>
									<Typography sx={{ fontSize: 'support', fontWeight: 600, color: 'text.secondary' }}>
										{formatPercent(cat.pctOfTotal, 1)}
									</Typography>
								</TableCell>
							</TableRow>
						))}
					</TableBody>
					<TableFooter>
						<TableRow sx={{ bgcolor: 'action.hover' }}>
							<TableCell sx={{ py: 1.25, fontWeight: 600, fontSize: 'data', color: 'text.primary' }}>
								Total {data.sex === 'H' ? 'Hembras' : 'Machos'}
							</TableCell>
							<TableCell align="right" sx={{ py: 1.25, fontWeight: 600, fontSize: 'data', color: accentColor }}>
								{formatNumber(data.heads)}
							</TableCell>
							<TableCell sx={{ py: 1.25, fontWeight: 600, fontSize: 'data', color: 'text.secondary' }}>
								100% de {data.sex === 'H' ? 'hembras' : 'machos'}
							</TableCell>
							<TableCell align="right" sx={{ py: 1.25, fontWeight: 600, fontSize: 'data', color: accentColor }}>
								{formatPercent(data.pctOfTotal, 1)}
							</TableCell>
						</TableRow>
					</TableFooter>
				</Table>
			</TableContainer>
		</Paper>
	);
}
