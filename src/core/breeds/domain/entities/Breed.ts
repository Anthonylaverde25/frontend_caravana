export interface BreedColor {
  id: number;
  name: string;
  code: string | null;
}

export interface Breed {
  id: number;
  name: string;
  /** The coat colours the breed admits (breed_color). */
  colors?: BreedColor[];
  /** The generic crossbred breed ("Cruza"): a calf that reaches no purity threshold. */
  is_crossbred?: boolean;
}

/** One breed of an animal's composition; a null breed is "Sin detalle". */
export interface BreedShare {
  breed_id: number | null;
  breed_name: string;
  /** Over 65536. */
  share: number;
  percent: number;
  /** "3/4". */
  fraction: string;
}

export type BreedSource = 'declared' | 'calculated' | 'manual';

/** The breed of an animal as the API describes it: breed, where it comes from and composition. */
export interface BreedComposition {
  breed_id: number | null;
  breed_name: string | null;
  breed_source: BreedSource | null;
  /** Pure because it reaches the company's threshold, not wholly of the breed. */
  by_threshold: boolean;
  shares: BreedShare[];
  /** "Cruza · 75 % Angus · 25 % Hereford". */
  text: string | null;
  born_here?: boolean;
}

export type CalfBreedMissingReason = 'SIRE_PENDING' | 'DAM_WITHOUT_BREED' | 'SIRE_WITHOUT_BREED' | 'NO_SIRE' | 'NO_CROSSBRED_BREED';

/** The breed proposed for a calf before its calving is saved. */
export interface CalfBreedProposal extends BreedComposition {
  index: number;
  mother_id: number;
  reason: CalfBreedMissingReason | null;
  reason_label: string | null;
}

export interface BreedPurityThresholdOption {
  share: number;
  percent: number;
  fraction: string;
  is_default: boolean;
}

/** From what share of one breed a calf is that breed instead of Cruza (Configuración → Razas). */
export interface BreedPurityThreshold {
  share: number;
  percent: number;
  fraction: string;
  options: BreedPurityThresholdOption[];
}
