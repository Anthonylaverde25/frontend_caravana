import { describe, expect, it } from "vitest";
import type { ConceptionQuestion } from "../entities/Closing";
import { conceptionNotices, datedPregnancies } from "./conceptionNotices";
import { type DiagnosisEntryValue, EMPTY_ENTRY } from "./diagnosisEntry";

const row = (extra: Partial<DiagnosisEntryValue>): DiagnosisEntryValue => ({
  ...EMPTY_ENTRY,
  ...extra,
});
const pregnant = (gestation_months: number | null) =>
  row({ result: "PREGNANT", gestation_months });
const question = (females: [number, number][]): ConceptionQuestion => ({
  key: "249:2026-08-01",
  order_id: 249,
  order_code: "SO-2026-014",
  title: "",
  context: [],
  options: [],
  females: females.map(([caravan_id, months]) => ({
    caravan_id,
    identification: `RH-${caravan_id}`,
    months,
  })),
});

describe("the notice of months earlier than the service", () => {
  it("only checks pregnant rows with usable months", () => {
    const entries = {
      1: pregnant(5),
      2: pregnant(null),
      3: row({ result: "EMPTY" }),
      4: pregnant(55),
      5: pregnant(0),
    };

    expect(datedPregnancies(entries).map((r) => r.caravan_id)).toEqual([1]);
  });

  it("tells it on the rows the closing would ask about", () => {
    expect(
      conceptionNotices([question([[1, 5]])], {
        1: pregnant(5),
        2: pregnant(3),
      }),
    ).toEqual({
      1: "Con 5 meses, ya estaría preñada cuando empezó este servicio. Se pregunta al cerrar.",
    });
  });

  it("says nothing once the months or the result changed", () => {
    const questions = [
      question([
        [1, 5],
        [2, 4.5],
      ]),
    ];

    expect(
      conceptionNotices(questions, {
        1: pregnant(3),
        2: row({ result: "EMPTY" }),
      }),
    ).toEqual({});
  });

  it("says nothing of a female recorded before and not touched in this round", () => {
    expect(conceptionNotices([question([[9, 5]])], { 1: pregnant(3) })).toEqual(
      {},
    );
  });
});
