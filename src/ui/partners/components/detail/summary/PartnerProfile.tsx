import React from 'react';
import { Box, Button, Chip, Stack, Typography } from '@mui/material';
import { Partner } from '@/core/partners/domain/entities/Partner';
import { formatCuit } from '@/core/shared/domain/cuit';
import PartnerRoleChips from '../../PartnerRoleChips';
import { EMPTY_PARTNER_VALUE, formatPartnerDate, partnerKindLabel } from '../../../utils/partnerFormat';

interface PartnerProfileProps {
	partner: Partner;
	onEdit: () => void;
	onEditRoles: () => void;
	onShowContacts: () => void;
}

const linkSx = { p: 0, minWidth: 0, fontSize: '0.8125rem', fontWeight: 500, textTransform: 'none' } as const;

/**
 * The side sheet of the partner (mirrors HerdBatchProfile): fiscal identity, roles and default contact.
 */
export default function PartnerProfile({ partner, onEdit, onEditRoles, onShowContacts }: PartnerProfileProps) {
	const contact = partner.default_contact;

	return (
		<Box
			component="aside"
			aria-label="Ficha del cliente o proveedor"
			sx={{
				flex: '1 1 340px',
				minWidth: 0,
				pb: 3,
				bgcolor: 'background.default',
				borderRight: { md: 1 },
				borderBottom: { xs: 1, md: 0 },
				borderColor: { xs: 'divider', md: 'divider' }
			}}
		>
			<Box
				component="dl"
				sx={{ m: 0, p: 3, display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: '14px 16px' }}
			>
				<Fact label="Relación">{partnerKindLabel(partner)}</Fact>
				<Fact label="Estado">
					<Chip
						label={partner.is_active ? 'Activo' : 'Inactivo'}
						color={partner.is_active ? 'success' : 'default'}
						size="small"
						variant="outlined"
						sx={{ height: 20, fontSize: '0.7rem', fontWeight: 700 }}
					/>
				</Fact>
				<Fact label="CUIT" mono>
					{formatCuit(partner.cuit)}
					{partner.cuit_locked && (
						<Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 0.25, fontFamily: 'sans-serif' }}>
							Con comprobantes emitidos
						</Typography>
					)}
				</Fact>
				<Fact label="Nombre comercial">{partner.commercial_name || 'No aplica'}</Fact>
				<Fact label="Ubicación">{partner.location || EMPTY_PARTNER_VALUE}</Fact>
				<Fact label="Fecha de alta">{formatPartnerDate(partner.created_at)}</Fact>

				<Box sx={{ gridColumn: 'span 2', minWidth: 0 }}>
					<Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 0.75 }}>
						<Label>Roles</Label>
						<Button variant="text" size="small" onClick={onEditRoles} sx={linkSx}>
							Cambiar
						</Button>
					</Stack>
					<PartnerRoleChips roles={partner.roles} justifyContent="flex-start" />
				</Box>
			</Box>

			<Box sx={{ px: 3, pt: 2.5, borderTop: 1, borderColor: 'divider' }}>
				<Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1.25 }}>
					<Typography component="h3" sx={{ fontSize: '0.82rem', fontWeight: 700 }}>
						Contacto predeterminado
					</Typography>
					<Button variant="text" size="small" onClick={onShowContacts} sx={linkSx}>
						{`Ver todos (${partner.contacts.length})`}
					</Button>
				</Stack>

				{contact ? (
					<Box component="dl" sx={{ m: 0, display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: '12px 16px' }}>
						<Fact label="Nombre">{contact.name}</Fact>
						<Fact label="Cargo">{contact.position || EMPTY_PARTNER_VALUE}</Fact>
						<Fact label="Teléfono" mono>
							{contact.phone}
						</Fact>
						<Fact label="Email">{contact.email || EMPTY_PARTNER_VALUE}</Fact>
					</Box>
				) : (
					<Stack direction="row" alignItems="center" spacing={1}>
						<Typography variant="body2" color="text.secondary">
							Sin contacto registrado.
						</Typography>
						<Button variant="text" size="small" onClick={onEdit} sx={linkSx}>
							Agregar
						</Button>
					</Stack>
				)}
			</Box>
		</Box>
	);
}

function Label({ children }: { children: React.ReactNode }) {
	return (
		<Typography component="dt" sx={{ fontSize: '0.75rem', color: 'text.secondary' }}>
			{children}
		</Typography>
	);
}

function Fact({ label, children, mono = false }: { label: string; children: React.ReactNode; mono?: boolean }) {
	return (
		<Box sx={{ minWidth: 0 }}>
			<Label>{label}</Label>
			<Typography
				component="dd"
				sx={{ m: 0, mt: 0.25, fontSize: '0.8125rem', fontWeight: 500, overflowWrap: 'anywhere', fontFamily: mono ? 'monospace' : undefined }}
			>
				{children}
			</Typography>
		</Box>
	);
}

