import { FiscalDocumentType } from '@/core/fiscal/domain/entities/FiscalCatalog';
import { ReadHeader } from '@/core/fiscal/domain/entities/ProviderRecognition';
import { formatCuit } from '@/core/shared/domain/cuit';
import { FiscalHeaderState } from '../fiscalEntryState';
import { HeaderMarks, numberMark, ReadMark } from './headerFromRead';
import ReadFieldHint, { HintValue } from './ReadFieldHint';

const hint = (value: string | null, label: (v: string) => string): HintValue | null =>
	value === null ? null : { value, label: label(value) };

const Mark = ({
	mark,
	current,
	label,
	onPick
}: {
	mark: ReadMark | null | undefined;
	current: string;
	label: (v: string) => string;
	onPick: (v: string) => void;
}) =>
	mark ? (
		<ReadFieldHint
			origin={mark.origin}
			different={mark.different}
			qr={hint(mark.qr, label)}
			printed={hint(mark.printed, label)}
			current={current}
			onPick={onPick}
		/>
	) : null;

const dmy = (iso: string) => iso.split('-').reverse().join('/');

/** Under "Tipo" (Delivery H). */
export const TypeReadHint = ({
	marks,
	header,
	types,
	onChange
}: {
	marks: HeaderMarks;
	header: FiscalHeaderState;
	types: FiscalDocumentType[];
	onChange: (p: Partial<FiscalHeaderState>) => void;
}) => (
	<Mark
		mark={marks.typeId}
		current={String(header.typeId ?? '')}
		label={(id) => types.find((t) => String(t.id) === id)?.name ?? id}
		onPick={(id) => onChange({ typeId: Number(id) })}
	/>
);

/** Under "PV - Número": one mark for both, as the paper prints them. */
export const NumberReadHint = ({
	marks,
	header,
	onChange
}: {
	marks: HeaderMarks;
	header: FiscalHeaderState;
	onChange: (p: Partial<FiscalHeaderState>) => void;
}) => (
	<Mark
		mark={numberMark(marks)}
		current={`${header.pointOfSale}-${header.number}`}
		label={(v) => v}
		onPick={(v) => {
			const [pointOfSale, number] = v.split('-');
			onChange({
				...(/^\d+$/.test(pointOfSale) ? { pointOfSale } : {}),
				...(/^\d+$/.test(number) ? { number } : {})
			});
		}}
	/>
);

/** Under "Fecha de emisión". */
export const DateReadHint = ({
	marks,
	header,
	onChange
}: {
	marks: HeaderMarks;
	header: FiscalHeaderState;
	onChange: (p: Partial<FiscalHeaderState>) => void;
}) => (
	<Mark
		mark={marks.issuedAt}
		current={header.issuedAt}
		label={dmy}
		onPick={(issuedAt) => onChange({ issuedAt })}
	/>
);

/**
 * Under the provider, when the CUIT printed as issuer and the QR's disagree (D4): both are offered;
 * choosing one recognizes the provider by that CUIT.
 */
export const IssuerCuitReadHint = ({
	read,
	currentCuit,
	onAdopt
}: {
	read: ReadHeader | null;
	currentCuit: string | null;
	onAdopt: (cuit: string) => void;
}) => {
	const field = read?.issuerCuit;

	if (!field || field.status !== 'DIFFERENT') return null;

	return (
		<ReadFieldHint
			origin="qr"
			different
			qr={hint(field.qr, formatCuit)}
			printed={hint(field.printed, (c) =>
				field.printedProvider
					? `${formatCuit(c)} · ${field.printedProvider.name}`
					: `${formatCuit(c)} · no está en tu cartera`
			)}
			current={currentCuit ?? ''}
			onPick={onAdopt}
		/>
	);
};
