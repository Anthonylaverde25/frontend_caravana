import { useState } from 'react';
import { Button, Menu, MenuItem, Stack, Typography } from '@mui/material';
import { useNavigate } from 'react-router';
import { PaddockOccupancy } from '@/core/paddocks/domain/entities/PaddockOccupancy';

interface PaddockServiceLineProps {
	paddock: PaddockOccupancy;
	canRelease: boolean;
	onRelease: (batch: { id: number; name: string }) => void;
}

const buttonSx = { textTransform: 'none', fontWeight: 600, borderRadius: '6px' } as const;

/**
 * The service of a paddock (P18): the order whose bulls are here, or «Soltar toros» on a batch with
 * females, which opens «Iniciar servicio» where that batch is. With several batches, it asks which.
 */
export default function PaddockServiceLine({ paddock, canRelease, onRelease }: PaddockServiceLineProps) {
	const navigate = useNavigate();
	const [anchor, setAnchor] = useState<HTMLElement | null>(null);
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

	const release = (event: React.MouseEvent<HTMLElement>) =>
		withFemales.length === 1 ? onRelease(withFemales[0]) : setAnchor(event.currentTarget);

	return (
		<>
			<Button
				size="small"
				variant="outlined"
				onClick={release}
				sx={{ ...buttonSx, mt: 1.5, mr: 1 }}
			>
				Soltar toros
			</Button>
			<Menu
				anchorEl={anchor}
				open={anchor !== null}
				onClose={() => setAnchor(null)}
			>
				<MenuItem
					disabled
					sx={{ fontSize: '0.75rem', opacity: '1 !important' }}
				>
					¿Con qué lote? Los demás se revisan en el paso «Lugar».
				</MenuItem>
				{withFemales.map((b) => (
					<MenuItem
						key={b.id}
						sx={{ fontSize: '0.85rem' }}
						onClick={() => {
							setAnchor(null);
							onRelease(b);
						}}
					>
						{`${b.name} · ${b.females} hembras`}
					</MenuItem>
				))}
			</Menu>
		</>
	);
}
