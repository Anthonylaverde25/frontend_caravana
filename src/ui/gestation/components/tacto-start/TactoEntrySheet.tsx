import React, { useMemo, useState } from 'react';
import { Checkbox, Stack, TableBody, TableCell, TableHead, TableRow, Typography } from '@mui/material';
import SheetGrid from '@/components/sheet-grid/SheetGrid';
import { PINNED_TAG_LEFT, pinnedStartSx } from '@/components/sheet-grid/pinnedStartSx';
import SheetGridEmptyRow from '@/components/sheet-grid/SheetGridEmptyRow';
import SheetGridGroupRow from '@/components/sheet-grid/SheetGridGroupRow';
import { useGridCellStyles } from '@/components/sheet-grid/useGridCellStyles';
import type { DiagnosisBatchSummary, DiagnosisFemale } from '@/features/gestation/hooks/useServiceOrders';
import type { OrderBull } from '@/core/service-orders/domain/entities/Diagnosis';
import DiagnosisEntryRow, { type BatchOption } from '../diagnosis-entry/DiagnosisEntryRow';
import { entryOf } from '@/core/service-orders/domain/rules/diagnosisEntry';
import type { DiagnosisEntryController } from '../diagnosis-entry/useDiagnosisEntryState';
import TactoSheetToolbar, { TACTO_FILTERS } from './TactoSheetToolbar';
import { type TactoFemaleFilter, groupByBatch, matchesFilter } from './tactoStart';

/** The detail cells after the result: what is typed first, so it needs no sideways scroll. */
const COLUMNS: { label: string; minWidth: number }[] = [
  { label: 'Estadio', minWidth: 112 },
  { label: 'Meses', minWidth: 68 },
  { label: 'Salida / motivo', minWidth: 190 },
  { label: 'Toro', minWidth: 250 },
  { label: 'Nota', minWidth: 160 },
];

/** «3 vientre(s) · 2 preñadas · 66,7 %»: the rate of the served batch, counted over its diagnosed ones. */
function groupCaption(count: number, groups: DiagnosisBatchSummary[]): string {
  // A batch can hold females chosen for the service and others left with the bulls: the rate is the chosen ones'.
  const summary = groups.find((b) => b.entry_kind === 'CHOSEN') ?? groups[0];
  const unplanned = groups.find((b) => b.entry_kind === 'UNPLANNED');
  const heads = `${count} vientre(s)${unplanned ? ` · ${unplanned.females} sin planificar` : ''}`;
  if (!summary || summary.pregnant + summary.empty === 0) return heads;

  const rate = summary.pregnancy_rate === null ? '' : ` · ${summary.pregnancy_rate.toLocaleString('es-AR')} %`;
  return `${heads} · ${summary.pregnant} preñada(s)${rate}`;
}

type Height = number | string | Partial<Record<'xs' | 'sm' | 'md' | 'lg' | 'xl', number | string>>;

interface TactoEntrySheetProps {
  females: DiagnosisFemale[];
  entry: DiagnosisEntryController;
  /** Every batch the order serves (Potreros P17). */
  serviceBatchIds: number[];
  /** The tacto per served batch, for the pregnancy rate of each group (V14). */
  byBatch?: DiagnosisBatchSummary[];
  roundDate: string;
  /** By female: her months place the pregnancy before this service, and the closing will ask. */
  conceptionNotices: Record<number, string>;
  orderBulls: OrderBull[];
  emptyDestinations: BatchOption[];
  allowNotDiagnosed: boolean;
  maxHeight?: Height;
}

/**
 * The tacto sheet: the females of the order grouped by current batch, each with its result for
 * this round. "Sin tactar" is the default and is never sent. Filtering never drops what was
 * typed: "Con resultado" shows it all before saving.
 */
