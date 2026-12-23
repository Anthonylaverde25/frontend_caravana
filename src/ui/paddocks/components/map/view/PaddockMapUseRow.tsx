import { useState } from 'react';
import { Button } from '@mui/material';
import { Permission } from '@/core/access/permissions';
import type { PaddockOccupancy } from '@/core/paddocks/domain/entities/PaddockOccupancy';
import { forageNames, sinceText } from '@/core/paddocks/domain/rules/paddockCoverRules';
import { useCan } from '@/features/access/useCan';
import RegisterCoverDialog from '../../cover/RegisterCoverDialog';
import MapPanelRow from './MapPanelRow';

/** «Uso» in the paddock's sheet: what it is for, its plants and since when, with «Registrar uso». */
export default function PaddockMapUseRow({ paddock }: { paddock: PaddockOccupancy }) {
	const canRegister = useCan()(Permission.HERD_BATCHES_WRITE);
	const [registering, setRegistering] = useState(false);
	const cover = paddock.currentCover;

	return (
		<>
			<MapPanelRow
				label="Uso"
				value={cover?.landUseLabel ?? 'Sin uso cargado'}
				detail={cover ? [forageNames(cover), sinceText(cover)].filter(Boolean).join(' · ') : undefined}
				action={
					canRegister && (
						<Button
							size="small"
							onClick={() => setRegistering(true)}
							sx={{ mr: -0.75, fontWeight: 600, textTransform: 'none' }}
						>
							Registrar uso
						</Button>
					)
				}
			/>
			{registering && (
				<RegisterCoverDialog
					paddock={paddock}
					current={cover}
					onClose={() => setRegistering(false)}
				/>
			)}
		</>
	);
}
