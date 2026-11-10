import React from 'react';
import { Stack, Typography } from '@mui/material';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';

interface UnfitSiresNoteProps {
	count: number;
}

/**
 * Why a bull is missing from a service picker: the ones the owner excluded or the vet ruled out are
 * not offered. They come back once enabled from the herd or cleared by the vet.
 */
export const UnfitSiresNote: React.FC<UnfitSiresNoteProps> = ({ count }) => {
	if (count === 0) return null;

	return (
		<Stack
			direction="row"
			spacing={0.75}
			alignItems="center"
			sx={{ color: 'text.secondary' }}
		>
			<FuseSvgIcon size={16}>heroicons-outline:information-circle</FuseSvgIcon>
			<Typography
				variant="caption"
				sx={{ fontSize: '0.75rem' }}
			>
				{count === 1 ? '1 toro no apto no se lista' : `${count} toros no aptos no se listan`} (excluido por el
				ganadero o con dictamen veterinario). Se habilita desde Hacienda o con el alta veterinaria.
			</Typography>
		</Stack>
	);
};

export default UnfitSiresNote;
