import { useState } from 'react';
import { Button, Menu, MenuItem, Typography } from '@mui/material';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import type { PaddockOccupancy } from '@/core/paddocks/domain/entities/PaddockOccupancy';
import { sheetBreedingButtonSx, sheetButtonSx } from '../navigatorFormat';
import { SERVICE_COLOR } from '../../../utils/herdFormat';

interface PaddockSheetActionsProps {
	paddock: PaddockOccupancy;
	canMove: boolean;
	canStartService: boolean;
	onRelease: (batch: { id: number; name: string }) => void;
	onRotate: () => void;
	onOpenServiceOrder: (orderId: number) => void;
}

/**
 * What is done to the paddock as a whole (P12, P18, P21): its running service, or «Soltar toros»
 * on a batch with females (with several, it asks which; the rest are reviewed in «Lugar»), and
 * «Rotar» every batch at once.
 */
export function PaddockSheetActions({
	paddock,
	canMove,
	canStartService,
	onRelease,
	onRotate,
	onOpenServiceOrder
}: PaddockSheetActionsProps) {
	const [anchor, setAnchor] = useState<HTMLElement | null>(null);
	const withFemales = paddock.batches.filter((b) => b.females > 0);
	const service = paddock.service;

	return (
		<>
			{service && (
				<Button
					variant="outlined"
					onClick={() => onOpenServiceOrder(service.orderId)}
					startIcon={<FuseSvgIcon size={16}>heroicons-outline:clipboard-document-list</FuseSvgIcon>}
					sx={{ ...sheetButtonSx, color: SERVICE_COLOR, borderColor: SERVICE_COLOR }}
				>
					{`Servicio en curso · ${service.code}`}
				</Button>
			)}
			{!service && canStartService && withFemales.length > 0 && (
				<Button
					variant="outlined"
					onClick={(e) => (withFemales.length === 1 ? onRelease(withFemales[0]) : setAnchor(e.currentTarget))}
					startIcon={<FuseSvgIcon size={16}>heroicons-outline:heart</FuseSvgIcon>}
					sx={sheetBreedingButtonSx}
				>
					Soltar toros
				</Button>
			)}
			{canMove && paddock.batches.length > 0 && (
				<Button
					variant="outlined"
					color="inherit"
					onClick={onRotate}
					startIcon={<FuseSvgIcon size={16}>heroicons-outline:arrows-right-left</FuseSvgIcon>}
					sx={sheetButtonSx}
				>
					{paddock.batches.length > 1 ? 'Rotar potrero completo' : 'Rotar'}
				</Button>
			)}
			<Menu
				anchorEl={anchor}
				open={anchor !== null}
				onClose={() => setAnchor(null)}
				slotProps={{ paper: { sx: { width: 300, borderRadius: '8px', mt: 0.5 } } }}
			>
				<Typography sx={{ px: 2, py: 1, fontSize: '0.75rem', color: 'text.secondary' }}>
					¿Con qué lote? Los demás se revisan en el paso «Lugar».
				</Typography>
				{withFemales.map((b) => (
					<MenuItem
						key={b.id}
						onClick={() => {
							setAnchor(null);
							onRelease(b);
						}}
						sx={{ fontSize: '0.85rem', display: 'flex', gap: 1 }}
					>
						<span style={{ flex: 1, fontWeight: 600 }}>{b.name}</span>
						<Typography
							component="span"
							sx={{ fontSize: '0.75rem', color: 'text.secondary' }}
						>{`${b.females} hembras`}</Typography>
					</MenuItem>
				))}
			</Menu>
		</>
	);
}

export default PaddockSheetActions;
