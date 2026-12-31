import React, { useMemo } from 'react';
import {
	Button,
	Checkbox,
	InputAdornment,
	Paper,
	Stack,
	TableBody,
	TableCell,
	TableHead,
	TableRow,
	TextField,
	Typography
} from '@mui/material';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import type { Caravan } from '@/core/caravans/domain/entities/Caravan';
import { partitionFitSires } from '@/core/caravans/domain/rules/resolveSireAdmission';
import { usePreServiceBulls } from '@/features/gestation/hooks/usePreServiceBulls';
import { useBusyBulls } from '@/features/gestation/hooks/useServiceOrderIssuance';
import SheetGrid from '@/components/sheet-grid/SheetGrid';
import SheetGridEmptyRow from '@/components/sheet-grid/SheetGridEmptyRow';
import { useGridCellStyles } from '@/components/sheet-grid/useGridCellStyles';
import UnfitSiresNote from '@/ui/gestation/components/service-orders/UnfitSiresNote';
import { sectionTitleSx } from '@/ui/weaning-orders/components/form/formStyles';
import ReleaseBullsSireRow from './ReleaseBullsSireRow';
import { useHealthRetirementGate } from '@/ui/gestation/components/service-orders/health-retirement/useHealthRetirementGate';

interface ReleaseBullsSiresSectionProps {
	availableMales: Caravan[];
	selectedMaleIds: number[];
	setSelectedMaleIds: React.Dispatch<React.SetStateAction<number[]>>;
	maleSearch: string;
	setMaleSearch: (value: string) => void;
	/** The day the bulls go out: who was elsewhere on it cannot be picked. */
	onDay: string;
}

/**
 * Compact bull picker for «Soltar toros» using the canonical SheetGrid and existing sire fitness rules.
 * A bull already out on another service is shown with its order and cannot be picked.
 */
