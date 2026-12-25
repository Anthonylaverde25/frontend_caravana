import { Box, Typography } from '@mui/material';
import { DashboardBoard } from '../../types/dashboard.types';
import { BATCH_TYPE_SCOPE_OPTIONS } from '../../registry/boardTemplates';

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
					fontSize: 'support',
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
								fontSize: 'min',
								fontWeight: 600,
								color: 'primary.main',
								bgcolor: 'primary.soft'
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
					fontSize: 'min',
					color: 'text.secondary'
				}}
			>
				<Box
					component="span"
					sx={{
						width: 6,
						height: 6,
						borderRadius: '50%',
						bgcolor: 'primary.main',
						flexShrink: 0
					}}
				/>
				Datos en vivo
			</Box>
		</Box>
	);
}

export default BoardHeader;
