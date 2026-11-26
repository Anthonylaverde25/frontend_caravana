import { useEffect, useRef } from 'react';
import { useSearchParams } from 'react-router';
import { useBirthOrder } from '@/features/birth-orders/hooks/useBirthOrder';
import type { BirthOrder, BirthOrderAnimal } from '@/features/birth-orders/types';
import { isOpenBirthLine } from '@/features/birth-orders/types';
import { periodOf } from '@/ui/birth-orders/components/birthOrderFormat';
import { usePar01Print, type Par01PrintFemale } from '../templates/par01/Par01PrintContext';

const currentBatchNameOf = (animal: BirthOrderAnimal): string =>
  animal.current_batch_name ?? animal.source_batch_name ?? 'Sin lote asignado';

const currentBatchIdOf = (animal: BirthOrderAnimal): number | null =>
  animal.current_batch_id ?? animal.source_batch_id ?? null;

const compareFemaleWithinLot = (a: BirthOrderAnimal, b: BirthOrderAnimal): number =>
  Number(b.status === 'OVERDUE') - Number(a.status === 'OVERDUE') ||
  (a.estimated_due_date ?? '9999').localeCompare(b.estimated_due_date ?? '9999') ||
  (a.identification ?? '').localeCompare(b.identification ?? '');

/**
 * Loads the birth order behind PAR-01 (`?birthOrderId=` or chosen in drawer). Groups open females by
 * their *current* batch (`current_batch_id ?? source_batch_id`) so the round walks to where each cow
 * actually is today, sorting overdue first then soonest due date.
 */
export function usePar01OrderPrint() {
  const [searchParams] = useSearchParams();
  const print = usePar01Print();
  const requested = Number(searchParams.get('birthOrderId')) || null;
  const didApplyUrl = useRef(false);

  useEffect(() => {
    if (didApplyUrl.current || !requested) return;

    didApplyUrl.current = true;
    print.setBirthOrderId(requested);
    print.setMode('from_order');
  }, [requested]);

  const { data: order } = useBirthOrder(print.mode === 'from_order' ? print.birthOrderId : null);
  const applied = useRef<string | null>(null);

  useEffect(() => {
    if (print.mode !== 'from_order' || !order) {
      applied.current = null;
      return;
    }

    const key = `${order.id}:${order.status}:${order.pending_head_count}:${order.overdue_head_count}:${order.resolved_head_count}`;

    if (applied.current === key) return;

    applied.current = key;
    apply(order);
  }, [order, print.mode, print.birthOrderId]);

  const apply = (source: BirthOrder) => {
    const isClosed = !source.is_open && !source.is_editable;
    const lines = !isClosed ? source.animals.filter((a) => isOpenBirthLine(a.status)) : source.animals;
    const distinctBatches = new Set(lines.map((a) => currentBatchIdOf(a) ?? -1));
    const multiLot = distinctBatches.size > 1;

    const sorted = [...lines].sort((a, b) => {
      if (multiLot) {
        const batchCmp = currentBatchNameOf(a).localeCompare(currentBatchNameOf(b));
        if (batchCmp !== 0) return batchCmp;
      }
      return compareFemaleWithinLot(a, b);
    });

    const mapped: Par01PrintFemale[] = sorted.map((line) => ({
      motherId: line.caravan_id,
      motherIdentification: line.identification ?? '',
      overdueReportedAt: line.overdue_reported_at,
      estimatedDueDate: line.estimated_due_date,
      currentBatchId: currentBatchIdOf(line),
      currentBatchName: currentBatchNameOf(line),
      status: line.status,
      outcome: line.outcome,
      outcomeLabel: line.outcome_label,
      eventDate: line.event_date,
      calfIdentification: line.calf_identification,
      calfSex: line.calf_sex,
      lossReasonLabel: line.loss_reason_label,
      unplanned: line.unplanned
    }));

    const batchNames = [...new Set(mapped.map((f) => f.currentBatchName).filter(Boolean))];

    print.setOrderLockReason(
      source.is_editable
        ? 'Es un borrador: emitilo para imprimirlo.'
        : isClosed
          ? `Orden ${source.status_label.toLowerCase()}: la planilla es sólo de consulta.`
          : null
    );

    print.setHeader({
      orden_paricion: source.is_editable ? '' : source.code,
      orden_es_borrador: source.is_editable,
      lote: batchNames.length === 1 ? (batchNames[0] ?? '') : batchNames.length > 1 ? 'Varios' : '',
      periodo: periodOf(source),
      responsable: source.responsable ?? '',
      status: source.status,
      statusLabel: source.status_label,
      headCount: source.head_count,
      pendingCount: source.pending_head_count,
      resolvedCount: source.resolved_head_count,
      overdueCount: source.overdue_head_count,
      isClosed
    });

    print.setFemales(mapped);
  };

  return order ?? null;
}
