import { useEffect, useMemo, useRef, useState } from 'react';
import { Box, CircularProgress } from '@mui/material';
import ViewLayout from 'src/components/ViewLayout';
import { useItems } from '@/features/items/hooks/useItems';
import { useOwnActiveBatches } from '@/features/batches/hooks/useOwnActiveBatches';
import { useFiscalCatalog } from '@/features/fiscal/hooks/useFiscalDocuments';
import { FiscalDocumentDetail } from '@/core/fiscal/domain/entities/FiscalDocument';
import { InvoiceDraft } from '@/core/fiscal/domain/entities/DeliveryNote';
import { LinePreview, previewLine, summarize } from '@/core/fiscal/domain/rules/fiscalPreview';
import { EntryMode, entryModeOf, FiscalHeaderState, isBlankLine } from './fiscalEntryState';
import { useFiscalEntry } from './useFiscalEntry';
import { useFiscalEntrySubmit } from './useFiscalEntrySubmit';
import FiscalSheetHeader from './FiscalSheetHeader';
import FiscalSheetFooter from './FiscalSheetFooter';
import FiscalLinesGrid from './FiscalLinesGrid';
import { useImageRecognition } from './image/useImageRecognition';
import { useReadLines } from './image/useReadLines';
import { useHeaderRead } from './image/useHeaderRead';
import { usePartners } from '@/features/partners/hooks/usePartners';
import { ITEM_SELLERS } from '@/core/partners/domain/entities/PartnerRole';
import FiscalEntryActions from './FiscalEntryActions';
import ReplaceLinesDialog from './ReplaceLinesDialog';
import ImageReadingOverlay from './image/ImageReadingOverlay';
import ImageReadArea from './image/ImageReadArea';
import { TERMINAL_BATCH_TYPES } from '@/core/batch-types/domain/terminalBatchTypes';

/** Batches that never receive a cost: the animals are dead or slaughtered (DS10). */
const EXCLUDED_BATCH_TYPES = [...TERMINAL_BATCH_TYPES, 'INTERNAL_CONSUMPTION'];

export interface FiscalDocumentEntryFormProps {
	initial: Partial<FiscalHeaderState>;
	/** "Convertir a factura": what the delivery notes declared (DC5). */
	draft?: InvoiceDraft | null;
	canClearProvider?: boolean;
	backUrl: string;
	backTitle: string;
	onCancel: () => void;
	onDone: (document: FiscalDocumentDetail) => void;
}

/** Header (38) plus up to five rows (≈52 each, two lines with the paper's reading): the lines never shrink below that. */
const linesMinHeight = (rows: number) => 40 + Math.min(Math.max(rows, 2), 5) * 52;

const COPY: Record<EntryMode, { title: string; subtitle: string; primary: string }> = {
	document: {
		title: 'Cargar comprobante',
		subtitle:
			'La factura, nota de crédito, ticket o remito del proveedor, renglón por renglón. Lo que lleva stock entra al almacén al registrarlo.',
		primary: 'Registrar comprobante'
	},
	'delivery-note': {
		title: 'Cargar remito',
		subtitle:
			'La mercadería que llegó, renglón por renglón. Entra al almacén al registrarlo; la deuda llega con la factura.',
		primary: 'Registrar remito'
	},
	conversion: {
		title: 'Convertir a factura',
		subtitle:
			'La factura de los remitos: copiá del papel tipo, número, precios e impuestos. No vuelve a ingresar la mercadería; cada diferencia con los remitos queda como novedad.',
		primary: 'Registrar factura'
	}
};

/**
 * "Cargar comprobante" as a dedicated full-page view (lienzo: FiscalDocumentEditor).
 * Its stock-tracked lines enter the warehouse (or leave it, for a credit note) when registered;
 * services and non-stock articles stay on the document, charged to their batch.
 */
