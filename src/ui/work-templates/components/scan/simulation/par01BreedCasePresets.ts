import { SimulationPreset } from "./types";

/**
 * The breed of the calf (analisis_raza_de_la_cria, plan 5.2): a breed left blank takes the one its
 * parents give. They run against BirthOrderTestSeeder (PAR-TORO-01 Angus, PAR-TORO-02 Hereford;
 * PAR-V-01..10 Angus, PAR-V-11 Hereford, PAR-V-12 Cruza 87,5 % Angus, PAR-V-13..24 Angus with both
 * bulls), on a fresh seed:
 *     php artisan tenants:seed --class=BirthOrderTestSeeder
 * The dates are relative to today, so the calvings stay near their due date whenever it is run.
 */

const REQUIRES = " Requiere BirthOrderTestSeeder recién corrido.";

/** dd/mm/yyyy, `offset` days from today. */
const day = (offset: number): string => {
  const date = new Date();
  date.setDate(date.getDate() + offset);

  return `${String(date.getDate()).padStart(2, "0")}/${String(date.getMonth() + 1).padStart(2, "0")}/${date.getFullYear()}`;
};

const breedCase = (label: string, description: string, rows: Record<string, string>[]): SimulationPreset => ({
  templateCode: "PAR-01",
  scenario: "SHEET_CASES",
  scenarioLabel: label,
  scenarioDescription: description + REQUIRES,
  templateTitle: "Planilla de Parición",
  category: "REPRODUCTIVE",
  context: {
    orden_paricion: "PA-20260929-0001",
    fecha_recorrida: day(0),
    lote: "Varios",
    responsable: "Recorredor de prueba",
    hoja_numero: 1,
    hoja_total: 1,
  },
  rows,
});

const live = (id: string, mother: string, calf: string, sex: string, breed = ""): Record<string, string> => ({
  id,
  caravana_madre: mother,
  resultado: "V",
  caravana_cria: calf,
  sexo: sex,
  peso: "31",
  raza: breed,
  pelaje: "",
  fecha_nacimiento: day(-1),
  fuera_de_orden: "",
});

export const PAR01_BREED_CASES: SimulationPreset[] = [
  breedCase(
    "🟢 Raza · propuesta por los padres",
    "Raza en blanco: PAR-V-03 (Angus × Angus) sale Angus; PAR-V-11 (Hereford × Angus) sale Cruza 50 % · 50 %; PAR-V-12 (87,5 % Angus × Angus) sale Angus por umbral.",
    [live("1", "PAR-V-03", "PAR-RZ-01", "M"), live("2", "PAR-V-11", "PAR-RZ-02", "H"), live("3", "PAR-V-12", "PAR-RZ-03", "H")],
  ),
  breedCase(
    "🟡 Raza · falta confirmar el padre",
    "PAR-V-13 tuvo un toro Angus y uno Hereford: la cría queda sin raza, con el aviso «falta confirmar el padre». Se completa al confirmar la paternidad.",
    [live("1", "PAR-V-13", "PAR-RZ-04", "M")],
  ),
  breedCase(
    "🔴 Raza · elegida a mano y raza inexistente",
    "PAR-V-04 trae «Hereford» escrito aunque la propuesta es Angus: vale el papel y queda «Elegida a mano». PAR-V-05 trae «Cebú X», que no está en el catálogo: error BREED_UNKNOWN hasta corregirla.",
    [live("1", "PAR-V-04", "PAR-RZ-05", "M", "Hereford"), live("2", "PAR-V-05", "PAR-RZ-06", "H", "Cebú X")],
  ),
];
