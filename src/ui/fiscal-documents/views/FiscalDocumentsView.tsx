import { ReactNode, useState } from 'react';
import { useNavigate } from 'react-router';
import { Box, Button, Pagination, Stack } from '@mui/material';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import ViewLayout from 'src/components/ViewLayout';
import { cascadeEndMs, cascadeSx } from 'src/components/motion/entranceMotion';
import { useEntranceOnce } from 'src/components/motion/useEntranceOnce';
import { useFiscalDocuments } from '@/features/fiscal/hooks/useFiscalDocuments';
import FiscalDocumentsToolbar, { KindFilter } from '../components/list/FiscalDocumentsToolbar';
import FiscalDocumentsGrid from '../components/list/FiscalDocumentsGrid';

const ENTRANCE_END_MS = cascadeEndMs({ block: 2 });

const PRIMARY_BUTTON = {
	bgcolor: 'primary.main',
	borderRadius: '6px',
	px: 3,
	fontWeight: 700,
	textTransform: 'none',
	boxShadow: 'none',
	'&:hover': { bgcolor: 'primary.dark' }
} as const;

interface FiscalDocumentsViewProps {
	subHeader?: ReactNode;
}

/** `/fiscal-documents`: the register of the providers' invoices, credit notes, tickets and delivery notes (DS14). */
export default function FiscalDocumentsView({ subHeader }: FiscalDocumentsViewProps = {}) {
	const navigate = useNavigate();
	const [search, setSearch] = useState('');
	const [kind, setKind] = useState<KindFilter>('ALL');
	const [status, setStatus] = useState<'REGISTERED' | 'VOIDED'>('REGISTERED');
	const [dates, setDates] = useState({ from: '', to: '' });
	const [page, setPage] = useState(1);

	const { data, isLoading } = useFiscalDocuments({
		search: search.trim() || undefined,
		kind: kind === 'ALL' ? undefined : kind,
		status,
		from: dates.from || undefined,
		to: dates.to || undefined,
		page
	});
	const pages = data ? Math.max(1, Math.ceil(data.total / data.perPage)) : 1;
	const entering = useEntranceOnce(ENTRANCE_END_MS);

	return (
		<ViewLayout
			title="Comprobantes de proveedores"
			subtitle="Facturas, notas de crédito, tickets y remitos. Lo que lleva stock entra al almacén al registrarlos."
			subHeader={subHeader}
			actions={
				<Button
					variant="contained"
					startIcon={<FuseSvgIcon size={20}>heroicons-outline:plus-circle</FuseSvgIcon>}
					onClick={() => navigate('/fiscal-documents/new')}
					sx={PRIMARY_BUTTON}
				>
					Cargar comprobante
				</Button>
			}
		>
			<Stack
				spacing={2}
				component="main"
			>
				<Box sx={entering ? cascadeSx({ block: 0 }) : undefined}>
					<FiscalDocumentsToolbar
						search={search}
						onSearch={(v) => {
							setSearch(v);
							setPage(1);
						}}
						kind={kind}
						onKind={(v) => {
							setKind(v);
							setPage(1);
						}}
						status={status}
						onStatus={(v) => {
							setStatus(v);
							setPage(1);
						}}
						from={dates.from}
						to={dates.to}
						onDates={(from, to) => {
							setDates({ from, to });
							setPage(1);
						}}
						summary={data?.summary ?? null}
					/>
				</Box>
				<Box sx={entering ? cascadeSx({ block: 1 }) : undefined}>
					<FiscalDocumentsGrid
						documents={data?.data ?? []}
						loading={isLoading}
						emptyMessage={
							status === 'VOIDED'
								? 'No hay comprobantes anulados.'
								: 'Todavía no hay comprobantes con estos filtros.'
						}
						summary={data?.summary ?? null}
						listsDeliveryNotes={kind === 'DELIVERY_NOTE'}
						onOpen={(d) => navigate(`/fiscal-documents/${d.id}`)}
						onOpenOperation={(id) => navigate(`/item-documents/${id}`)}
					/>
				</Box>
				{pages > 1 && (
					<Pagination
						count={pages}
						page={page}
						onChange={(_, p) => setPage(p)}
						sx={{ alignSelf: 'center', ...(entering ? cascadeSx({ block: 2 }) : {}) }}
					/>
				)}
			</Stack>
		</ViewLayout>
	);
}
