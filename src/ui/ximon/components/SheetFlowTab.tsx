import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';

interface SheetFlowTabProps {
	/** Template code read from the sheet (e.g. ING-01); none until a document is read. */
	code: string | null;
	/** True while a reading is waiting for confirmation. */
	inReview: boolean;
}

/** The field sheet's tab in the XIMON flow bar; it shares the conversation tabs' look. */
export function SheetFlowTab({ code, inReview }: SheetFlowTabProps) {
	return (
		<Box
			role="tab"
			aria-selected
			sx={{
				display: 'inline-flex',
				alignItems: 'center',
				gap: 0.75,
				px: 1.25,
				minHeight: 44,
				flexShrink: 0,
				borderBottom: '2.5px solid',
				borderBottomColor: 'primary.main',
				color: 'text.primary',
				bgcolor: 'transparent'
			}}
		>
			<FuseSvgIcon size={15}>heroicons-outline:document-text</FuseSvgIcon>
			<Typography
				noWrap
				sx={{ fontSize: 'support', fontWeight: 600 }}
			>
				{code ? `Planilla ${code}` : 'Planilla de campo'}
			</Typography>
			{inReview && (
				<Box
					component="span"
					sx={{
						px: 0.75,
						borderRadius: '10px',
						fontSize: 'min',
						fontWeight: 600,
						color: 'tone.attention.main',
						bgcolor: 'tone.attention.soft'
					}}
				>
					Por revisar
				</Box>
			)}
		</Box>
	);
}

export default SheetFlowTab;
