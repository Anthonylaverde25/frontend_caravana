import { Box, MenuItem, TextField, Typography } from '@mui/material';
import { filledInputProps } from '@/ui/weaning-orders/components/form/formStyles';
import { usePartners } from '@/features/partners/hooks/usePartners';
import { useFiscalDocuments } from '@/features/fiscal/hooks/useFiscalDocuments';
import { FiscalDocumentType } from '@/core/fiscal/domain/entities/FiscalCatalog';
import { InvoiceDraft } from '@/core/fiscal/domain/entities/DeliveryNote';
import { EntryMode, FiscalHeaderState } from './fiscalEntryState';
import ConversionOriginCard from './ConversionOriginCard';
import DocumentNumberField from './DocumentNumberField';
import DeliveryNotePricingToggle from './DeliveryNotePricingToggle';
import PendingDeliveryNotesNotice from './PendingDeliveryNotesNotice';
import ProviderSelectField from './ProviderSelectField';
import { ReadHeader } from '@/core/fiscal/domain/entities/ProviderRecognition';
import SelectedProviderCard from './SelectedProviderCard';
import { HeaderMarks } from './image/headerFromRead';
import { DateReadHint, IssuerCuitReadHint, NumberReadHint, TypeReadHint } from './image/HeaderReadHints';
import { ITEM_SELLERS } from '@/core/partners/domain/entities/PartnerRole';
interface FiscalSheetHeaderProps {
	header: FiscalHeaderState;
	types: FiscalDocumentType[];
	type: FiscalDocumentType | undefined;
	onChange: (patch: Partial<FiscalHeaderState>) => void;
	errors: Record<string, string>;
	mode: EntryMode;
	/** A conversion: what the notes declared (provider, notes), read-only. */
	draft: InvoiceDraft | null;
	canClearProvider?: boolean;
	/** Delivery H: what the paper read says under each field, and the issuer CUIT in dispute (D4). */
	marks?: HeaderMarks;
	read?: ReadHeader | null;
	onAdoptIssuerCuit?: (cuit: string) => void;
}

/** What the paper of each type says about its taxes. */
const typeHint = (type: FiscalDocumentType): string =>
	type.kind === 'DELIVERY_NOTE'
		? 'Remito: sólo artículos con stock, sin impuestos ni total; van en la factura.'
		: type.discriminatesVat
			? `${type.name}: precios netos, con el IVA de cada renglón aparte.`
			: `${type.name}: el precio ya incluye los impuestos; no se discriminan.`;

const today = (): string => new Date().toISOString().slice(0, 10);

/**
 * The top of the sheet, as the paper prints it: who issued it on the left, which paper it is on the
 * right (lienzo: FiscalDocumentEditor). A delivery note says whether it carries prices; a conversion
 * inherits provider and notes (DC5); a credit note names the invoice it credits.
 */
