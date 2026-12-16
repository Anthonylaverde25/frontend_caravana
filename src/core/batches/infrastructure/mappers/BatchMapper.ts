import { Batch, BatchDTO } from '../../domain/entities/Batch';

/**
 * BatchMapper
 * Translates data between the raw API DTO structure and the Rich Entity Class.
 */
export class BatchMapper {
  /**
   * Translates a raw JSON payload into a Batch Rich Entity.
   */
  public static toDomain(raw: any): Batch {
    const dto: BatchDTO = {
      id: raw.id,
      name: raw.name,
      farm_id: raw.farm_id,
      farm_name: raw.farm_name,
      provider_id: raw.provider_id,
      provider_name: raw.provider_name,
      activity_id: raw.activity_id,
      activity_name: raw.activity_name,
      activity_code: raw.activity_code,
      batch_type_id: raw.batch_type_id,
      batch_type_name: raw.batch_type_name,
      batch_type_code: raw.batch_type_code,
      weight: raw.weight,
      current_weight: raw.current_weight,
      min_weight: raw.min_weight,
      max_weight: raw.max_weight,
      knows_to_eat: raw.knows_to_eat,
      is_confined: raw.is_confined ?? null,
      caravans_count: raw.caravans_count ?? undefined,
      pending_identification_count: raw.pending_identification_count ?? 0,
      incoming_entry_orders: raw.incoming_entry_orders ?? [],
      total_weight: raw.total_weight ?? null,
      weighed_count: raw.weighed_count ?? null,
      nursing_count: raw.nursing_count ?? null,
      nursing_weighed_count: raw.nursing_weighed_count ?? null,
      nursing_total_weight: raw.nursing_total_weight ?? null,
      untagged_calf_count: raw.untagged_calf_count ?? 0,
      weighed_category_count: raw.weighed_category_count ?? 0,
      bulls_on_service_count: raw.bulls_on_service_count ?? 0,
      bulls_on_service_weighed_count: raw.bulls_on_service_weighed_count ?? 0,
      bulls_on_service_total_weight: Number(raw.bulls_on_service_total_weight ?? 0),
      renspa: raw.renspa ?? null,
      age_in_months: raw.age_in_months,
      observaciones: raw.observaciones,
      is_active: raw.is_active !== undefined ? Boolean(raw.is_active) : true,
      is_in_service: Boolean(raw.is_in_service),
      active_service_order: raw.active_service_order ?? null,
      unclosed_service_order: raw.unclosed_service_order ?? null,
      serviceable_females_count: raw.serviceable_females_count ?? 0,
      service_females_count: raw.service_females_count ?? 0,
      unplanned_females_count: raw.unplanned_females_count ?? 0,
      entry_order: raw.entry_order ?? null,
      current_paddock: raw.current_paddock ?? null,
      created_at: raw.created_at,
    };
    return Batch.create(dto);
  }

  /**
   * Translates a Batch Rich Entity back into a raw JSON DTO.
   */
  public static toDTO(entity: Batch): BatchDTO {
    return {
      id: entity.id,
      name: entity.name,
      farm_id: entity.farm_id,
      farm_name: entity.farm_name,
      provider_id: entity.provider_id,
      provider_name: entity.provider_name,
      activity_id: entity.activity_id,
      activity_name: entity.activity_name,
      activity_code: entity.activity_code,
      batch_type_id: entity.batch_type_id,
      batch_type_name: entity.batch_type_name,
      batch_type_code: entity.batch_type_code,
      weight: entity.weight,
      current_weight: entity.current_weight,
      min_weight: entity.min_weight,
      max_weight: entity.max_weight,
      knows_to_eat: entity.knows_to_eat,
      is_confined: entity.is_confined,
      caravans_count: entity.caravans_count,
      age_in_months: entity.age_in_months,
      observaciones: entity.observaciones,
      is_active: entity.is_active,
      is_in_service: entity.is_in_service,
      active_service_order: entity.active_service_order,
      unclosed_service_order: entity.unclosed_service_order,
      serviceable_females_count: entity.serviceable_females_count,
      service_females_count: entity.service_females_count,
      unplanned_females_count: entity.unplanned_females_count,
      current_paddock: entity.current_paddock,
      created_at: entity.created_at,
    };
  }
}
