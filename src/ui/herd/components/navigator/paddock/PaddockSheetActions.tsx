import { Button } from '@mui/material';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import type { PaddockOccupancy } from '@/core/paddocks/domain/entities/PaddockOccupancy';
import { sheetBreedingButtonSx, sheetButtonSx } from '../navigatorFormat';
import { SERVICE_COLOR } from '../../../utils/herdFormat';
import PaddockBullsMenu from '@/ui/paddocks/components/bulls/PaddockBullsMenu';

interface PaddockSheetActionsProps {
	paddock: PaddockOccupancy;
	canMove: boolean;
	canStartService: boolean;
	onRelease: () => void;
	onRotate: () => void;
	/** Absent when the user cannot record weighings. */
	onWeigh?: () => void;
	onOpenServiceOrder: (orderId: number) => void;
}

/**
 * What is done to the paddock as a whole (P18, P20, P21): its running service and its «Toros»
 * (take one out, end the service; per order in a juntada), or «Soltar toros»
 * on every batch with females (one order for all of them), «Rotar» every batch at once, and «Pesar
 * potrero»: every batch through the chute in one pass.
 */
export function PaddockSheetActions({
	paddock,
	canMove,
	canStartService,
	onRelease,
	onRotate,
	onWeigh,
	onOpenServiceOrder
}: PaddockSheetActionsProps) {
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
			<PaddockBullsMenu
				paddock={paddock}
				canAct={canStartService}
				variant="outlined"
				sx={sheetButtonSx}
			/>
			{!service && canStartService && withFemales.length > 0 && (
				<Button
					variant="outlined"
					onClick={onRelease}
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
			{onWeigh && paddock.heads > 0 && (
				<Button
					variant="outlined"
					color="inherit"
					onClick={onWeigh}
					startIcon={<FuseSvgIcon size={16}>heroicons-outline:scale</FuseSvgIcon>}
					sx={sheetButtonSx}
				>
					Pesar potrero
				</Button>
			)}
		</>
	);
}

export default PaddockSheetActions;
