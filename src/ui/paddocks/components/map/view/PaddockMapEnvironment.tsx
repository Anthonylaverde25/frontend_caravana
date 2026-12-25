import { useState } from 'react';
import { Box, Button, Typography } from '@mui/material';
import { Permission } from '@/core/access/permissions';
import type { PaddockOccupancy } from '@/core/paddocks/domain/entities/PaddockOccupancy';
import { environmentBreakdown } from '@/core/paddocks/domain/rules/paddockEnvironmentRules';
import { useCan } from '@/features/access/useCan';
import PaddockEnvironmentsDialog from '../../environment/PaddockEnvironmentsDialog';
import LandProfile from './LandProfile';
import DrawerAction from '@/components/detail-drawer/DrawerAction';

/** «Ambiente» in the paddock's sheet: its kinds of land drawn as a profile, with the way to declare them. */
export default function PaddockMapEnvironment({ paddock }: { paddock: PaddockOccupancy }) {
	const canWrite = useCan()(Permission.HERD_BATCHES_WRITE);
	const [editing, setEditing] = useState(false);
	const parts = environmentBreakdown(paddock);
	const declared = parts.length > 0;

	return (
		<Box sx={{ pb: 1.5 }}>
			<Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', minHeight: 44 }}>
				<Typography
					component="h3"
					sx={{ fontSize: 'data', fontWeight: 600 }}
				>
					Ambiente
				</Typography>
				{declared && canWrite && (
					<DrawerAction
						label="Editar ambiente"
						onClick={() => setEditing(true)}
					/>
				)}
			</Box>
			{declared ? (
				<LandProfile parts={parts} />
			) : (
				<Box
					sx={{
						display: 'flex',
						alignItems: 'center',
						gap: 2,
						p: 2,
						borderRadius: '12px',
						border: '1px dashed',
						borderColor: 'divider'
					}}
				>
					<Typography sx={{ flex: 1, fontSize: 'data', color: 'text.secondary' }}>
						¿Es loma, media loma o bajo? Todavía no está cargado.
					</Typography>
					{canWrite && (
						<Button
							variant="outlined"
							color="inherit"
							onClick={() => setEditing(true)}
							sx={{
								minHeight: 44,
								flexShrink: 0,
								borderRadius: '8px',
								borderColor: 'divider',
								fontWeight: 500,
								textTransform: 'none'
							}}
						>
							Cargar
						</Button>
					)}
				</Box>
			)}
			{editing && (
				<PaddockEnvironmentsDialog
					paddock={paddock}
					onClose={() => setEditing(false)}
				/>
			)}
		</Box>
	);
}
