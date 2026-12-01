import { Chip, Typography } from '@mui/material';
import type { ParentRef } from '@/core/genetics';
import { formatNodeTag } from './pedigreeRiskTheme';

interface PedigreeAncestorChipProps {
	ancestor: ParentRef | null;
	fallbackLabel: string;
	isMale?: boolean;
	isDark: boolean;
}

export default function PedigreeAncestorChip({
	ancestor,
	fallbackLabel,
	isMale,
	isDark,
}: PedigreeAncestorChipProps) {
	if (!ancestor) {
		return (
			<Typography variant="caption" sx={{ color: 'text.disabled', fontStyle: 'italic', fontSize: '0.72rem' }}>
				{fallbackLabel}
			</Typography>
		);
	}

	const isSemen = ancestor.node_type === 'SEMEN_SIRE';
	const tag = formatNodeTag(ancestor.identification, ancestor.label);

	return (
		<Chip
			size="small"
			label={isSemen ? `${tag} (Semen)` : tag}
			sx={{
				fontWeight: 700,
				fontSize: '0.72rem',
				height: 22,
				bgcolor: isSemen
					? isDark ? 'rgba(99, 102, 241, 0.16)' : '#eef2ff'
					: isMale
					? isDark ? 'rgba(56, 189, 248, 0.12)' : '#e0f2fe'
					: isDark ? 'rgba(244, 114, 182, 0.12)' : '#fce7f3',
				color: isSemen
					? isDark ? '#a5b4fc' : '#4338ca'
					: isMale
					? isDark ? '#38bdf8' : '#0369a1'
					: isDark ? '#f472b6' : '#be185d',
				border: '1px solid',
				borderColor: isSemen
					? isDark ? 'rgba(99, 102, 241, 0.35)' : '#c7d2fe'
					: isMale
					? isDark ? 'rgba(56, 189, 248, 0.3)' : '#bae6fd'
					: isDark ? 'rgba(244, 114, 182, 0.3)' : '#fbcfe8',
				borderRadius: '4px',
			}}
		/>
	);
}
