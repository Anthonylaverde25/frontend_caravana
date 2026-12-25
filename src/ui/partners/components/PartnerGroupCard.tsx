import React from 'react';
import {
	Paper,
	Stack,
	Box,
	Typography,
	Chip,
	Button,
	IconButton,
	Tooltip,
	Table,
	TableHead,
	TableRow,
	TableCell,
	TableBody,
	Checkbox,
	useTheme,
	alpha
} from '@mui/material';
import TableContainer from '@/components/sheet-grid/ResponsiveTableContainer';
import { formatCuit } from '@/core/shared/domain/cuit';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';

interface PartnerGroupCardProps {
	partner: any;
	isSelected: boolean;
	onToggleSelect: (id: number) => void;
	onOpen?: (partner: any) => void;
	onAddFarm: (partnerId: number) => void;
	onViewDetails: (partnerId: number) => void;
	onEdit: (partner: any) => void;
}

/**
 * PartnerGroupCard
 * Canonical panel card representing a Partner and its associated Farms.
 * Replaces the nested accordion with an open, elegant, full-width section card.
 */
export function PartnerGroupCard({
	partner,
	isSelected,
	onToggleSelect,
	onOpen,
	onAddFarm,
	onViewDetails,
	onEdit
}: PartnerGroupCardProps) {
	const theme = useTheme();
	const isDark = theme.palette.mode === 'dark';
	const headerBg = theme.palette.background.default;
	const zebraBg = alpha(theme.palette.text.primary, 0.02);
	const headerBorder = theme.palette.divider;
	const bodyBorder = theme.palette.divider;
	const active = theme.palette.primary.main;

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

	const farms = partner.farms || [];

	return (
		<Paper
			elevation={0}
			sx={{
				border: 1,
				borderColor: 'divider',
				borderRadius: '8px',
				overflow: 'hidden',
				bgcolor: 'background.paper',
				mb: 3
			}}
		>
			{/* Partner Header */}
			<Stack
				direction={{ xs: 'column', md: 'row' }}
				alignItems={{ xs: 'flex-start', md: 'center' }}
				justifyContent="space-between"
				spacing={1.5}
				onClick={() => onOpen?.(partner)}
				sx={{
					px: 2.5,
					py: 1.5,
					cursor: onOpen ? 'pointer' : undefined,
					borderBottom: '2px solid',
					borderColor: isDark ? alpha(active, 0.55) : alpha(active, 0.35),
					bgcolor: 'primary.soft'
				}}
			>
				<Stack direction="row" spacing={1.5} alignItems="center">
					<Checkbox
						size="small"
						checked={isSelected}
						onClick={(e) => e.stopPropagation()}
						onChange={() => onToggleSelect(partner.id)}
						sx={{ p: 0.5 }}
					/>
					<Box
						sx={{
							display: 'flex',
							alignItems: 'center',
							justifyContent: 'center',
							width: 34,
							height: 34,
							borderRadius: '8px',
							bgcolor: active,
							color: 'primary.contrastText',
							flexShrink: 0,
							boxShadow: '0 2px 6px rgba(0,0,0,0.15)'
						}}
					>
						<FuseSvgIcon size={18}>heroicons-outline:building-storefront</FuseSvgIcon>
					</Box>
					<Box>
						<Typography variant="subtitle1" sx={{ fontWeight: 600, color: 'text.primary', lineHeight: 1.2 }}>
							{partner.name}
							{partner.commercial_name && (
								<Typography
									component="span"
									sx={{ ml: 1, color: 'text.secondary', fontSize: 'support', fontWeight: 500 }}
								>
									({partner.commercial_name})
								</Typography>
							)}
						</Typography>
						<Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 500 }}>
							<Box component="span" sx={{ fontVariantNumeric: 'tabular-nums', fontWeight: 600, color: 'primary.main' }}>
								CUIT: {formatCuit(partner.cuit)}
							</Box>
							{partner.default_contact ? ` • ${partner.getContactInfo()}` : ''}
						</Typography>
					</Box>
				</Stack>

				<Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" useFlexGap onClick={(e) => e.stopPropagation()}>
					<Chip
						size="small"
						variant="outlined"
						label={`${farms.length} ${farms.length === 1 ? 'granja' : 'granjas'}`}
						sx={{ fontSize: 'min', height: 24, fontWeight: 600, bgcolor: 'background.paper' }}
					/>

					<Chip
						label={partner.is_active ? 'Activo' : 'Inactivo'}
						color={partner.is_active ? 'success' : 'default'}
						size="small"
						variant="outlined"
						sx={{ fontWeight: 600, fontSize: 'min', height: 24 }}
					/>

					<Button
						size="small"
						variant="outlined"
						startIcon={<FuseSvgIcon size={15}>heroicons-outline:plus</FuseSvgIcon>}
						onClick={() => onAddFarm(partner.id)}
						sx={{ height: 28, textTransform: 'none', fontWeight: 600, fontSize: 'min', borderRadius: '6px' }}
					>
						Añadir Granja
					</Button>

					<Tooltip title="Editar datos">
						<IconButton size="small" onClick={() => onEdit(partner)} sx={{ height: 28, width: 28 }}>
							<FuseSvgIcon size={16}>heroicons-outline:pencil-square</FuseSvgIcon>
						</IconButton>
					</Tooltip>

					<Tooltip title="Ver ficha completa">
						<IconButton
							size="small"
							color="primary"
							onClick={() => onViewDetails(partner.id)}
							sx={{ height: 28, width: 28 }}
						>
							<FuseSvgIcon size={16}>heroicons-outline:eye</FuseSvgIcon>
						</IconButton>
					</Tooltip>
				</Stack>
			</Stack>

			{/* Table of Associated Farms */}
			<TableContainer>
				<Table stickyHeader size="small" sx={{ borderCollapse: 'collapse' }}>
					<TableHead>
						<TableRow>
							<TableCell sx={{ ...headerCellStyle, width: 50, textAlign: 'center' }}>#</TableCell>
							<TableCell sx={{ ...headerCellStyle, minWidth: 220 }}>Establecimiento / Granja</TableCell>
							<TableCell sx={{ ...headerCellStyle, minWidth: 200 }}>Ubicación</TableCell>
							<TableCell sx={{ ...headerCellStyle, minWidth: 160 }}>RENSPA</TableCell>
							<TableCell sx={{ ...headerCellStyle, minWidth: 120, borderRight: 0, textAlign: 'center' }}>
								Estado
							</TableCell>
						</TableRow>
					</TableHead>
					<TableBody>
						{farms.length === 0 ? (
							<TableRow>
								<TableCell colSpan={5} sx={{ textAlign: 'center', py: 3, color: 'text.secondary' }}>
									Todavía no tiene establecimientos registrados.
									<Button
										size="small"
										variant="text"
										onClick={() => onAddFarm(partner.id)}
										sx={{ ml: 1, textTransform: 'none', fontWeight: 600, color: 'primary.main' }}
									>
										Registrar primer establecimiento
									</Button>
								</TableCell>
							</TableRow>
						) : (
							farms.map((farm: any, index: number) => {
								const rowBg = index % 2 === 1 ? zebraBg : 'inherit';
								return (
									<TableRow key={farm.id || index} hover sx={{ bgcolor: rowBg }}>
										<TableCell
											sx={{
												...bodyCellStyle,
												textAlign: 'center',
												color: 'text.secondary',
												fontSize: 'data',
												fontWeight: 600
											}}
										>
											{index + 1}
										</TableCell>
										<TableCell sx={bodyCellStyle}>
											<Typography variant="body2" sx={{ fontWeight: 600, color: 'text.primary', fontSize: 'support' }}>
												{farm.name}
											</Typography>
										</TableCell>
										<TableCell sx={{ ...bodyCellStyle, fontSize: 'data', color: 'text.secondary' }}>
											{farm.location || 'Sin ubicación'}
										</TableCell>
										<TableCell sx={bodyCellStyle}>
											{farm.renspa ? (
												<Typography sx={{ fontVariantNumeric: 'tabular-nums', fontWeight: 600, fontSize: 'support', color: 'primary.main' }}>
													{farm.renspa}
												</Typography>
											) : (
												<Typography variant="caption" sx={{ color: 'text.disabled' }}>No asignado</Typography>
											)}
										</TableCell>
										<TableCell sx={{ ...bodyCellStyle, borderRight: 0, textAlign: 'center' }}>
											<Chip
												label={farm.is_active ? 'Activa' : 'Inactiva'}
												size="small"
												color={farm.is_active ? 'success' : 'default'}
												variant="outlined"
												sx={{ fontWeight: 600, fontSize: 'min', height: 22 }}
											/>
										</TableCell>
									</TableRow>
								);
							})
						)}
					</TableBody>
				</Table>
			</TableContainer>
		</Paper>
	);
}

export default PartnerGroupCard;
