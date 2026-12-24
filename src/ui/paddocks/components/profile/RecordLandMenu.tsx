import { useState } from 'react';
import { Button, Menu, MenuItem } from '@mui/material';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import type { PaddockOccupancy } from '@/core/paddocks/domain/entities/PaddockOccupancy';
import { roomForPastUse } from '@/core/paddocks/domain/rules/paddockCoverRules';
import { usePaddockCovers } from '@/features/paddocks/hooks/usePaddockCovers';
import CorrectPlantsDialog from '../cover/CorrectPlantsDialog';
import RegisterCoverDialog from '../cover/RegisterCoverDialog';
import RecordMeasureDialog, { type WaterTableMeasure } from '../water-table/RecordMeasureDialog';
import type { WaterloggingRequest } from '../waterlogging/WaterloggingDialogs';
import { quietButtonSx } from './quietButtonSx';

interface RecordLandMenuProps {
	paddock: PaddockOccupancy;
	onRegisterUse: () => void;
	onEditEnvironments: () => void;
	onRecordWater: (request: WaterloggingRequest) => void;
}

/** «Registrar»: everything that can be recorded about the land and its water, in one place. */
export default function RecordLandMenu(props: RecordLandMenuProps) {
	const { paddock, onRegisterUse, onEditEnvironments, onRecordWater } = props;
	const { data: covers = [] } = usePaddockCovers(paddock.id);
	const [anchor, setAnchor] = useState<HTMLElement | null>(null);
	const [measuring, setMeasuring] = useState<WaterTableMeasure | null>(null);
	const [correcting, setCorrecting] = useState(false);
	const [addingPast, setAddingPast] = useState(false);
	const water = paddock.waterlogging;
	const use = paddock.currentCover;
	const pastRoom = roomForPastUse(covers);

	const groups = [
		[
			{ label: 'Napa', onSelect: () => setMeasuring('depth') },
			{ label: 'Salinidad de la napa', onSelect: () => setMeasuring('salinity') }
		],
		[
			...(water
				? [
						{ label: 'Ya no tiene agua', onSelect: () => onRecordWater({ paddock, step: 'gone', water }) },
						{
							label: 'Corregir anegamiento',
							onSelect: () => onRecordWater({ paddock, step: 'correct', water })
						}
					]
				: [{ label: 'Anegamiento', onSelect: () => onRecordWater({ paddock, step: 'mark' }) }]),
			{ label: 'Anegamiento anterior', onSelect: () => onRecordWater({ paddock, step: 'past' }) }
		],
		[
			{ label: 'Uso del suelo', onSelect: onRegisterUse },
			...(use ? [{ label: 'Corregir plantas', onSelect: () => setCorrecting(true) }] : []),
			...(pastRoom ? [{ label: 'Uso anterior', onSelect: () => setAddingPast(true) }] : []),
			{ label: 'Ambiente', onSelect: onEditEnvironments }
		]
	];

	return (
		<>
			<Button
				variant="outlined"
				color="inherit"
				aria-haspopup="menu"
				aria-expanded={!!anchor}
				onClick={(event) => setAnchor(event.currentTarget)}
				endIcon={<FuseSvgIcon size={16}>heroicons-outline:chevron-down</FuseSvgIcon>}
				sx={quietButtonSx}
			>
				Registrar
			</Button>
			<Menu
				anchorEl={anchor}
				open={!!anchor}
				onClose={() => setAnchor(null)}
				anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
				transformOrigin={{ vertical: 'top', horizontal: 'right' }}
				slotProps={{ paper: { sx: { mt: 0.5, minWidth: 220, borderRadius: '8px' } } }}
			>
				{groups.flatMap((group, index) =>
					group.map(({ label, onSelect }, position) => (
						<MenuItem
							key={label}
							divider={position === group.length - 1 && index < groups.length - 1}
							onClick={() => {
								setAnchor(null);
								onSelect();
							}}
							sx={{ minHeight: { xs: 44, sm: 40 }, fontSize: '0.875rem' }}
						>
							{label}
						</MenuItem>
					))
				)}
			</Menu>
			<RecordMeasureDialog
				paddock={paddock}
				measure={measuring}
				onClose={() => setMeasuring(null)}
			/>
			{correcting && use && (
				<CorrectPlantsDialog
					cover={use}
					onClose={() => setCorrecting(false)}
				/>
			)}
			{addingPast && pastRoom && (
				<RegisterCoverDialog
					paddock={paddock}
					current={covers.find((c) => c.isCurrent) ?? null}
					past={pastRoom}
					onClose={() => setAddingPast(false)}
				/>
			)}
		</>
	);
}
