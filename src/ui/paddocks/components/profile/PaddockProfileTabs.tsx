import { Box, ButtonBase } from '@mui/material';
import type { PaddockKind } from '@/core/paddocks/domain/entities/Paddock';
import { useActiveTabInView } from '@/hooks/useActiveTabInView';

export const PADDOCK_TABS = ['summary', 'novelties', 'batches', 'movements', 'land-use', 'waterlogging'] as const;
export type PaddockTab = (typeof PADDOCK_TABS)[number];

/** A pen is a facility: it has no land use and no water recorded. */
export const paddockTabs = (kind: PaddockKind): PaddockTab[] =>
	PADDOCK_TABS.filter((tab) => kind === 'PASTURE' || (tab !== 'land-use' && tab !== 'waterlogging'));

const LABEL: Record<PaddockTab, string> = {
	summary: 'Resumen',
	novelties: 'Novedades',
	batches: 'Lotes',
	movements: 'Movimientos',
	'land-use': 'Uso del suelo',
	waterlogging: 'Anegamiento'
};

interface PaddockProfileTabsProps {
	kind: PaddockKind;
	value: PaddockTab;
	counts: Partial<Record<PaddockTab, number>>;
	onChange: (tab: PaddockTab) => void;
}

/** The sections of the paddock page, drawn like those of the batch page (HerdBatchTabs). */
export default function PaddockProfileTabs({ kind, value, counts, onChange }: PaddockProfileTabsProps) {
	const strip = useActiveTabInView<HTMLElement>(value);

	return (
		<Box
			ref={strip}
			component="nav"
			aria-label="Secciones del potrero"
			sx={{ display: 'flex', overflowX: 'auto', scrollbarWidth: 'none', '& > *': { flexShrink: 0, whiteSpace: 'nowrap' }, columnGap: 3 }}
		>
			{paddockTabs(kind).map((tab) => {
				const active = tab === value;
				const count = counts[tab] ?? 0;

				return (
					<ButtonBase
						key={tab}
						onClick={() => onChange(tab)}
						aria-current={active ? 'page' : undefined}
						sx={{
							py: 1.25,
							fontSize: '0.82rem',
							fontWeight: active ? 600 : 400,
							color: active ? 'text.primary' : 'text.secondary',
							borderBottom: 2,
							borderColor: active ? 'text.primary' : 'transparent',
							'&:hover': { color: 'text.primary' }
						}}
					>
						{LABEL[tab]}
						{count > 0 && (
							<Box
								component="span"
								sx={{ ml: 0.75, fontWeight: 600, color: 'text.primary' }}
							>
								{count}
							</Box>
						)}
					</ButtonBase>
				);
			})}
		</Box>
	);
}
