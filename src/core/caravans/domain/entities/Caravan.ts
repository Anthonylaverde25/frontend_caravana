import type { BreedComposition } from '@/core/breeds/domain/entities/Breed';
import type { BreedingExclusionReasonCode } from './BreedingExclusionReason';
import type { DeathInfo, ExitInfo } from './Death';
import type { CastrationRecord, CastrationStatus } from './Castration';
import type { DehorningRecord, DehorningStatus } from './Dehorning';

export interface SireDTO {
  type?: 'caravan' | 'semen_sire';
  id: number | null;
  semen_sire_id?: number | null;
  identification: string;
  is_confirmed: boolean;
}

export interface GestationDTO {
  id?: number;
  start_date: string | null;
  estimated_due_date: string | null;
  /** Optional: null when only "pregnant" was declared. */
  gestation_stage: string | null;
  /** Optional: null when not declared (never defaulted). */
  gestation_months: number | null;
  is_current: boolean;
  notes?: string | null;
  sires?: SireDTO[];
  /** An N reported she passed her due date without calving: the alert is open while the gestation is. */
  calving_overdue_reported_at?: string | null;
  calving_overdue_days?: number | null;
}

export interface RegisterBirthDTO {
  /** Optional: the calf may be tagged days after the calving. */
  calf_identification?: string | null;
  calf_sex: 'M' | 'H';
  calf_category?: string | null;
  calf_teeth?: number | null;
  calf_weight?: number | null;
  calf_breed_id?: number | null;
  birth_date: string;
  batch_id: number;
  mother_id: number;
  father_id?: number | null;
  gestation_id?: number | null;
}

export interface LineageDTO {
  mother_id?: number | null;
  mother_identification?: string | null;
  father_id?: number | null;
  father_identification?: string | null;
  semen_sire_id?: number | null;
  semen_sire_name?: string | null;
  birth_date?: string | null;
  is_nursing?: boolean | null;
  sire_assigned_at?: string | null;
  sire_identification_method?: string | null;
  sire_notes?: string | null;
}


export interface PhysiologicalStateDTO {
  code: string;
  label: string;
  is_pregnant: boolean | null;
  /** A calf of her own at foot (lactating), not whether she nurses herself. */
  is_nursing: boolean | null;
  nursing_calves_count?: number;
  gestation_stage?: string | null;
  gestation_months?: number | null;
  /** She lost her calf (NM, M or a late abortion): the last day she is taken to keep her milk. */
  milk_until?: string | null;
  /** The day she lost her calf, while it still defines her state. */
  calf_lost_on?: string | null;
}

/** Abortion of a pregnant female, as the screen sends it. */
export interface RegisterAbortionRequest {
  aborted_on: string;
  notes?: string | null;
  becomes_cow?: boolean;
  /** Months of pregnancy, asked only when her due date does not tell them. */
  gestation_months?: number | null;
}

/**
 * CaravanDTO
 * Mirrors the shape returned by the backend's CaravanResource.
 */
