import { Box, Button, Chip, Stack, Typography } from '@mui/material';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import { PartnerContact } from '@/core/partners/domain/entities/PartnerContact';
import { EMPTY_PARTNER_VALUE } from '../../utils/partnerFormat';

interface PartnerDrawerContactsTabProps {
	contacts: PartnerContact[];
	onManageContacts: () => void;
}

/** Contact persons list inside the partner drawer. */
export default function PartnerDrawerContactsTab({ contacts, onManageContacts }: PartnerDrawerContactsTabProps) {
	return (
		<Stack spacing={2}>
			<Stack direction="row" justifyContent="space-between" alignItems="center">
				<Typography sx={{ fontSize: 'support', fontWeight: 600 }}>
					{contacts.length} {contacts.length === 1 ? 'persona de contacto' : 'personas de contacto'}
				</Typography>
				<Button
					size="small"
					variant="text"
					startIcon={<FuseSvgIcon size={16}>heroicons-outline:pencil-square</FuseSvgIcon>}
					onClick={onManageContacts}
					sx={{ textTransform: 'none', fontWeight: 600 }}
				>
					Gestionar
				</Button>
			</Stack>

			{contacts.length === 0 ? (
				<Typography variant="body2" color="text.secondary" sx={{ py: 4, textAlign: 'center' }}>
					Sin personas de contacto registradas.
				</Typography>
			) : (
				<Stack divider={<Box sx={{ borderBottom: 1, borderColor: 'divider' }} />}>
					{contacts.map((contact) => (
						<Box key={contact.id} sx={{ py: 1.5 }}>
							<Stack direction="row" justifyContent="space-between" alignItems="center" spacing={1}>
								<Typography sx={{ fontSize: 'data', fontWeight: 600 }}>{contact.name}</Typography>
								{contact.is_default && (
									<Chip
										label="Predeterminado"
										size="small"
										color="primary"
										variant="outlined"
										sx={{ height: 20, fontSize: 'min', fontWeight: 600 }}
									/>
								)}
							</Stack>
							{contact.position && (
								<Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 0.25 }}>
									{contact.position}
								</Typography>
							)}
							<Stack direction="row" spacing={2} flexWrap="wrap" useFlexGap sx={{ mt: 0.75, fontSize: 'support' }}>
								<Typography sx={{ fontVariantNumeric: 'tabular-nums', fontSize: 'inherit', fontWeight: 600 }}>
									{contact.phone}
								</Typography>
								<Typography sx={{ fontSize: 'inherit', color: contact.email ? 'text.secondary' : 'text.disabled' }}>
									{contact.email || EMPTY_PARTNER_VALUE}
								</Typography>
							</Stack>
							{contact.notes && (
								<Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 0.5 }}>
									{contact.notes}
								</Typography>
							)}
						</Box>
					))}
				</Stack>
			)}
		</Stack>
	);
}