export default function ReleaseBullsSiresSection({
	availableMales,
	selectedMaleIds,
	setSelectedMaleIds,
	maleSearch,
	setMaleSearch,
	onDay
}: ReleaseBullsSiresSectionProps) {
	const { headSx } = useGridCellStyles();
	const { data: preServiceBulls = [] } = usePreServiceBulls();
	const { data: busyBulls } = useBusyBulls(true, onDay);
	const healthGate = useHealthRetirementGate();

	const bullHealthMap = useMemo(() => new Map(preServiceBulls.map((b) => [b.caravan_id, b])), [preServiceBulls]);

	const { fit: fitMales, unfitCount } = useMemo(
		() => partitionFitSires(availableMales, bullHealthMap),
		[availableMales, bullHealthMap]
	);

	const filteredMales = useMemo(() => {
		const term = maleSearch.trim().toLowerCase();

		if (!term) return fitMales;

		return fitMales.filter(
			(m) =>
				m.identification?.toLowerCase().includes(term) ||
				m.batch_name?.toLowerCase().includes(term) ||
				m.breed?.toLowerCase().includes(term)
		);
	}, [fitMales, maleSearch]);

	const eligibleIds = useMemo(
		// A bull left alone by an ended service can be taken by this new order.
		() => filteredMales.filter((m) => !busyBulls?.get(m.id!) || busyBulls.get(m.id!)!.left_alone).map((m) => m.id!),
		[filteredMales, busyBulls]
	);
	const allSelected = eligibleIds.length > 0 && eligibleIds.every((id) => selectedMaleIds.includes(id));
	const someSelected = eligibleIds.some((id) => selectedMaleIds.includes(id)) && !allSelected;

	const toggleMale = (maleId: number) => {
		if (selectedMaleIds.includes(maleId)) {
			setSelectedMaleIds((prev) => prev.filter((id) => id !== maleId));
			return;
		}
		healthGate.guard(maleId, () => setSelectedMaleIds((prev) => (prev.includes(maleId) ? prev : [...prev, maleId])));
	};

	// «Marcar visibles» leaves out who left his last service for health: each one is asked about.
	const toggleAll = () => {
		const bulk = eligibleIds.filter((id) => !healthGate.retiredFor(id));
		setSelectedMaleIds((prev) =>
			allSelected ? prev.filter((id) => !eligibleIds.includes(id)) : Array.from(new Set([...prev, ...bulk]))
		);
	};

	return (
		<Paper
			variant="outlined"
			sx={{ p: 2, borderRadius: '8px' }}
		>
			<Stack spacing={1.5}>
				<Stack
					direction="row"
					alignItems="baseline"
					justifyContent="space-between"
					flexWrap="wrap"
					useFlexGap
					spacing={1}
				>
					<Typography sx={sectionTitleSx}>4. Toros a soltar</Typography>
					<Typography sx={{ fontSize: 'min', color: 'text.secondary' }}>
						{`${eligibleIds.length} disponible(s) · siguen en su Torada, marcados en servicio`}
					</Typography>
				</Stack>

				<Stack
					direction={{ xs: 'column', sm: 'row' }}
					spacing={1}
					alignItems={{ sm: 'center' }}
				>
					<TextField
						size="small"
						placeholder="Buscar toro por caravana, raza o lote…"
						value={maleSearch}
						onChange={(e) => setMaleSearch(e.target.value)}
						sx={{ flex: 1 }}
						InputProps={{
							startAdornment: (
								<InputAdornment position="start">
									<FuseSvgIcon
										size={16}
										color="action"
									>
										heroicons-outline:magnifying-glass
									</FuseSvgIcon>
								</InputAdornment>
							)
						}}
					/>
					<Stack
						direction="row"
						spacing={0.5}
						alignItems="center"
					>
						<Button
							size="small"
							variant="text"
							disabled={eligibleIds.length === 0}
							onClick={toggleAll}
							sx={{
								textTransform: 'none',
								fontSize: 'support',
								fontWeight: 600,
								borderRadius: '6px',
								bgcolor: 'action.hover',
								color: 'text.primary',
								px: 1.25,
								'&:hover': { bgcolor: 'action.selected' }
							}}
						>
							{allSelected ? 'Quitar visibles' : 'Marcar visibles'}
						</Button>
						{selectedMaleIds.length > 0 && (
							<Button
								size="small"
								variant="text"
								onClick={() => setSelectedMaleIds([])}
								sx={{
									textTransform: 'none',
									fontSize: 'support',
									fontWeight: 600,
									color: 'text.secondary',
									borderRadius: '6px'
								}}
							>
								Limpiar
							</Button>
						)}
					</Stack>
				</Stack>

				<UnfitSiresNote count={unfitCount} />

				<SheetGrid
					minWidth={560}
					maxHeight={380}
				>
					<TableHead>
						<TableRow>
							<TableCell
								align="center"
								sx={{ ...headSx, width: 44, px: 0 }}
							>
								<Checkbox
									size="small"
									checked={allSelected}
									indeterminate={someSelected}
									disabled={eligibleIds.length === 0}
									onChange={toggleAll}
									sx={{ p: 0.25 }}
								/>
							</TableCell>
							<TableCell sx={{ ...headSx, minWidth: 135 }}>Caravana</TableCell>
							<TableCell sx={{ ...headSx, minWidth: 130 }}>Lote actual</TableCell>
							<TableCell
								align="right"
								sx={{ ...headSx, width: 92 }}
							>
								Peso
							</TableCell>
							<TableCell
								align="center"
								sx={{ ...headSx, width: 82 }}
							>
								C.E.
							</TableCell>
							<TableCell
								align="center"
								sx={{ ...headSx, width: 180 }}
							>
								Aptitud
							</TableCell>
						</TableRow>
					</TableHead>
					<TableBody>
						{filteredMales.length === 0 ? (
							<SheetGridEmptyRow colSpan={6}>
								No se encontraron toros aptos con el filtro actual.
							</SheetGridEmptyRow>
						) : (
							filteredMales.map((male, index) => (
								<ReleaseBullsSireRow
									key={male.id}
									index={index}
									male={male}
									checked={selectedMaleIds.includes(male.id!)}
									busy={busyBulls?.get(male.id!)}
									health={bullHealthMap.get(male.id!)}
									retired={healthGate.retiredFor(male.id)}
									onToggle={() => toggleMale(male.id!)}
								/>
							))
						)}
					</TableBody>
				</SheetGrid>
			</Stack>
			{healthGate.dialog}
		</Paper>
	);
}