export interface CaravanDTO {
  id?: number;
  /** Null while a calf born here waits for its tag. */
  identification: string | null;
  /** The tag, or "Cría de 4521 ♀" while it has none: what the screens show. */
  label?: string;
  is_tagged?: boolean;
  tagged_at?: string | null;
  /** Registered dead: it lies in a death batch and is no longer operated on. */
  is_dead?: boolean;
  death?: DeathInfo | null;
  /** Sold: it lies in an exit batch and is no longer operated on. */
  exit?: ExitInfo | null;
  category?: string | null;
  category_id?: number | null;
  category_code?: string | null;
  category_name?: string | null;
  subcategory_id?: number | null;
  subcategory_code?: string | null;
  subcategory_name?: string | null;
  teeth: number;
  entry_weight?: number | null;
  exit_weight?: number | null;
  breed?: string | null;
  sex?: 'M' | 'H' | null;
  entry_date?: string | null;
  renspa?: string;
  provider_id?: number | null;
  provider_name?: string | null;
  provenance?: Record<string, any> | null;
  is_operational?: boolean;
  batch_id?: number | null;
  batch?: {
    id: number;
    name: string;
    farm_name?: string;
  } | null;
  farm_name?: string | null;
  current_weight?: number | null;
  female_details?: {
    is_empty: boolean;
    arrival_category: string;
  } | null;
  active_gestation?: GestationDTO | null;
  lineage?: LineageDTO | null;
  physiological_state?: PhysiologicalStateDTO | null;
  /** Calves born dead (NM), charged to her record. A calf that died at foot is not counted. */
  stillborn_count?: number;
  last_stillborn_date?: string | null;
  /** The owner's breeding decision; independent from the veterinary verdict. */
  is_breeding_eligible?: boolean;
  breeding_exclusion_reason?: BreedingExclusionReasonCode | null;
  breeding_exclusion_reason_label?: string | null;
  /** The breed with its composition and where it comes from (only on one animal's record). */
  breed_composition?: BreedComposition | null;
  /** Whether the category breeds (animal_categories.is_reproductive); null without category. */
  is_reproductive_category?: boolean | null;
  castration_status?: CastrationStatus | null;
  castration_status_label?: string | null;
  castration?: CastrationRecord | null;
  dehorning_status?: DehorningStatus | null;
  dehorning_status_label?: string | null;
  dehorning?: DehorningRecord | null;
}

/**
 * CreateCaravanRequest
 * Payload sent to POST /caravans (upsert).
 */
export interface CreateCaravanRequest {
  identification: string;
  category?: string | null;
  category_id?: number | null;
  subcategory_id?: number | null;
  teeth: number;
  entry_weight?: number | null;
  breed?: string | null;
  breed_id?: number | null;
  sex?: 'M' | 'H' | null;
  batch_id?: number | null;
  farm_id?: number | null;
  is_empty?: boolean | null;
  gestation_stage?: string | null;
  gestation_months?: number | null;
  entry_date?: string | null;
}

/**
 * Caravan — Rich Domain Entity
 * Encapsulates business rules for a tagged animal (caravana).
 */
export class Caravan {
  private constructor(
    public readonly id: number,
    /** Null while a calf born here waits for its tag; show `label` instead. */
    public readonly identification: string | null,
    public readonly teeth: number,
    public readonly sex: 'M' | 'H' | null,
    public readonly category: string | null,
    public readonly breed: string | null,
    public readonly entry_weight: number | null,
    public readonly exit_weight: number | null,
    public readonly entry_date: string | null,
    public readonly batch_id: number | null,
    public readonly batch_name: string | null,
    public readonly current_weight: number | null,
    public readonly female_details: { is_empty: boolean; arrival_category: string } | null,
    public readonly active_gestation: GestationDTO | null,
    public readonly lineage: LineageDTO | null,
    public readonly renspa: string = 'NO_DEFINIDO',
    public readonly provider_id: number | null = null,
    public readonly provider_name: string | null = null,
    public readonly provenance: Record<string, any> | null = null,
    public readonly is_operational: boolean = true,
    public readonly farm_name: string | null = null,
    public readonly category_id: number | null = null,
    public readonly category_code: string | null = null,
    public readonly category_name: string | null = null,
    public readonly subcategory_id: number | null = null,
    public readonly subcategory_code: string | null = null,
    public readonly subcategory_name: string | null = null,
    public readonly physiological_state: PhysiologicalStateDTO | null = null,
    public readonly stillborn_count: number = 0,
    public readonly last_stillborn_date: string | null = null,
    public readonly is_breeding_eligible: boolean = true,
    public readonly breeding_exclusion_reason: BreedingExclusionReasonCode | null = null,
    public readonly breeding_exclusion_reason_label: string | null = null,
    public readonly is_reproductive_category: boolean | null = null,
    public readonly label: string = '',
    public readonly tagged_at: string | null = null,
    public readonly death: DeathInfo | null = null,
    public readonly exit: ExitInfo | null = null,
    public readonly castration_status: CastrationStatus | null = null,
    public readonly castration_status_label: string | null = null,
    public readonly castration: CastrationRecord | null = null,
    public readonly dehorning_status: DehorningStatus | null = null,
    public readonly dehorning_status_label: string | null = null,
    public readonly dehorning: DehorningRecord | null = null,
    public readonly breed_composition: BreedComposition | null = null,
  ) {}

