import { Box, Skeleton, Stack } from '@mui/material';

const ROWS = 10;

/** A listing while it loads: its figures, its filters and the rows, at the height they will have. */
export default function ListingSkeleton() {
	return (
		<Stack
			spacing={1.75}
			aria-busy
			aria-label="Cargando"
		>
			<Skeleton
				variant="rounded"
				height={56}
			/>
			<Skeleton
				variant="rounded"
				height={36}
				sx={{ width: { xs: '100%', sm: 520 } }}
			/>
			<Box sx={{ border: 1, borderColor: 'divider', borderRadius: '4px', overflow: 'hidden' }}>
				{Array.from({ length: ROWS }, (_, index) => (
					<Box
						key={index}
						sx={{
							display: 'flex',
							alignItems: 'center',
							height: 46,
							px: 2,
							'&:not(:last-child)': { borderBottom: 1, borderColor: 'divider' }
						}}
					>
						<Skeleton
							variant="text"
							width={`${60 + (index % 3) * 12}%`}
						/>
					</Box>
				))}
			</Box>
		</Stack>
	);
}
