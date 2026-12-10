import { Box, Typography } from '@mui/material';
import { DashboardBoard } from '../../types/dashboard.types';
import { BATCH_TYPE_SCOPE_OPTIONS } from '../../registry/boardTemplates';
import { DASHBOARD_COLORS } from '../../theme/dashboardTokens';

interface BoardHeaderProps {
	board: DashboardBoard;
	isCustomized?: boolean;
}

/** Compact editorial scope strip above the widget grid (board actions live in HomeViewHeader). */
export function BoardHeader({ board, isCustomized }: BoardHeaderProps) {
	const batchType =
		BATCH_TYPE_SCOPE_OPTIONS.find((o) => o.value === board.scope.batchTypeCode)?.label ?? 'Todos los tipos de lote';

	return (
		<Box
			sx={{
				display: 'flex',
				alignItems: 'center',
				justifyContent: 'space-between',
				flexWrap: 'wrap',
				gap: 1.5,
				pb: 0.25
			}}
		>
			<Box
				sx={{
					display: 'inline-flex',
					alignItems: 'center',
					flexWrap: 'wrap',
					gap: 1,
					fontSize: '0.78125rem',
					color: 'text.secondary'
				}}
			>
				<Typography
					component="span"
					sx={{ fontSize: 'inherit', fontWeight: 600, color: 'text.primary', fontVariantNumeric: 'tabular-nums' }}
				>
					{`Campaña ${board.scope.campaign}`}
				</Typography>
				<Box
					component="span"
					aria-hidden
					sx={{ color: 'text.disabled' }}
				>
					·
				</Box>
				<Typography
					component="span"
					sx={{ fontSize: 'inherit', fontWeight: 500, color: 'text.secondary' }}
				>
					{board.id === 'sys_reproductive'
						? 'Vientres y Gestación'
						: board.id === 'sys_accounting'
							? 'Stock e Insumos · Neto de IVA (CPP)'
							: batchType}
				</Typography>
				{board.isSystem && isCustomized && (
					<>
						<Box
							component="span"
							aria-hidden
							sx={{ color: 'text.disabled' }}
						>
							·
						</Box>
						<Box
							component="span"
							sx={{
								display: 'inline-flex',
								alignItems: 'center',
								gap: 0.5,
								px: 0.75,
								py: 0.125,
								borderRadius: '3px',
								fontSize: '0.7rem',
								fontWeight: 600,
								color: DASHBOARD_COLORS.accent,
								bgcolor: (theme) =>
									theme.palette.mode === 'dark' ? 'rgba(111,160,136,0.16)' : '#E3F1E8'
							}}
						>
							Diseño personalizado
						</Box>
					</>
				)}
			</Box>

			<Box
				sx={{
					display: 'inline-flex',
					alignItems: 'center',
					gap: 0.75,
					fontSize: '0.72rem',
					color: 'text.secondary'
				}}
			>
				<Box
					component="span"
					sx={{
						width: 6,
						height: 6,
						borderRadius: '50%',
						bgcolor: '#16a34a',
						flexShrink: 0
					}}
				/>
				Datos en vivo
			</Box>
		</Box>
	);
}

export default BoardHeader;