  public static create(dto: CaravanDTO): Caravan {
    // Only a calf born here may come without its tag, always with its label.
    const identification = dto.identification?.trim() || null;
    if (identification === null && !dto.label) {
      throw new Error('Caravan identification cannot be empty.');
    }
    if (dto.teeth < 0 || dto.teeth > 99) {
      throw new Error('Teeth count must be between 0 and 99.');
    }

    return new Caravan(
      dto.id ?? 0,
      identification,
      dto.teeth,
      dto.sex ?? null,
      dto.category ?? null,
      dto.breed ?? null,
      dto.entry_weight ?? null,
      dto.exit_weight ?? null,
      dto.entry_date ?? null,
      dto.batch_id ?? null,
      dto.batch?.name ?? null,
      dto.current_weight ?? null,
      dto.female_details ?? null,
      dto.active_gestation ?? null,
      dto.lineage ?? null,
      dto.renspa ?? 'NO_DEFINIDO',
      dto.provider_id ?? null,
      dto.provider_name ?? null,
      dto.provenance ?? null,
      dto.is_operational ?? true,
      dto.farm_name ?? (dto.batch as any)?.farm_name ?? null,
      dto.category_id ?? null,
      dto.category_code ?? null,
      dto.category_name ?? null,
      dto.subcategory_id ?? null,
      dto.subcategory_code ?? null,
      dto.subcategory_name ?? null,
      dto.physiological_state ?? null,
      dto.stillborn_count ?? 0,
      dto.last_stillborn_date ?? null,
      dto.is_breeding_eligible ?? true,
      dto.breeding_exclusion_reason ?? null,
      dto.breeding_exclusion_reason_label ?? null,
      dto.is_reproductive_category ?? null,
      dto.label ?? identification ?? '',
      dto.tagged_at ?? null,
      dto.death ?? null,
      dto.exit ?? null,
      dto.castration_status ?? null,
      dto.castration_status_label ?? null,
      dto.castration ?? null,
      dto.dehorning_status ?? null,
      dto.dehorning_status_label ?? null,
      dto.dehorning ?? null,
      dto.breed_composition ?? null,
    );
  }



  // ── Domain Behaviors ──────────────────────────────────────────

  /** Whether the animal is registered dead. */
  public isDead(): boolean {
    return this.death !== null;
  }

  /** Whether the animal left the herd with an exit order. */
  public hasLeft(): boolean {
    return this.exit !== null;
  }

  /** Whether the calf already has its tag: only a calf born here may wait for it. */
  public isTagged(): boolean {
    return this.identification !== null;
  }

  /** Whether the animal has been weighed at exit. */
  public hasExitWeight(): boolean {
    return this.exit_weight !== null;
  }

  /** Whether the animal belongs to a batch. */
  public isAssignedToBatch(): boolean {
    return this.batch_id !== null && this.batch_id > 0;
  }

  /**
   * Calculates total weight gain in kg.
   * Returns null if either weight is missing.
   */
  public weightGain(): number | null {
    if (this.entry_weight === null || this.exit_weight === null) {
      return null;
    }
    return this.exit_weight - this.entry_weight;
  }

  /** Whether this record has all required data for a complete report. */
  public isComplete(): boolean {
    return (
      this.identification !== null &&
      this.sex !== null &&
      this.entry_weight !== null
    );
  }

  /** Whether the animal is a calf. */
  public isCalf(): boolean {
    const isCatCalf = Boolean(
      (this.category && this.category.toUpperCase().includes('TERNER')) ||
      (this.category_name && this.category_name.toUpperCase().includes('TERNER')) ||
      (this.category_code && this.category_code.toUpperCase().includes('TERNER'))
    );
    return isCatCalf || this.lineage?.is_nursing === true || (this.lineage?.mother_id != null && this.lineage?.is_nursing !== false);
  }
}
