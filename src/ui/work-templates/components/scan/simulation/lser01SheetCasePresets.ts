import { SimulationPreset } from "./types";

/**
 * LSER-01 presets (Potreros 2.8): sheets printed from a planned natural service. They run against
 * the planned orders of ServiceOnOperationalBatchTestSeeder:
 *  - "Srv Plan Vientres 1" (SRV-PV-01..05) + "Srv Plan Vientres 2" (SRV-PQ-01..04) in
 *    "Srv Potrero Plan", one order with bull SRV-TR-09.
 *  - "Srv Rodeo Descarte" (SRV-DS-01..04 eligible, SRV-DS-05 excluded as CUT), bull SRV-TR-06
 *    never evaluated.
 *  - Free bulls in "Srv Torada Descanso": SRV-TR-04 APT, SRV-TR-07 APT but excluded (RESTING),
 *    SRV-TR-08 UNFIT.
 * Order codes and batch IDs change with each database, so the presets name the order by its batch
 * and each row by its batch name: the review resolves both. A sheet that starts its order leaves it
 * started: rerun the seeder before repeating it.
 *     php artisan tenants:seed --class=ServiceOnOperationalBatchTestSeeder
 */

const REQUIRES = " Requiere ServiceOnOperationalBatchTestSeeder.";
export const LSER01_TITLE = "Inicio de Servicio — Orden Planificada";
const PLAN_1 = "Srv Plan Vientres 1";
const PLAN_2 = "Srv Plan Vientres 2";
export const LSER01_CULL = "Srv Rodeo Descarte";

const today = () => new Date().toISOString().slice(0, 10);

/** One row per female: [tag, batch written next to her]. */
export const lser01Rows = (rows: [string, string][]) =>
  rows.map(([caravana, lote], index) => ({ id: index + 1, caravana, lote_id: lote, observations: "", confidence: 0.98 }));

export const lser01Context = (orden: string, toros: string[], observaciones: string) => ({
  service_order_id: null,
  orden,
  start_date: today(),
  paddock_id: null,
  potrero: "",
  toros,
  responsable: "Encargado de manga",
  observaciones,
});

/** The two batches of the planned order, every female present. */
export const LSER01_PLAN_ROWS: [string, string][] = [
  ...["SRV-PV-01", "SRV-PV-02", "SRV-PV-03", "SRV-PV-04", "SRV-PV-05"].map((t): [string, string] => [t, PLAN_1]),
  ...["SRV-PQ-01", "SRV-PQ-02", "SRV-PQ-03", "SRV-PQ-04"].map((t): [string, string] => [t, PLAN_2]),
];
export const LSER01_PLAN_ORDER = PLAN_1;

const sheetCase = (
  label: string,
  description: string,
  toros: string[],
  rows: [string, string][],
  mockErrors?: SimulationPreset["mockErrors"],
): SimulationPreset => ({
  templateCode: "LSER-01",
  scenario: "SHEET_CASES",
  scenarioLabel: label,
  scenarioDescription: description + REQUIRES,
  templateTitle: LSER01_TITLE,
  category: "REPRODUCTIVE",
  context: lser01Context(PLAN_1, toros, "Caso de prueba de la planilla de inicio."),
  rows: lser01Rows(rows),
  mockErrors,
});

export const LSER01_SHEET_CASES: SimulationPreset[] = [
  sheetCase(
    "🟢 Toro cambiado en la manga (SRV-TR-09 tachado, SRV-TR-04 escrito)",
    "El toro planificado no salió y se anotó otro a mano: la orden se inicia con SRV-TR-04.",
    ["SRV-TR-04"],
    LSER01_PLAN_ROWS,
  ),
  sheetCase(
    "🟡 Vientre anotado bajo el otro lote (SRV-PV-01 en Plan Vientres 2)",
    "La hoja anota a SRV-PV-01 en Srv Plan Vientres 2, pero está en Srv Plan Vientres 1: manda el registro y queda el aviso BATCH_MISMATCH.",
    ["SRV-TR-09"],
    LSER01_PLAN_ROWS.map(([tag, lote]): [string, string] => [tag, tag === "SRV-PV-01" ? PLAN_2 : lote]),
  ),
  sheetCase(
    "🔴 Toro excluido por el ganadero (SRV-TR-07, descanso)",
    "El toro está apto sanitariamente, pero el ganadero lo dejó en descanso: la hoja se bloquea hasta habilitarlo o quitarlo.",
    ["SRV-TR-07"],
    LSER01_PLAN_ROWS,
    {
      headerErrors: [
        { field: "toros", code: "BULL_NOT_FIT", message: "El reproductor SRV-TR-07 está excluido de reproducción (Descanso). Habilítelo para incluirlo." },
      ],
    },
  ),
  sheetCase(
    "🔴 Toro con rechazo sanitario (SRV-TR-08)",
    "El veterinario dictaminó NO APTO: el ganadero no puede saltear el bloqueo.",
    ["SRV-TR-09", "SRV-TR-08"],
    LSER01_PLAN_ROWS,
    {
      headerErrors: [
        { field: "toros", code: "BULL_NOT_FIT", message: "El reproductor SRV-TR-08 no está apto para servicio. Estado: UNFIT." },
      ],
    },
  ),
];
