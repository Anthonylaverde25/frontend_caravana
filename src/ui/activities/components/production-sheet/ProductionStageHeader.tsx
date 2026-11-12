import { Box, Stack, Typography, alpha } from '@mui/material';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import type { ProductionStage } from './batchDropRules';
import { formatKg, stageTotals } from './batchFigures';
import { stageAccent } from './stageUi';

interface ProductionStageHeaderProps {
	stage: ProductionStage;
}

interface StageFigureProps {
	value: string | number;
	label: string;
	first?: boolean;
}

function StageFigure({ value, label, first = false }: StageFigureProps) {
	return (
		<Box
			sx={{
				display: 'flex',
				flexDirection: 'column',
				alignItems: 'flex-end',
				pl: 1.5,
				...(first ? {} : { ml: 1.5, borderLeft: 1, borderColor: 'divider' })
			}}
		>
			<Typography
				sx={{
					fontSize: '1rem',
					fontWeight: 700,
					lineHeight: 1.2,
					color: 'text.primary',
					fontVariantNumeric: 'tabular-nums',
					whiteSpace: 'nowrap'
				}}
			>
				{value}
			</Typography>
			<Typography sx={{ fontSize: '0.7rem', lineHeight: 1.3, color: 'text.secondary', whiteSpace: 'nowrap' }}>
				{label}
			</Typography>
		</Box>
	);
}

/**
 * The head of one stage column, in a single line: the stage on the left, its figures on the
 * right. Every stage shares the same light ground; the stage color lives only in the icon tile.
 * The figures are counts and measured kg: a stage-wide average weight is left out on purpose,
 * since it would mix a bull with a weaned calf.
 */
export default function ProductionStageHeader({ stage }: ProductionStageHeaderProps) {
	const totals = stageTotals(stage.batches ?? []);

	return (
		<Box
			sx={{
				px: 2,
				py: 1.25,
				bgcolor: (t) => (t.palette.mode === 'dark' ? alpha(t.palette.common.white, 0.04) : '#f3f4f6'),
				borderBottom: 1,
				borderColor: 'divider',
				display: 'flex',
				alignItems: 'center',
				justifyContent: 'space-between',
				flexWrap: 'wrap',
				columnGap: 2,
				rowGap: 1
			}}
		>
			<Stack
				direction="row"
				spacing={1.25}
				alignItems="center"
				sx={{ minWidth: 0 }}
			>
				<Box
					aria-hidden
					sx={{
						width: 28,
						height: 28,
						flex: 'none',
						borderRadius: '7px',
						bgcolor: stageAccent(stage.color).solid,
						color: 'common.white',
						display: 'flex',
						alignItems: 'center',
						justifyContent: 'center'
					}}
				>
					<FuseSvgIcon size={16}>{stage.icon}</FuseSvgIcon>
				</Box>
				<Box sx={{ minWidth: 0 }}>
					<Typography
						noWrap
						sx={{ fontSize: '0.95rem', fontWeight: 600, lineHeight: 1.2, color: 'text.primary' }}
					>
						{stage.name}
					</Typography>
					{stage.tag && (
						<Typography
							noWrap
							sx={{ fontSize: '0.7rem', lineHeight: 1.3, color: 'text.secondary' }}
						>
							{stage.tag}
						</Typography>
					)}
				</Box>
			</Stack>

			<Box sx={{ display: 'flex', alignItems: 'center', ml: 'auto' }}>
				<StageFigure
					first
					value={totals.heads}
					label="cabezas"
				/>
				<StageFigure
					value={formatKg(totals.totalKg)}
					label="kg en pie"
				/>
				<StageFigure
					value={totals.lots}
					label="lotes"
				/>
			</Box>
		</Box>
	);
}