export default function FiscalDocumentEntryForm({
	initial,
	draft = null,
	canClearProvider = true,
	backUrl,
	backTitle,
	onCancel,
	onDone
}: FiscalDocumentEntryFormProps) {
	const { data: catalog, isLoading } = useFiscalCatalog();
	const types = catalog?.types ?? [];
	const taxes = catalog?.taxes ?? [];
	const { data: items = [] } = useItems({});
	const { batches } = useOwnActiveBatches();
	const chargeable = useMemo(
		() => batches.filter((b) => !EXCLUDED_BATCH_TYPES.includes(b.batch_type_code ?? '')),
		[batches]
	);
	const entry = useFiscalEntry(initial, types, taxes);
	const discriminates = !!entry.type?.discriminatesVat;
	const mode = entryModeOf(entry.header, entry.type);
	const unpriced = mode === 'delivery-note' && entry.header.isValued === false;
	const copy = COPY[draft ? 'conversion' : mode];

	const [showOtherTaxes, setShowOtherTaxes] = useState(false);
	const hasOtherTaxes = useMemo(
		() => entry.lines.some((l) => l.otherTaxes && l.otherTaxes.length > 0),
		[entry.lines]
	);
	const isOtherTaxesVisible = showOtherTaxes || hasOtherTaxes;

	const loaded = useRef(false);
	useEffect(() => {
		if (draft && entry.type && !loaded.current) {
			loaded.current = true;
			entry.loadDraft(draft);
		}
	}, [draft, entry]);
	// What the sheet starts with: a field still holding it is filled by a reading (Delivery H, D5).
	const [startedAt] = useState(() => entry.header.issuedAt);
	const defaults = useMemo(
		() => ({ typeId: initial.typeId ?? null, issuedAt: startedAt }),
		[initial.typeId, startedAt]
	);
	const headerRead = useHeaderRead(entry.header, entry.setHeader, types, defaults);
	const { data: providers = [] } = usePartners(ITEM_SELLERS);
	const providerCuit = providers.find((p) => p.id === entry.header.providerId)?.cuit ?? null;
	const submit = useFiscalEntrySubmit({
		...entry,
		type: entry.type,
		taxes,
		readDiscrepancies: headerRead.discrepancies(providerCuit),
		tracksStock: (itemId) => !!items.find((i) => i.id === itemId)?.trackStock,
		onDone
	});
	// A conversion inherits its provider from the delivery notes: there is no paper to read for it.
	const readsImages = !draft;
	const activeItems = useMemo(
		() => items.filter((i) => i.isActive && (mode !== 'delivery-note' || i.trackStock)),
		[items, mode]
	);
	const readLines = useReadLines({
		lines: entry.lines,
		items: activeItems,
		discriminates,
		unpriced,
		load: entry.loadReadLines
	});
	const image = useImageRecognition(
		entry.header.providerId,
		(providerId) => entry.setHeader({ providerId, creditedIds: [] }),
		readLines.onLinesRead,
		headerRead.apply
	);

	const previews = useMemo(() => {
		const map: Record<string, LinePreview> = {};
		entry.lines.forEach((line) => (map[line.key] = previewLine(line, taxes, discriminates)));
		return map;
	}, [entry.lines, taxes, discriminates]);
	const filled = entry.lines.filter((l) => !isBlankLine(l) && !l.removed);
	const summary = summarize(
		filled.map((l) => ({
			preview: previews[l.key],
			otherTaxes: discriminates ? l.otherTaxes : []
		})),
		discriminates
			? entry.documentTaxes
					.filter((t) => t.taxId !== null)
					.map((t) => ({ taxId: t.taxId as number, amount: t.amount }))
			: [],
		taxes
	);

	const actions = (
		<FiscalEntryActions
			onReadImage={readsImages ? image.start : null}
			reading={image.reading}
			saving={submit.isSaving}
			primary={copy.primary}
			onCancel={onCancel}
			onSubmit={submit.submit}
		/>
	);

	return (
		<ViewLayout
			title={copy.title}
			subtitle={copy.subtitle}
			backUrl={backUrl}
			showBackButton
			backTitle={backTitle}
			actions={actions}
			scroll="content"
			className="flex h-full min-h-0 flex-1 flex-col p-2 sm:p-3 md:p-4"
		>
			{isLoading ? (
				<Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
					<CircularProgress size={28} />
				</Box>
			) : (
				<Box
					component="article"
					aria-label="Cargar comprobante"
					// The paper can also be dropped on the sheet.
					{...(readsImages ? image.dropZone : {})}
					sx={{
						position: 'relative',
						width: '100%',
						flex: '1 1 auto',
						minHeight: 0,
						height: '100%',
						// H2-F1: when the lines and the totals do not fit, the sheet scrolls; the lines never shrink to one row.
						overflowY: 'auto',
						overflowX: 'hidden',
						p: 0,
						bgcolor: 'background.paper',
						border: 1,
						borderColor: 'divider',
						borderRadius: '8px',
						boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.05), 0 1px 2px -1px rgba(0, 0, 0, 0.05)',
						display: 'flex',
						flexDirection: 'column'
					}}
				>
					{image.reading && image.file && (
						<ImageReadingOverlay
							fileName={image.file.name}
							onCancel={image.cancel}
						/>
					)}
					<ImageReadArea image={image} />
					<ReplaceLinesDialog {...readLines.prompt} />
					<FiscalSheetHeader
						header={entry.header}
						types={types}
						type={entry.type}
						onChange={entry.setHeader}
						errors={submit.errors.header}
						mode={mode}
						draft={draft}
						canClearProvider={canClearProvider}
						marks={headerRead.marks}
						read={headerRead.read}
						onAdoptIssuerCuit={image.adoptCuit}
					/>
					<Box
						sx={{
							// Fills what is left, and shrinks no further than a few rows (H2-F1).
							flex: '1 1 auto',
							minHeight: linesMinHeight(entry.lines.length),
							height: '100%',
							display: 'flex',
							flexDirection: 'column',
							overflow: 'hidden'
						}}
					>
						<FiscalLinesGrid
							lines={entry.lines}
							previews={previews}
							taxes={taxes}
							batches={chargeable}
							discriminates={discriminates}
							items={activeItems}
							errors={submit.errors.cells}
							onChange={entry.updateLine}
							onPickItem={entry.pickItem}
							onRemove={entry.removeLine}
							onToggleRemoved={entry.toggleRemoved}
							mode={mode}
							unpriced={unpriced}
							notes={draft?.deliveryNotes ?? []}
							showOtherTaxes={isOtherTaxesVisible}
							onToggleOtherTaxes={setShowOtherTaxes}
							creditNote={entry.type?.kind === 'CREDIT_NOTE'}
							hasCredited={entry.header.creditedIds.length > 0}
						/>
					</Box>
					<FiscalSheetFooter
						header={entry.header}
						onChange={entry.setHeader}
						errors={submit.errors.header}
						mode={mode}
						isCreditNote={entry.type?.kind === 'CREDIT_NOTE'}
						unpriced={unpriced}
						summary={summary}
						discriminates={discriminates}
						showOtherTaxes={isOtherTaxesVisible}
						onToggleOtherTaxes={setShowOtherTaxes}
						declaredTotalFromQr={headerRead.marks.declaredTotal?.value ?? null}
					/>
				</Box>
			)}
		</ViewLayout>
	);
}
