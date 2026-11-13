import { useState } from 'react';
import { useNavigate } from 'react-router';
import { Pagination, Stack, ToggleButton, ToggleButtonGroup } from '@mui/material';
import { useFiscalDocuments } from '@/features/fiscal/hooks/useFiscalDocuments';
import FiscalDocumentsGrid from '@/ui/fiscal-documents/components/list/FiscalDocumentsGrid';
import PartnerSection, { PartnerSectionAction } from './summary/PartnerSection';

interface PartnerDocumentsTabProps {
	partnerId: number;
}

/** Fiscal documents issued by this partner (invoices, credit notes, delivery notes, tickets). */
export default function PartnerDocumentsTab({ partnerId }: PartnerDocumentsTabProps) {
	const navigate = useNavigate();
	const [status, setStatus] = useState<'REGISTERED' | 'VOIDED'>('REGISTERED');
	const [page, setPage] = useState(1);

	const { data, isLoading } = useFiscalDocuments({
		providerId: partnerId,
		status,
		page
	});
	const pages = data ? Math.max(1, Math.ceil(data.total / data.perPage)) : 1;

	return (
		<PartnerSection
			title="Comprobantes de proveedor"
			actions={
				<Stack direction="row" spacing={2} alignItems="center">
					<ToggleButtonGroup
						size="small"
						exclusive
						value={status}
						onChange={(_, next: 'REGISTERED' | 'VOIDED' | null) => {
							if (!next) return;
							setStatus(next);
							setPage(1);
						}}
						sx={{ '& .MuiToggleButton-root': { textTransform: 'none', fontSize: '0.78rem', height: 28, px: 1.5 } }}
					>
						<ToggleButton value="REGISTERED">Registrados</ToggleButton>
						<ToggleButton value="VOIDED">Anulados</ToggleButton>
					</ToggleButtonGroup>
					<PartnerSectionAction
						label="Cargar comprobante"
						onClick={() => navigate(`/fiscal-documents/new?provider=${partnerId}`)}
					/>
				</Stack>
			}
		>
			<FiscalDocumentsGrid
				documents={data?.data ?? []}
				loading={isLoading}
				emptyMessage={
					status === 'VOIDED'
						? 'No hay comprobantes anulados de este proveedor.'
						: 'Todavía no hay comprobantes registrados de este proveedor.'
				}
				summary={data?.summary ?? null}
				listsDeliveryNotes={false}
				onOpen={(doc) => navigate(`/fiscal-documents/${doc.id}`)}
				onOpenOperation={(id) => navigate(`/item-documents/${id}`)}
			/>
			{pages > 1 && (
				<Pagination
					count={pages}
					page={page}
					onChange={(_, nextPage) => setPage(nextPage)}
					sx={{ alignSelf: 'center' }}
				/>
			)}
		</PartnerSection>
	);
}

