import { Button, Stack, Typography } from '@mui/material';
import { useNavigate } from 'react-router';
import { PaddockOccupancy } from '@/core/paddocks/domain/entities/PaddockOccupancy';

interface PaddockServiceLineProps {
	paddock: PaddockOccupancy;
	canRelease: boolean;
	onRelease: () => void;
}

const buttonSx = { textTransform: 'none', fontWeight: 600, borderRadius: '6px' } as const;

/**
 * The service of a paddock (P18): the order whose bulls are here, or «Soltar toros» when it holds
 * females, which opens the release on the whole paddock: every batch there enters one order.
 */
export default function PaddockServiceLine({ paddock, canRelease, onRelease }: PaddockServiceLineProps) {
	const navigate = useNavigate();
	const withFemales = paddock.batches.filter((b) => b.females > 0);

	if (paddock.service) {
		return (
			<Stack
				direction="row"
				alignItems="center"
				justifyContent="space-between"
				sx={{ mt: 1.5 }}
			>
				<Typography
					sx={{ fontSize: '0.8rem', fontWeight: 700, color: 'info.main' }}
				>{`Servicio en curso · ${paddock.service.code}`}</Typography>
				<Button
					size="small"
					variant="text"
					sx={buttonSx}
					onClick={() => navigate(`/gestation/services/conventional?orderId=${paddock.service!.orderId}`)}
				>
					Ver orden
				</Button>
			</Stack>
		);
	}

	if (!canRelease || withFemales.length === 0) return null;

	return (
		<Button
			size="small"
			variant="outlined"
			onClick={onRelease}
			sx={{ ...buttonSx, mt: 1.5, mr: 1 }}
		>
			Soltar toros
		</Button>
	);
}
