import { Box, ButtonBase } from '@mui/material';

export const PADDOCK_TABS = ['summary', 'novelties', 'batches', 'movements'] as const;
export type PaddockTab = (typeof PADDOCK_TABS)[number];

const LABEL: Record<PaddockTab, string> = {
	summary: 'Resumen',
	novelties: 'Novedades',
	batches: 'Lotes',
	movements: 'Movimientos'
};

interface PaddockProfileTabsProps {
	value: PaddockTab;
	counts: Partial<Record<PaddockTab, number>>;
	onChange: (tab: PaddockTab) => void;
}

/** The sections of the paddock page, drawn like those of the batch page (HerdBatchTabs). */
export default function PaddockProfileTabs({ value, counts, onChange }: PaddockProfileTabsProps) {
	return (
		<Box
			component="nav"
			aria-label="Secciones del potrero"
			sx={{ display: 'flex', flexWrap: 'wrap', columnGap: 3 }}
		>
			{PADDOCK_TABS.map((tab) => {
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
