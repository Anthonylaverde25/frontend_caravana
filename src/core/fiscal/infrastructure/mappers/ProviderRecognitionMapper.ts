import { PartnerMapper } from '@/core/partners/infrastructure/mappers/PartnerMapper';
import {
	ProviderRecognition,
	ReadField,
	ReadHeader,
	ResolvedFiscalLine
} from '../../domain/entities/ProviderRecognition';

/* eslint-disable @typescript-eslint/no-explicit-any */
export class ProviderRecognitionMapper {
	static toDomain(raw: any): ProviderRecognition {
		return {
			status: raw.status,
			reason: raw.reason ?? null,
			provider: raw.provider ? PartnerMapper.toDomain(raw.provider) : null,
			issuer: {
				cuit: raw.issuer?.cuit ?? null,
				source: raw.issuer?.source ?? null,
				discrepancyCuit: raw.issuer?.discrepancy_cuit ?? null,
				name: raw.issuer?.name ?? null,
				legalName: raw.issuer?.legal_name ?? null,
				address: raw.issuer?.address ?? null,
				vatCondition: raw.issuer?.vat_condition ?? null
			},
			suggestedCuit: raw.suggested_cuit ?? null,
			receiver: raw.receiver ?? null,
			receiverMismatch: Boolean(raw.receiver_mismatch),
			companyCuit: raw.company_cuit ?? null,
			companyCuitMissing: Boolean(raw.company_cuit_missing),
			lines: (raw.lines ?? []).map(ProviderRecognitionMapper.lineToDomain),
			header: raw.header ? ProviderRecognitionMapper.headerToDomain(raw.header) : null
		};
	}

	static headerToDomain(raw: any): ReadHeader {
		const field = <T>(f: any): ReadField<T> => ({
			qr: f?.qr ?? null,
			printed: f?.printed ?? null,
			status: f?.status ?? 'NONE'
		});

		return {
			type: {
				...field<number>(raw.type),
				qrCode: raw.type?.qr_code ?? null,
				printedText: raw.type?.printed_text ?? null
			},
			pointOfSale: field<number>(raw.point_of_sale),
			number: field<number>(raw.number),
			issuedAt: field<string>(raw.issued_at),
			issuerCuit: {
				...field<string>(raw.issuer_cuit),
				printedProvider: raw.issuer_cuit?.printed_provider
					? PartnerMapper.toDomain(raw.issuer_cuit.printed_provider)
					: null
			},
			receiverCuit: field<string>(raw.receiver_cuit),
			qrTotal: raw.qr_total ?? null,
			duplicate: raw.duplicate
				? { id: raw.duplicate.id, label: raw.duplicate.label, issuedAt: raw.duplicate.issued_at }
				: null,
			credits: raw.credits
				? {
						printed: (raw.credits.printed ?? []).map((p: any) => ({
							label: p.label,
							issuedAt: p.issued_at ?? null,
							invoice: p.invoice
								? { id: p.invoice.id, label: p.invoice.label, issuedAt: p.invoice.issued_at }
								: null
						})),
						period: raw.credits.period ?? null,
						inPeriod: (raw.credits.in_period ?? []).map((i: any) => ({
							id: i.id,
							label: i.label,
							issuedAt: i.issued_at
						}))
					}
				: null
		};
	}

	static lineToDomain(raw: any): ResolvedFiscalLine {
		return {
			position: raw.position,
			code: raw.code ?? null,
			description: raw.description,
			quantity: raw.quantity ?? null,
			unitPrice: raw.unit_price ?? null,
			vatRateCode: raw.vat_rate_code ?? null,
			vatTaxRateId: raw.vat_tax_rate_id ?? null,
			resolution: {
				source: raw.resolution?.source ?? 'NONE',
				level: raw.resolution?.level ?? 'NONE',
				itemId: raw.resolution?.item_id ?? null,
				reason: raw.resolution?.reason ?? null,
				suggestedItemId: raw.resolution?.suggested_item_id ?? null,
				note: raw.resolution?.note ?? null
			},
			creditHint: raw.credit_hint ?? null,
			paperUnit: raw.paper_unit
				? {
						printed: raw.paper_unit.printed ?? null,
						described: raw.paper_unit.described ?? null,
						content: raw.paper_unit.content
							? {
									quantity: Number(raw.paper_unit.content.quantity),
									code: raw.paper_unit.content.code ?? null
								}
							: null
					}
				: null,
			input: raw.input
				? {
						status: raw.input.status,
						basis: raw.input.basis,
						kind: raw.input.kind ?? null,
						id: raw.input.id ?? null,
						reason: raw.input.reason ?? null,
						candidates: raw.input.candidates ?? []
					}
				: null
		};
	}
}
