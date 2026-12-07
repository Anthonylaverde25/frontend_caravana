import { Link, Typography } from '@mui/material';
import { UnitCaption } from './paperUnitCopy';

interface ReadUnitCaptionProps {
	caption: UnitCaption;
	onUse: (value: string) => void;
}

/** Under the unit of a read row (Delivery I): its origin, the suggestion with "Usar", or the warning. */
export default function ReadUnitCaption({ caption, onUse }: ReadUnitCaptionProps) {
	return (
		<Typography
			title={caption.text}
			sx={{
				px: 1.5,
				pb: 0.5,
				fontSize: '0.66rem',
				lineHeight: 1.3,
				color: caption.kind === 'warning' ? 'warning.dark' : 'text.secondary'
			}}
		>
			{caption.text}
			{caption.kind === 'suggestion' && (
				<>
					{' · '}
					<Link
						component="button"
						type="button"
						underline="hover"
						sx={{ fontSize: 'inherit', fontWeight: 600, verticalAlign: 'baseline' }}
						onClick={() => onUse(caption.value)}
					>
						Usar
					</Link>
				</>
			)}
		</Typography>
	);
}
