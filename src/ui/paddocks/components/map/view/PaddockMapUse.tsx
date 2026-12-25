import { useState } from 'react';
import { Box, Button } from '@mui/material';
import { Permission } from '@/core/access/permissions';
import type { PaddockLandUse } from '@/core/paddocks/domain/entities/PaddockCover';
import type { PaddockOccupancy } from '@/core/paddocks/domain/entities/PaddockOccupancy';
import { forageNames, LAND_USE_LABEL, sinceText } from '@/core/paddocks/domain/rules/paddockCoverRules';
import { useCan } from '@/features/access/useCan';
import CorrectPlantsDialog from '../../cover/CorrectPlantsDialog';
import RegisterCoverDialog from '../../cover/RegisterCoverDialog';
import DrawerAction from '@/components/detail-drawer/DrawerAction';
import DrawerFact from '@/components/detail-drawer/DrawerFact';

const USE_MARK: Record<PaddockLandUse, { icon: string; color: string }> = {
	FORAGE: { icon: 'lucide:sprout', color: '#15803D' },
	NATURAL: { icon: 'lucide:leaf', color: '#0F8A75' },
	STUBBLE: { icon: 'lucide:tractor', color: '#A16B2B' },
	CROP: { icon: 'lucide:wheat', color: '#0284C7' }
};

/** «Uso» in the paddock's sheet: its plants, what they are for and since when, to correct or to change. */
export default function PaddockMapUse({ paddock }: { paddock: PaddockOccupancy }) {
	const canRegister = useCan()(Permission.HERD_BATCHES_WRITE);
	const [correcting, setCorrecting] = useState(false);
	const [registering, setRegistering] = useState(false);
	const cover = paddock.currentCover;
	const plants = cover ? forageNames(cover) : '';

	return (
		<>
			<DrawerFact
				{...(cover ? USE_MARK[cover.landUse] : { icon: 'lucide:sprout' })}
				// With no plants there is only the use to tell: it takes the place of the plants.
				label={cover && plants ? LAND_USE_LABEL[cover.landUse] : 'Uso'}
				value={cover ? plants || LAND_USE_LABEL[cover.landUse] : 'Sin cargar'}
				detail={cover ? sinceText(cover).replace(/^./, (first) => first.toUpperCase()) : undefined}
				action={
					canRegister && (
						<DrawerAction
							label={cover ? 'Corregir plantas' : 'Registrar uso'}
							text={cover ? undefined : 'Cargar'}
							onClick={() => (cover ? setCorrecting(true) : setRegistering(true))}
						/>
					)
				}
			/>
			{cover && canRegister && (
				<Box sx={{ pl: 7.5, mt: -0.5, mb: 0.5 }}>
					<Button
						variant="outlined"
						color="inherit"
						size="small"
						onClick={() => setRegistering(true)}
						sx={{ borderColor: 'divider', borderRadius: '6px', textTransform: 'none', fontWeight: 500 }}
					>
						Registrar otro uso
					</Button>
				</Box>
			)}
			{cover && correcting && (
				<CorrectPlantsDialog
					cover={cover}
					onClose={() => setCorrecting(false)}
				/>
			)}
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
