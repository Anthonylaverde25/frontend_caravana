import { useEffect, useMemo, useState } from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import {
  conceptionNotices,
  datedPregnancies,
} from "@/core/service-orders/domain/rules/conceptionNotices";
import type { DiagnosisEntryState } from "@/core/service-orders/domain/rules/diagnosisEntry";
import { closingRepository } from "../closingRepository";

const TYPING_PAUSE_MS = 500;

/**
 * Notices by female, while the tacto is being typed, of the months the closing will ask about. The
 * API decides which ones, with the rule of the closing itself; nothing is saved. It is only an
 * early notice: if it cannot be read the tacto goes on, and the closing still asks.
 */
export function useConceptionNotices(
  orderId: number,
  roundDate: string,
  entries: DiagnosisEntryState,
) {
  const typed = JSON.stringify(datedPregnancies(entries));
  const [settled, setSettled] = useState(typed);

  useEffect(() => {
    const timer = setTimeout(() => setSettled(typed), TYPING_PAUSE_MS);

    return () => clearTimeout(timer);
  }, [typed]);

  const { data } = useQuery({
    queryKey: [
      "service-orders",
      orderId,
      "conception-notices",
      roundDate,
      settled,
    ],
    queryFn: () =>
      closingRepository.questionsOf(orderId, roundDate, JSON.parse(settled)),
    enabled: settled !== "[]" && roundDate !== "",
    placeholderData: keepPreviousData,
    retry: false,
  });

  return useMemo(
    () => conceptionNotices(data?.conception_questions ?? [], entries),
    [data, entries],
  );
}
