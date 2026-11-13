import React from 'react';
import { Box, Button, Chip, Stack, Typography } from '@mui/material';
import { ItemDetail } from '@/core/items/domain/entities/Item';
import { behaviorInfo } from '@/core/items/domain/rules/itemBehavior';
import { formatCuit } from '@/core/shared/domain/cuit';
import { formatDate, formatMoney } from '@/core/stock/domain/rules/quantityFormat';
import ItemBehaviorChip from '../../ItemBehaviorChip';

interface ItemProfileProps {
	item: ItemDetail;
	onEditProviders: () => void;
	onShowProviders: () => void;
}

const linkSx = { p: 0, minWidth: 0, fontSize: '0.8125rem', fontWeight: 500, textTransform: 'none' } as const;

/**
 * Side sheet of the item (mirrors PartnerProfile): catalog identity, unit, category and preferred provider.
 */
export default function ItemProfile({ item, onEditProviders, onShowProviders }: ItemProfileProps) {
	const behavior = behaviorInfo(item.behavior);
	const featuredProvider = item.providers.find((p) => p.isPreferred) ?? item.providers[0] ?? null;
	const unitLabel = item.unit
		? `${item.unit.name} (${item.unit.symbol})${item.unit.isConvertible ? '' : ' · no convertible'}`
		: '—';

	return (
		<Box
			component="aside"
			aria-label="Ficha del artículo o servicio"
			sx={{
				flex: '1 1 340px',
				minWidth: 0,
				pb: 3,
				bgcolor: 'background.default',
				borderRight: { md: 1 },
				borderBottom: { xs: 1, md: 0 },
				borderColor: 'divider'
			}}
		>
			<Box
				component="dl"
				sx={{ m: 0, p: 3, display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: '14px 16px' }}
			>
				<Fact label="Código" mono>
					<Typography component="span" sx={{ fontFamily: 'monospace', fontWeight: 700, color: 'primary.main', fontSize: '0.85rem' }}>
						{item.code}
					</Typography>
				</Fact>
				<Fact label="Estado">
					<Chip
						label={item.isActive ? 'Activo' : 'Desactivado'}
						color={item.isActive ? 'success' : 'default'}
						size="small"
						variant="outlined"
						sx={{ height: 20, fontSize: '0.7rem', fontWeight: 700 }}
					/>
				</Fact>
				<Fact label="Qué es">
					<Stack spacing={0.5} alignItems="flex-start">
						<ItemBehaviorChip behavior={item.behavior} />
						<Typography variant="caption" color="text.secondary" sx={{ lineHeight: 1.35 }}>
							{behavior.description}
						</Typography>
					</Stack>
				</Fact>
				<Fact label="Control de stock">
					{item.trackStock ? 'Lleva stock' : 'No lleva stock'}
					{item.hasMovements && (
						<Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 0.25 }}>
							Con movimientos registrados
						</Typography>
					)}
				</Fact>
				<Fact label="Categoría">{item.category?.path ?? 'Sin categoría'}</Fact>
				<Fact label="Unidad">{unitLabel}</Fact>

				<Box sx={{ gridColumn: 'span 2', minWidth: 0 }}>
					<Label>Descripción</Label>
					<Typography
						variant="body2"
						sx={{
							mt: 0.25,
							whiteSpace: 'pre-line',
							color: item.description ? 'text.primary' : 'text.disabled'
						}}
					>
						{item.description || 'Sin descripción'}
					</Typography>
				</Box>
			</Box>

			<Box sx={{ px: 3, pt: 2.5, borderTop: 1, borderColor: 'divider' }}>
				<Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1.25 }}>
					<Typography component="h3" sx={{ fontSize: '0.82rem', fontWeight: 700 }}>
						{featuredProvider?.isPreferred ? 'Proveedor preferido' : 'Proveedor principal'}
					</Typography>
					<Button variant="text" size="small" onClick={onShowProviders} sx={linkSx}>
						{`Ver todos (${item.providers.length})`}
					</Button>
				</Stack>

				{featuredProvider ? (
					<Box component="dl" sx={{ m: 0, display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: '12px 16px' }}>
						<Fact label="Razón social">{featuredProvider.name}</Fact>
						<Fact label="CUIT" mono>
							{formatCuit(featuredProvider.cuit)}
						</Fact>
						<Fact label="Demora">
							{featuredProvider.leadTimeDays !== null ? `${featuredProvider.leadTimeDays} días` : '—'}
						</Fact>
						<Fact label="Última compra">
							{featuredProvider.lastPurchase
								? `${formatMoney(featuredProvider.lastPurchase.unitPrice)} · ${formatDate(featuredProvider.lastPurchase.issuedAt)}`
								: 'Sin compras'}
						</Fact>
					</Box>
				) : (
					<Stack direction="row" alignItems="center" spacing={1}>
						<Typography variant="body2" color="text.secondary">
							Sin proveedores vinculados.
						</Typography>
						<Button variant="text" size="small" onClick={onEditProviders} sx={linkSx}>
							Vincular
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
				sx={{
					m: 0,
					mt: 0.25,
					fontSize: '0.8125rem',
					fontWeight: 500,
					fontFamily: mono ? 'monospace' : undefined,
					overflowWrap: 'anywhere'
				}}
			>
				{children}
			</Typography>
		</Box>
	);
}

