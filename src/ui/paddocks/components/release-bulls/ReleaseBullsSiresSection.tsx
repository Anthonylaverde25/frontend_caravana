import React, { useMemo } from 'react';
import {
	Button,
	Checkbox,
	InputAdornment,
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
import { partitionFitSires, resolveSireAdmission } from '@/core/caravans/domain/rules/resolveSireAdmission';
import { usePreServiceBulls } from '@/features/gestation/hooks/usePreServiceBulls';
import SheetGrid from '@/components/sheet-grid/SheetGrid';
import SheetGridEmptyRow from '@/components/sheet-grid/SheetGridEmptyRow';
import SheetGridTagCell from '@/components/sheet-grid/SheetGridTagCell';
import { useGridCellStyles } from '@/components/sheet-grid/useGridCellStyles';
import SireAdmissionChip from '@/ui/batches/components/dialogs/start-service/SireAdmissionChip';
import UnfitSiresNote from '@/ui/gestation/components/service-orders/UnfitSiresNote';

interface ReleaseBullsSiresSectionProps {
	availableMales: Caravan[];
	selectedMaleIds: number[];
	setSelectedMaleIds: React.Dispatch<React.SetStateAction<number[]>>;
	maleSearch: string;
	setMaleSearch: (value: string) => void;
}

/**
 * Compact bull picker for «Soltar toros» using the canonical SheetGrid and existing sire fitness rules.
 */
export default function ReleaseBullsSiresSection({
	availableMales,
	selectedMaleIds,
	setSelectedMaleIds,
	maleSearch,
	setMaleSearch
}: ReleaseBullsSiresSectionProps) {
	const { headSx, indexSx, textCellSx, zebraBg, selectedBg } = useGridCellStyles();
	const { data: preServiceBulls = [] } = usePreServiceBulls();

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

	const eligibleIds = useMemo(() => filteredMales.map((m) => m.id!), [filteredMales]);
	const allSelected = eligibleIds.length > 0 && eligibleIds.every((id) => selectedMaleIds.includes(id));
	const someSelected = eligibleIds.some((id) => selectedMaleIds.includes(id)) && !allSelected;

	const toggleMale = (maleId: number) =>
		setSelectedMaleIds((prev) => (prev.includes(maleId) ? prev.filter((id) => id !== maleId) : [...prev, maleId]));

	const toggleAll = () => {
		const idSet = new Set(eligibleIds);
		setSelectedMaleIds((prev) =>
			allSelected ? prev.filter((id) => !idSet.has(id)) : Array.from(new Set([...prev, ...eligibleIds]))
		);
	};

	return (
		<Stack spacing={1.25}>
			<Stack
				direction="row"
				alignItems="baseline"
				justifyContent="space-between"
				spacing={1}
			>
				<Typography sx={{ fontSize: '0.88rem', fontWeight: 700, color: 'text.primary' }}>
					Toros a soltar
				</Typography>
				<Typography sx={{ fontSize: '0.75rem', color: 'text.secondary' }}>
					{`${filteredMales.length} apto(s) · siguen en su Torada, marcados en servicio`}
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
							fontSize: '0.76rem',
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
								fontSize: '0.76rem',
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
				maxHeight={300}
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
							sx={{ ...headSx, width: 130 }}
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
						filteredMales.map((male, index) => {
							const checked = selectedMaleIds.includes(male.id!);
							const health = bullHealthMap.get(male.id!);
							const admission = resolveSireAdmission(male, health);
							const caption =
								[male.breed, male.teeth ? `${male.teeth}D` : null].filter(Boolean).join(' · ') ||
								undefined;

							return (
								<TableRow
									key={male.id}
									hover
									onClick={() => toggleMale(male.id!)}
									sx={{
										cursor: 'pointer',
										bgcolor: checked ? selectedBg : index % 2 === 1 ? zebraBg : undefined
									}}
								>
									<TableCell sx={indexSx}>
										<Checkbox
											size="small"
											checked={checked}
											sx={{ p: 0.25 }}
										/>
									</TableCell>
									<SheetGridTagCell
										tag={male.identification}
										caption={caption}
									/>
									<TableCell sx={textCellSx}>{male.batch_name ?? 'Torada General'}</TableCell>
									<TableCell
										align="right"
										sx={{ ...textCellSx, fontVariantNumeric: 'tabular-nums' }}
									>
										{male.current_weight ? `${male.current_weight} kg` : '—'}
									</TableCell>
									<TableCell
										align="center"
										sx={{ ...textCellSx, fontVariantNumeric: 'tabular-nums' }}
									>
										{health?.scrotal_circumference_cm
											? `${health.scrotal_circumference_cm} cm`
											: '—'}
									</TableCell>
									<TableCell
										align="center"
										sx={{ ...textCellSx, px: 1 }}
									>
										<SireAdmissionChip admission={admission} />
									</TableCell>
								</TableRow>
							);
						})
					)}
				</TableBody>
			</SheetGrid>
		</Stack>
	);
}
