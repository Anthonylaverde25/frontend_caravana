import { Box, Skeleton, Stack, Typography } from '@mui/material';
import type { BatchOverview } from '@/core/batches/domain/entities/BatchOverview';
import { categoryTitle, sexBreakdown, sexPlural } from '@/core/batches/domain/rules/categorySexes';
import { formatKg } from '@/ui/herd/utils/herdFormat';

interface PaddockBatchCompositionSectionProps {
	overview?: BatchOverview;
	isLoading: boolean;
}

const MALE_COLOR = '#93B4E6';

/** Sex distribution bar and per-category breakdown inside the batch quick-peek drawer. */
export default function PaddockBatchCompositionSection({ overview, isLoading }: PaddockBatchCompositionSectionProps) {
	const females = overview?.sex_composition.H ?? 0;
	const males = overview?.sex_composition.M ?? 0;
	const sexTotal = females + males;
	const femalePct = sexTotal > 0 ? (females / sexTotal) * 100 : 0;
	const categories = overview?.category_composition ?? [];

	return (
		<Box>
			<Typography sx={{ fontSize: '0.82rem', fontWeight: 700, mb: 1 }}>Composición</Typography>
			{isLoading ? (
				<Stack spacing={1}>
					<Skeleton
						variant="rounded"
						height={10}
					/>
					<Skeleton
						variant="rounded"
						height={56}
					/>
				</Stack>
			) : (
				<Stack spacing={1.25}>
					<Box>
						<Box
							role="img"
							aria-label={`${females} hembras, ${males} machos`}
							sx={{
								display: 'flex',
								height: 8,
								borderRadius: '4px',
								overflow: 'hidden',
								bgcolor: 'divider'
							}}
						>
							<Box sx={{ width: `${femalePct}%`, bgcolor: 'primary.main' }} />
							<Box
								sx={{
									width: `${sexTotal > 0 ? 100 - femalePct : 0}%`,
									bgcolor: MALE_COLOR
								}}
							/>
						</Box>
						<Stack
							direction="row"
							justifyContent="space-between"
							sx={{ mt: 0.75, fontSize: '0.76rem', color: 'text.secondary' }}
						>
							<Stack
								direction="row"
								spacing={0.75}
								alignItems="center"
							>
								<Box
									sx={{
										width: 8,
										height: 8,
										borderRadius: '2px',
										bgcolor: 'primary.main'
									}}
								/>
								<span>{`${females.toLocaleString('es-AR')} hembras`}</span>
							</Stack>
							<Stack
								direction="row"
								spacing={0.75}
								alignItems="center"
							>
								<Box
									sx={{
										width: 8,
										height: 8,
										borderRadius: '2px',
										bgcolor: MALE_COLOR
									}}
								/>
								<span>{`${males.toLocaleString('es-AR')} machos`}</span>
							</Stack>
						</Stack>
					</Box>

					{categories.length > 0 && (
						<Stack
							spacing={0.5}
							sx={(theme) => ({
								p: 1.25,
								borderRadius: '8px',
								bgcolor: theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.03)' : '#F8FAFC',
								border: 1,
								borderColor: 'divider'
							})}
						>
							{categories
								.flatMap((cat) => [
									{
										key: `${cat.category_id ?? 'none'}`,
										title: categoryTitle(cat),
										isSex: false,
										row: cat
									},
									...sexBreakdown(cat).map((part) => ({
										key: `${cat.category_id}:${part.sex}`,
										title: sexPlural(part.sex),
										isSex: true,
										row: part
									}))
								])
								.map(({ key, title, isSex, row }) => (
									<Stack
										key={key}
										direction="row"
										alignItems="center"
										justifyContent="space-between"
										spacing={1}
									>
										<Typography
											sx={{
												fontSize: isSex ? '0.76rem' : '0.8rem',
												fontWeight: isSex ? 400 : 600,
												color: isSex ? 'text.secondary' : 'text.primary',
												pl: isSex ? 1.5 : 0
											}}
										>
											{title}
										</Typography>
										<Typography
											sx={{
												fontSize: '0.78rem',
												color: 'text.secondary',
												fontVariantNumeric: 'tabular-nums'
											}}
										>
											<Box
												component="span"
												sx={{ fontWeight: 700, color: 'text.primary' }}
											>
												{`${row.count.toLocaleString('es-AR')} cab.`}
											</Box>
											{row.average_weight !== null
												? ` · ${formatKg(row.average_weight)} prom. · ${formatKg(row.total_weight, 0)}`
												: ''}
										</Typography>
									</Stack>
								))}
						</Stack>
					)}
				</Stack>
			)}
		</Box>
	);
}
