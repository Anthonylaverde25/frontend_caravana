import { Caravan, CaravanDTO } from '../../domain/entities/Caravan';

/**
 * CaravanMapper
 * Translates between raw API payloads (from CaravanResource.php) and the Rich Domain Entity.
 */
export class CaravanMapper {
  /**
   * Converts a raw JSON object from the API into a Caravan Rich Entity.
   */
  public static toDomain(raw: any): Caravan {
    const dto: CaravanDTO = {
      id: raw.id,
      identification: raw.identification ?? null,
      label: raw.label ?? raw.identification ?? '',
      is_tagged: raw.is_tagged ?? raw.identification != null,
      tagged_at: raw.tagged_at ?? null,
      is_dead: Boolean(raw.is_dead),
      death: raw.death ?? null,
      exit: raw.exit ?? null,
      category: raw.category ?? null,
      category_id: raw.category_id != null ? Number(raw.category_id) : null,
      category_code: raw.category_code ?? null,
      category_name: raw.category_name ?? null,
      subcategory_id: raw.subcategory_id != null ? Number(raw.subcategory_id) : null,
      subcategory_code: raw.subcategory_code ?? null,
      subcategory_name: raw.subcategory_name ?? null,
      teeth: Number(raw.teeth ?? 0),
      entry_weight: raw.entry_weight != null ? Number(raw.entry_weight) : null,
      exit_weight: raw.exit_weight != null ? Number(raw.exit_weight) : null,
      breed: raw.breed ?? null,
      sex: raw.sex ?? null,
      entry_date: raw.entry_date ?? null,
      renspa: raw.renspa ?? 'NO_DEFINIDO',
      provider_id: raw.provider_id != null ? Number(raw.provider_id) : null,
      provider_name: raw.provider_name ?? null,
      provenance: raw.provenance ?? null,
      is_operational: raw.is_operational != null ? Boolean(raw.is_operational) : true,
      farm_name: raw.farm_name ?? raw.batch?.farm?.name ?? null,
      batch_id: raw.batch?.id != null ? Number(raw.batch.id) : (raw.batch_id != null ? Number(raw.batch_id) : null),
      batch: raw.batch ? {
        id: Number(raw.batch.id),
        name: raw.batch.name,
        farm_name: raw.batch.farm?.name ?? raw.farm_name ?? undefined
      } : null,

      current_weight: raw.current_weight != null ? Number(raw.current_weight) : null,
      female_details: raw.female_details ? {
        is_empty: Boolean(raw.female_details.is_empty),
        arrival_category: raw.female_details.arrival_category,
      } : null,
      active_gestation: raw.active_gestation ? {
        id: raw.active_gestation.id ? Number(raw.active_gestation.id) : undefined,
        start_date: raw.active_gestation.start_date,
        estimated_due_date: raw.active_gestation.estimated_due_date,
        gestation_stage: raw.active_gestation.gestation_stage,
        gestation_months: raw.active_gestation.gestation_months != null ? Number(raw.active_gestation.gestation_months) : null,
        is_current: Boolean(raw.active_gestation.is_current),
        notes: raw.active_gestation.notes,
        calving_overdue_reported_at: raw.active_gestation.calving_overdue_reported_at ?? null,
        calving_overdue_days: raw.active_gestation.calving_overdue_days ?? null,
        sires: raw.active_gestation.sires ? raw.active_gestation.sires.map((s: any) => ({
          type: s.type ?? (s.semen_sire_id != null ? 'semen_sire' : 'caravan'),
          id: s.id != null ? Number(s.id) : null,
          semen_sire_id: s.semen_sire_id != null ? Number(s.semen_sire_id) : null,
          identification: s.identification,
          is_confirmed: Boolean(s.is_confirmed)
        })) : []
      } : null,
      stillborn_count: raw.stillborn_count != null ? Number(raw.stillborn_count) : 0,
      last_stillborn_date: raw.last_stillborn_date ?? null,
      // The owner's breeding decision; an older payload without it means eligible.
      is_breeding_eligible: raw.is_breeding_eligible !== false,
      breeding_exclusion_reason: raw.breeding_exclusion_reason ?? null,
      breeding_exclusion_reason_label: raw.breeding_exclusion_reason_label ?? null,
      breed_composition: raw.breed_composition ?? null,
      is_reproductive_category: raw.is_reproductive_category ?? null,
      lineage: raw.lineage ? {
        mother_id: raw.lineage.mother_id ? Number(raw.lineage.mother_id) : null,
        mother_identification: raw.lineage.mother_identification ?? null,
        father_id: raw.lineage.father_id ? Number(raw.lineage.father_id) : null,
        father_identification: raw.lineage.father_identification ?? null,
        semen_sire_id: raw.lineage.semen_sire_id ? Number(raw.lineage.semen_sire_id) : null,
        semen_sire_name: raw.lineage.semen_sire_name ?? null,
        birth_date: raw.lineage.birth_date ?? null,
        is_nursing: raw.lineage.is_nursing != null ? Boolean(raw.lineage.is_nursing) : null,
        // How the sire was identified: the pedigree shows it under the father.
        sire_assigned_at: raw.lineage.sire_assigned_at ?? null,
        sire_identification_method: raw.lineage.sire_identification_method ?? null,
        sire_notes: raw.lineage.sire_notes ?? null,
      } : null,
      physiological_state: raw.physiological_state ? {
        code: raw.physiological_state.code,
        label: raw.physiological_state.label,
        is_pregnant: raw.physiological_state.is_pregnant != null ? Boolean(raw.physiological_state.is_pregnant) : null,
        is_nursing: raw.physiological_state.is_nursing != null ? Boolean(raw.physiological_state.is_nursing) : null,
        gestation_stage: raw.physiological_state.gestation_stage ?? null,
        gestation_months: raw.physiological_state.gestation_months != null ? Number(raw.physiological_state.gestation_months) : null,
        milk_until: raw.physiological_state.milk_until ?? null,
        calf_lost_on: raw.physiological_state.calf_lost_on ?? null,
      } : null,
      castration_status: raw.castration_status ?? null,
      castration_status_label: raw.castration_status_label ?? null,
      castration: raw.castration ? {
        id: Number(raw.castration.id),
        castrated_on: raw.castration.castrated_on,
        method: raw.castration.method ?? null,
        method_label: raw.castration.method_label ?? null,
        notes: raw.castration.notes ?? null,
        from_category_id: Number(raw.castration.from_category_id),
        from_category_name: raw.castration.from_category_name ?? null,
        voided_at: raw.castration.voided_at ?? null,
        void_reason: raw.castration.void_reason ?? null,
        registered_by: raw.castration.registered_by ? {
          id: Number(raw.castration.registered_by.id),
          name: raw.castration.registered_by.name,
        } : null,
      } : null,
      dehorning_status: raw.dehorning_status ?? null,
      dehorning_status_label: raw.dehorning_status_label ?? null,
      dehorning: raw.dehorning ? {
        id: Number(raw.dehorning.id),
        dehorned_on: raw.dehorning.dehorned_on,
        method: raw.dehorning.method ?? null,
        method_label: raw.dehorning.method_label ?? null,
        notes: raw.dehorning.notes ?? null,
        category_id: raw.dehorning.category_id != null ? Number(raw.dehorning.category_id) : null,
        category_code: raw.dehorning.category_code ?? null,
        category_name: raw.dehorning.category_name ?? null,
        voided_at: raw.dehorning.voided_at ?? null,
        void_reason: raw.dehorning.void_reason ?? null,
      } : null
    };

    return Caravan.create(dto);
  }

  /**
   * Converts a Caravan Rich Entity back into a plain DTO for serialization.
   */
  public static toDTO(entity: Caravan): CaravanDTO {
    return {
      id: entity.id,
      identification: entity.identification,
      category: entity.category,
      category_id: entity.category_id,
      category_code: entity.category_code,
      category_name: entity.category_name,
      subcategory_id: entity.subcategory_id,
      subcategory_code: entity.subcategory_code,
      subcategory_name: entity.subcategory_name,
      teeth: entity.teeth,
      entry_weight: entity.entry_weight,
      exit_weight: entity.exit_weight,
      breed: entity.breed,
      sex: entity.sex,
      entry_date: entity.entry_date,
      batch_id: entity.batch_id,
      current_weight: entity.current_weight,
      active_gestation: entity.active_gestation,
      lineage: entity.lineage,
      physiological_state: entity.physiological_state,
    };
  }
}
