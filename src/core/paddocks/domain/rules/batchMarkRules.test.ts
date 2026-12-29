import { describe, expect, it } from "vitest";
import { batchMarks } from "./batchMarkRules";

const on = (marks: ReturnType<typeof batchMarks>) =>
  marks.filter((m) => m.on).map((m) => m.label);

describe("batchMarks", () => {
  it("always tells the three marks, in the same order", () => {
    const kinds = ["service", "unplanned", "water"];

    expect(
      batchMarks({ serviceFemales: 0, unplannedFemales: 0 }, null).map(
        (m) => m.kind,
      ),
    ).toEqual(kinds);
    expect(
      batchMarks(
        { serviceFemales: 3, unplannedFemales: 1 },
        { extent: "TOTAL" },
      ).map((m) => m.kind),
    ).toEqual(kinds);
  });

  it("lights none in a batch without bulls in a dry paddock", () => {
    expect(
      on(batchMarks({ serviceFemales: 0, unplannedFemales: 0 }, null)),
    ).toEqual([]);
  });

  it("tells a chosen service from bulls nobody planned", () => {
    expect(
      on(batchMarks({ serviceFemales: 3, unplannedFemales: 0 }, null)),
    ).toEqual(["En servicio"]);
    expect(
      on(batchMarks({ serviceFemales: 0, unplannedFemales: 2 }, null)),
    ).toEqual(["Con toros, sin planificar"]);
  });

  it("lights both when some females of the batch were chosen and others were not", () => {
    expect(
      on(batchMarks({ serviceFemales: 3, unplannedFemales: 1 }, null)),
    ).toEqual(["En servicio", "Con toros, sin planificar"]);
  });

  it("says how much of its paddock is under water", () => {
    const none = { serviceFemales: 0, unplannedFemales: 0 };

    expect(on(batchMarks(none, { extent: "TOTAL" }))).toEqual(["Anegado"]);
    expect(on(batchMarks(none, { extent: "PARTIAL" }))).toEqual([
      "Anegado en parte",
    ]);
  });
});
