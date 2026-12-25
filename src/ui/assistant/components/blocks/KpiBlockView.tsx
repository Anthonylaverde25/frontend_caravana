import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import type { KpisBlock } from '@/core/assistant/domain/AssistantTypes';
import { formatCell } from './formatCell';

/** Headline figures. Each value was copied from a dataset column by the backend. */
export function KpiBlockView({ block }: { block: KpisBlock }) {
	return (
		<Box>
			{block.title && (
				<Typography
					sx={{
						fontSize: 'min',
						fontWeight: 600,
						color: 'text.secondary',
						mb: 1,
					}}
				>
					{block.title}
				</Typography>
			)}
			<Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 1 }}>
				{block.items.map((item) => (
					<Box
						key={item.label}
						sx={{
							p: 1.5,
							border: 1,
							borderColor: 'divider',
							borderRadius: '8px',
							bgcolor: 'background.paper'
						}}
					>
						<Typography
							sx={{ fontSize: 'min', color: 'text.secondary', fontWeight: 600 }}
							noWrap
						>
							{item.label}
						</Typography>
						<Typography
							sx={{ fontSize: 'title', fontWeight: 600, color: 'primary.main', lineHeight: 1.3 }}
						>
							{formatCell(item.value)}
							{item.unit && item.value !== null && (
								<Box
									component="span"
									sx={{ fontSize: 'support', fontWeight: 600, color: 'text.secondary', ml: 0.5 }}
								>
									{item.unit}
								</Box>
							)}
						</Typography>
						{item.n != null && (
							<Typography sx={{ fontSize: 'min', color: 'text.disabled' }}>
								n = {formatCell(item.n)}
							</Typography>
						)}
					</Box>
				))}
			</Box>
		</Box>
	);
}

export default KpiBlockView;