export default function TactoEntrySheet({
  females,
  entry,
  serviceBatchIds,
  byBatch = [],
  roundDate,
  conceptionNotices,
  orderBulls,
  emptyDestinations,
  allowNotDiagnosed,
  maxHeight = 480,
}: TactoEntrySheetProps) {
  const { headSx: head } = useGridCellStyles();
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<TactoFemaleFilter>('pending');
  const term = search.trim().toLowerCase();
  const isStated = (female: DiagnosisFemale) => entryOf(entry.values, female.female_caravan_id).result !== 'UNCHECKED';

  const counts = Object.fromEntries(
    TACTO_FILTERS.map((f) => [f, females.filter((female) => matchesFilter(female, f, roundDate, isStated(female))).length])
  ) as Record<TactoFemaleFilter, number>;
  const groups = useMemo(
    () =>
      groupByBatch(
        females.filter(
          (female) =>
            matchesFilter(female, filter, roundDate, entryOf(entry.values, female.female_caravan_id).result !== 'UNCHECKED') &&
            (term === '' || female.identification.toLowerCase().includes(term))
        ),
        serviceBatchIds
      ),
    [females, filter, roundDate, term, serviceBatchIds, entry.values]
  );
  const shownIds = groups.flatMap((group) => group.females.map((female) => female.female_caravan_id));
  const shownSelected = shownIds.filter((id) => entry.selected.has(id)).length;

  return (
    <Stack spacing={1.5}>
      <TactoSheetToolbar
        search={search}
        onSearch={setSearch}
        filter={filter}
        onFilter={setFilter}
        counts={counts}
        statedCount={counts.stated}
        shownCount={shownIds.length}
        selectedCount={entry.selected.size}
        allowNotDiagnosed={allowNotDiagnosed}
        onSelectShown={() => entry.selectMany(shownIds, true)}
        onClearSelection={() => entry.selectMany([...entry.selected], false)}
        onApply={(result, reason) => entry.setResult([...entry.selected], result, reason ? { not_diagnosed_reason: reason } : {})}
      />

      <SheetGrid minWidth={allowNotDiagnosed ? 1250 : 1170} maxHeight={maxHeight}>
        <TableHead>
          <TableRow>
            <TableCell align="center" sx={{ ...head, width: 44, minWidth: 44, px: 0, ...pinnedStartSx(0, 4) }}>
              <Checkbox
                size="small"
                checked={shownIds.length > 0 && shownSelected === shownIds.length}
                indeterminate={shownSelected > 0 && shownSelected < shownIds.length}
                disabled={shownIds.length === 0}
                onChange={(e) => entry.selectMany(shownIds, e.target.checked)}
              />
            </TableCell>
            <TableCell sx={{ ...head, minWidth: 176, ...pinnedStartSx(PINNED_TAG_LEFT, 4) }}>Vientre · veredicto actual</TableCell>
            <TableCell sx={{ ...head, minWidth: allowNotDiagnosed ? 330 : 250 }}>Resultado</TableCell>
            {COLUMNS.map((column) => (
              <TableCell key={column.label} sx={{ ...head, minWidth: column.minWidth }}>
                {column.label}
              </TableCell>
            ))}
            <TableCell sx={{ ...head, width: 48, borderRight: 0 }} />
          </TableRow>
        </TableHead>
        <TableBody>
          {groups.length === 0 && (
            <SheetGridEmptyRow colSpan={COLUMNS.length + 4}>
              {filter === 'pending' && term === '' ? 'No quedan vientres pendientes de diagnóstico.' : 'Ningún vientre coincide con el filtro.'}
            </SheetGridEmptyRow>
          )}
          {groups.map((group) => {
            const ids = group.females.map((female) => female.female_caravan_id);
            const picked = ids.filter((id) => entry.selected.has(id)).length;
            return (
              <React.Fragment key={group.key}>
                <SheetGridGroupRow
                  pinned
                  colSpan={COLUMNS.length + 4}
                  name={group.batchName}
                  caption={groupCaption(ids.length, byBatch.filter((b) => String(b.batch_id) === group.key))}
                  check={{ checked: picked === ids.length, indeterminate: picked > 0 && picked < ids.length, onChange: (on) => entry.selectMany(ids, on) }}
                  trailing={
                    !group.isServiceBatch && (
                      <Typography variant="caption" color="warning.main" sx={{ fontWeight: 600 }}>
                        Fuera del lote de servicio
                      </Typography>
                    )
                  }
                />
                {group.females.map((female) => {
                  const id = female.female_caravan_id;
                  return (
                    <DiagnosisEntryRow
                      key={id}
                      female={female}
                      value={entryOf(entry.values, id)}
                      selected={entry.selected.has(id)}
                      problem={entry.flagged[id]}
                      conceptionNotice={conceptionNotices[id]}
                      orderBulls={orderBulls}
                      emptyDestinations={emptyDestinations}
                      serviceBatchIds={serviceBatchIds}
                      allowNotDiagnosed={allowNotDiagnosed}
                      roundDate={roundDate}
                      onToggleSelected={() => entry.toggleSelected(id)}
                      onResult={(result) => entry.setResult([id], result)}
                      onChange={(patch) => entry.update(id, patch)}
                    />
                  );
                })}
              </React.Fragment>
            );
          })}
        </TableBody>
      </SheetGrid>
    </Stack>
  );
}
