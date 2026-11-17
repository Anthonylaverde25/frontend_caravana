import { Box, Button, Stack, Typography } from '@mui/material';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import type { ProductionStage } from './batchDropRules';

interface ProductionStageHeaderProps {
	stage: ProductionStage;
	onOpenMovementSheet: (stage: ProductionStage) => void;
}

const headerButtonSx = (color: string) => ({
	textTransform: 'none',
	fontSize: '0.7rem',
	fontWeight: 700,
	borderRadius: '2px',
	py: 0.2,
	borderColor: '#c6c6c6',
	color: '#555',
	bgcolor: 'white',
	'&:hover': { bgcolor: '#f8f9fa', borderColor: color }
});

/** The title bar of one stage column: icon, name, its role in the flow and the sheet actions. */
export default function ProductionStageHeader({ stage, onOpenMovementSheet }: ProductionStageHeaderProps) {
	return (
		<Box
			sx={{
				p: 1.5,
				bgcolor: '#f3f3f3',
				borderBottom: '2px solid #c6c6c6',
				display: 'flex',
				justifyContent: 'space-between',
				alignItems: 'center'
			}}
		>
			<Stack
				direction="row"
				spacing={1}
				alignItems="center"
			>
				<Box
					sx={{
						width: 24,
						height: 24,
						borderRadius: '4px',
						bgcolor: stage.color,
						display: 'flex',
						alignItems: 'center',
						justifyContent: 'center',
						color: 'white'
					}}
				>
					<FuseSvgIcon size={16}>{stage.icon}</FuseSvgIcon>
				</Box>
				<Typography
					variant="subtitle2"
					sx={{ fontWeight: 800, color: '#444', textTransform: 'uppercase', letterSpacing: 1 }}
				>
					{stage.name}
				</Typography>
				{stage.tag && (
					<Typography
						variant="caption"
						sx={{
							bgcolor: stage.isInitial ? '#10b981' : stage.isFinal ? '#f59e0b' : stage.color,
							color: 'white',
							px: 1,
							py: 0.2,
							borderRadius: '4px',
							fontSize: '0.62rem',
							fontWeight: 900,
							letterSpacing: 0.5
						}}
					>
						{stage.tag.toUpperCase()}
					</Typography>
				)}
			</Stack>
			<Stack
				direction="row"
				spacing={1}
			>
				<Button
					variant="outlined"
					size="small"
					onClick={() => onOpenMovementSheet(stage)}
					startIcon={<FuseSvgIcon size={14}>heroicons-outline:document-text</FuseSvgIcon>}
					sx={headerButtonSx(stage.color)}
				>
					Planilla
				</Button>
				<Button
					variant="outlined"
					size="small"
					startIcon={<FuseSvgIcon size={14}>heroicons-outline:plus</FuseSvgIcon>}
					sx={headerButtonSx(stage.color)}
				>
					Cargar
				</Button>
			</Stack>
		</Box>
	);
}

