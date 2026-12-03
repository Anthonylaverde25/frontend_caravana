import type { PedigreeResponse } from '@/core/genetics';
import { CaravanWeightRecord, RecordCaravanWeightPayload } from '@/core/weighing/domain/entities/Weighing';
import {
  Caravan,
  CreateCaravanRequest,
  PhysiologicalStateDTO,
  RegisterAbortionRequest,
  RegisterBirthDTO
} from '../entities/Caravan';
import type { ReproductiveHistory } from '../entities/ReproductiveHistory';
import type { CaravanDatasheet } from '../entities/CaravanDatasheet';
import { CaravanSummaryPage, CaravanSummaryQuery } from '../entities/CaravanSummary';
import { TagCalvesPayload, UntaggedCalf } from '../entities/UntaggedCalf';
import { DeathBatchOption, DeathCause, RegisterDeathPayload } from '../entities/Death';
import { CastrationCandidates, CategoryChange, RegisterCastrationPayload } from '../entities/Castration';
import { DehorningCandidates, RegisterDehorningPayload } from '../entities/Dehorning';
import type {
  CaravanCategoryOptions,
  ChangeCaravanCategoryPayload,
  ChangeCaravanCategoryResult
} from '../entities/CategoryChangeRequest';

/**
 * ICaravanRepository
 * Domain contract — no dependency on HTTP or Eloquent.
 */
export interface ICaravanRepository {
  /** Retrieves all caravans for the active company (filtered by X-Company-ID header and scope). */
  findAll(companyId?: number, scope?: 'own' | 'external' | 'all'): Promise<Caravan[]>;

  /** Retrieves a single caravan by ID with full relational details. */
  findById(id: number): Promise<Caravan>;

  /** Retrieves the complete technical datasheet payload for export/printing. */
  getDatasheet(caravanId: number | string): Promise<CaravanDatasheet>;

  /** Retrieves paginated lightweight caravan summary for fast inventory display. */
  findSummary(params: CaravanSummaryQuery): Promise<CaravanSummaryPage>;


  /**
   * Creates or updates a caravan based on the identification field.
   * Mirrors the backend's Upsert strategy.
   */
  upsert(data: CreateCaravanRequest): Promise<{ action: string; id: number; warnings?: string[] }>;

  /**
   * Mass upsert of multiple caravans.
   */
  bulkUpsert(data: CreateCaravanRequest[]): Promise<{ warnings: string[] }>;

  /**
   * Registers multiple births (Bulk Birth).
   */
  bulkRegisterBirth(births: RegisterBirthDTO[]): Promise<void>;

  /** Removes a caravan record by its ID. */
  delete(id: number): Promise<void>;

  /** Retrieves the weight history for a caravan. */
  getWeights(id: number): Promise<CaravanWeightRecord[]>;

  /** Records a new weight for a caravan. */
  recordWeight(id: number, data: RecordCaravanWeightPayload): Promise<void>;

  /** Retrieves the pedigree tree and inbreeding analysis for a caravan. */
  getPedigree(id: number, generations?: number): Promise<PedigreeResponse>;

  /** The calves of a batch still waiting for their tag. */
  listUntaggedCalves(batchId: number): Promise<UntaggedCalf[]>;

  /** Puts the tags on calves born without one. Rejects with a 422 keyed by row on any error. */
  tagCalves(payload: TagCalvesPayload): Promise<void>;

  /** The active causes of death of the company. */
  listDeathCauses(): Promise<DeathCause[]>;

  /** The active death batches of the company. */
  listDeathBatches(): Promise<DeathBatchOption[]>;

  /** Registers the death of one or several animals. Rejects with a 422 keyed by animal on any error. */
  registerDeath(payload: RegisterDeathPayload): Promise<void>;

  /** Castration candidates in a batch. */
  listCastrationCandidates(batchId: number): Promise<CastrationCandidates>;

  /** Registers castration for a troop of animals. Rejects with a 422 keyed by row on any error. */
  registerCastration(payload: RegisterCastrationPayload): Promise<void>;

  /** Voids an active castration record. */
  voidCastration(id: number, reason?: string | null): Promise<void>;

  /** Dehorning candidates in a batch. */
  listDehorningCandidates(batchId: number): Promise<DehorningCandidates>;

  /** Registers dehorning for a troop of male animals. Rejects with a 422 keyed by row on any error. */
  registerDehorning(payload: RegisterDehorningPayload): Promise<void>;

  /** Voids an active dehorning record without reverting animal category. */
  voidDehorning(id: number, reason?: string | null): Promise<void>;

  /** Lists historical category change events for a caravan. */
  listCategoryChanges(caravanId: number): Promise<CategoryChange[]>;

  /** The categories a caravan may take by hand today, and the cause each one needs. */
  getCategoryOptions(caravanId: number): Promise<CaravanCategoryOptions>;

  /** Changes the category of one or more caravans by hand; a 422 carries caravan_ids.N errors. */
  changeCategory(payload: ChangeCaravanCategoryPayload): Promise<ChangeCaravanCategoryResult[]>;

  /**
   * Registers an abortion for a pregnant female and optionally promotes a vaquillona to cow.
   * Answers the state she is left in (a late abortion leaves her with milk: a possible nurse cow).
   */
  registerAbortion(caravanId: number, payload: RegisterAbortionRequest): Promise<PhysiologicalStateDTO | null>;

  /** Her services with their verdict and her pregnancies with how they ended, newest first. */
  getReproductiveHistory(caravanId: number): Promise<ReproductiveHistory>;
}