export default function FiscalSheetHeader({
	header,
	types,
	type,
	onChange,
	errors,
	mode,
	draft,
	canClearProvider = true,
	marks = {},
	read = null,
	onAdoptIssuerCuit = () => undefined
}: FiscalSheetHeaderProps) {
	const { data: providers = [] } = usePartners(ITEM_SELLERS);
	const provider = providers.find((p) => p.id === (draft?.provider.id ?? header.providerId));
	const isCreditNote = type?.kind === 'CREDIT_NOTE';
	const { data: invoices } = useFiscalDocuments({
		providerId: header.providerId ?? undefined,
		kind: 'INVOICE'
	});
	const relatedOptions = isCreditNote && header.providerId ? (invoices?.data ?? []) : [];
	const field = (name: string) => ({
		error: !!errors[name],
		helperText: errors[name]
	});

	return (
		<Box
			component="section"
			sx={{
				p: { xs: 1.5, sm: 2 },
				px: { xs: 2, sm: 2.5 },
				borderBottom: 1,
				borderColor: 'divider',
				bgcolor: 'background.paper',
				display: 'flex',
				flexDirection: 'column',
				gap: 1.5
			}}
		>
			<Box
				sx={{
					display: 'grid',
					gridTemplateColumns: 'repeat(12, minmax(0, 1fr))',
					gap: 1.5,
					alignItems: 'flex-start'
				}}
			>
				{/* 1. Proveedor / Remitos de origen */}
				<Box
					sx={{
						gridColumn: { xs: 'span 12', md: 'span 4' },
						display: 'flex',
						flexDirection: 'column'
					}}
				>
					{mode === 'conversion' && draft ? (
						<ConversionOriginCard draft={draft} />
					) : provider ? (
						<SelectedProviderCard
							provider={provider}
							canClear={canClearProvider}
							onClear={() => onChange({ providerId: null, relatedId: null })}
						/>
					) : (
						<ProviderSelectField
							providers={providers}
							onPick={(providerId) => onChange({ providerId, relatedId: null })}
							error={errors.provider_id}
						/>
					)}
					{mode !== 'conversion' && (
						<IssuerCuitReadHint
							read={read}
							currentCuit={provider?.cuit ?? null}
							onAdopt={onAdoptIssuerCuit}
						/>
					)}
				</Box>

				{/* 2. Tipo de comprobante */}
				<Box
					sx={{
						gridColumn: { xs: 'span 12', sm: 'span 6', md: 'span 3' },
						display: 'flex',
						flexDirection: 'column',
						gap: 0.75
					}}
				>
					<TextField
						select
						label="Tipo"
						variant="filled"
						fullWidth
						value={header.typeId ?? ''}
						InputProps={filledInputProps}
						onChange={(e) => onChange({ typeId: Number(e.target.value) })}
						{...field('fiscal_document_type_id')}
					>
						{(mode === 'conversion' ? types.filter((t) => t.kind === 'INVOICE') : types).map((t) => (
							<MenuItem
								key={t.id}
								value={t.id}
							>
								{t.name}
							</MenuItem>
						))}
					</TextField>
					<TypeReadHint
						marks={marks}
						header={header}
						types={types}
						onChange={onChange}
					/>
					{type && (
						<Typography sx={{ fontSize: '0.75rem', color: 'text.secondary', px: 0.5 }}>
							{typeHint(type)}
						</Typography>
					)}
				</Box>

				{/* 3. Punto de venta y Número */}
				<Box
					sx={{
						gridColumn: { xs: 'span 12', sm: 'span 6', md: 'span 3' },
						display: 'flex',
						flexDirection: 'column',
						gap: 0.75
					}}
				>
					<DocumentNumberField
						requiresNumber={type?.requiresNumber ?? true}
						pointOfSale={header.pointOfSale}
						number={header.number}
						reference={header.reference}
						onChange={onChange}
						errors={errors}
					/>
					{type?.requiresNumber !== false && (
						<NumberReadHint
							marks={marks}
							header={header}
							onChange={onChange}
						/>
					)}
				</Box>

				{/* 4. Fecha de emisión */}
				<Box
					sx={{
						gridColumn: { xs: 'span 12', sm: 'span 6', md: 'span 2' },
						display: 'flex',
						flexDirection: 'column',
						gap: 0.75
					}}
				>
					<TextField
						label="Fecha de emisión"
						type="date"
						variant="filled"
						fullWidth
						value={header.issuedAt}
						InputProps={filledInputProps}
						inputProps={{ max: today() }}
						InputLabelProps={{ shrink: true }}
						onChange={(e) => onChange({ issuedAt: e.target.value })}
						{...field('issued_at')}
					/>
					<DateReadHint
						marks={marks}
						header={header}
						onChange={onChange}
					/>
				</Box>

				{/* 5. Si es nota de crédito: Factura que acredita */}
				{isCreditNote && (
					<Box sx={{ gridColumn: { xs: 'span 12', md: 'span 6', lg: 'span 4' } }}>
						<TextField
							select
							label="Factura que acredita"
							variant="filled"
							fullWidth
							value={header.relatedId ?? ''}
							InputProps={filledInputProps}
							onChange={(e) =>
								onChange({
									relatedId: e.target.value === '' ? null : Number(e.target.value)
								})
							}
							disabled={!header.providerId}
							{...field('related_fiscal_document_id')}
						>
							<MenuItem value="">Ninguna en particular</MenuItem>
							{relatedOptions.map((d) => (
								<MenuItem
									key={d.id}
									value={d.id}
								>
									{d.label} · {d.issuedAt.split('-').reverse().join('/')}
								</MenuItem>
							))}
						</TextField>
					</Box>
				)}

				{/* 6. Si es remito: Toggle de precios */}
				{mode === 'delivery-note' && (
					<Box sx={{ gridColumn: { xs: 'span 12', md: 'span 6', lg: 'span 4' } }}>
						<DeliveryNotePricingToggle
							value={header.isValued}
							onChange={(isValued) => onChange({ isValued })}
							error={errors.is_valued}
							readByAi={marks.isValued?.value === String(header.isValued)}
						/>
					</Box>
				)}

				{/* 7. Alerta de remitos pendientes para el proveedor */}
				{mode === 'document' && type?.kind === 'INVOICE' && (
					<Box sx={{ gridColumn: 'span 12' }}>
						<PendingDeliveryNotesNotice
							providerId={header.providerId}
							providerName={provider?.name ?? null}
						/>
					</Box>
				)}
			</Box>
		</Box>
	);
}
