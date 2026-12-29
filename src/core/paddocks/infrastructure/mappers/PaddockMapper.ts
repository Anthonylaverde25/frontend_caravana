/* eslint-disable @typescript-eslint/no-explicit-any */
import { Paddock, PaddockDraft } from '../../domain/entities/Paddock';
import { BatchPaddockStay } from '../../domain/entities/BatchPaddockStay';
import { PaddockMove, PaddockMovementForecast } from '../../domain/entities/PaddockMove';
import { PaddockCoverMapper } from './PaddockCoverMapper';
import { PaddockEnvironmentMapper } from './PaddockEnvironmentMapper';
import { PaddockWaterloggingMapper } from './PaddockWaterloggingMapper';
import { PaddockWaterTableMapper } from './PaddockWaterTableMapper';
import { PaddockWaterTableSalinityMapper } from './PaddockWaterTableSalinityMapper';
import {
	BatchKind,
	FemalesWithBulls,
	LooseBatch,
	OccupancyOverview,
	PaddockOccupancy,
	PaddockServingBull,
	PaddockWeightFigures
} from '../../domain/entities/PaddockOccupancy';

const femalesWithBulls = (b: any): FemalesWithBulls => ({
	serviceFemales: b.service_females_count ?? 0,
	unplannedFemales: b.unplanned_females_count ?? 0
});

const batchKind = (b: any): BatchKind => ({
	activityName: b.activity_name ?? null,
	typeCode: b.type_code ?? null,
	typeName: b.type_name ?? null
});

const looseBatch = (b: any): LooseBatch => ({
	id: b.id,
	name: b.name,
	heads: b.heads ?? 0,
	...batchKind(b),
	...femalesWithBulls(b)
});

const weightFigures = (w: any): PaddockWeightFigures => ({
	heads: w.heads ?? 0,
	weighed: w.weighed ?? 0,
	averageKg: w.average_kg ?? null,
	totalKg: w.total_kg ?? null
});

const servingBull = (b: any): PaddockServingBull => ({
	caravanId: b.caravan_id,
	tag: b.tag,
	orderId: b.order_id,
	code: b.code,
	batchId: b.batch_id ?? null,
	batchName: b.batch_name ?? null,
	paddockId: b.paddock_id ?? undefined,
	paddockName: b.paddock_name ?? null
});

export const PaddockMapper = {
	paddock(raw: any): Paddock {
		return {
			id: raw.id,
			name: raw.name,
			code: raw.code ?? null,
			areaHa: raw.area_ha ?? null,
			kind: raw.kind,
			kindLabel: raw.kind_label,
			isActive: !!raw.is_active,
			notes: raw.notes ?? null,
			measuredAreaHa: raw.measured_area_ha ?? null,
			restTargetDays: raw.rest_target_days ?? null,
			effectiveRestTargetDays: raw.effective_rest_target_days ?? null
		};
	},

	draft(draft: PaddockDraft): Record<string, unknown> {
		return {
			name: draft.name.trim(),
			code: draft.code.trim() || null,
			area_ha: draft.areaHa.trim() || null,
			rest_target_days: draft.kind === 'PASTURE' ? draft.restTargetDays.trim() || null : null,
			kind: draft.kind,
			notes: draft.notes.trim() || null
		};
	},

	stay(raw: any): BatchPaddockStay {
		return {
			id: raw.id,
			batchId: raw.batch_id,
			batchName: raw.batch_name ?? null,
			paddockId: raw.paddock_id,
			paddockName: raw.paddock_name ?? null,
			enteredOn: raw.entered_on,
			leftOn: raw.left_on ?? null,
			days: raw.days ?? 0,
			isCurrent: !!raw.is_current,
			sourceLabel: raw.source_label,
			exitSource: raw.exit_source ?? null,
			exitSourceLabel: raw.exit_source_label ?? null
		};
	},

	move(raw: any): PaddockMove {
		const join = raw.joins_service ?? null;
		const options = (join?.options ?? []).map((o: any) => ({ orderId: o.order_id, code: o.code, bulls: o.bulls ?? [] }));
		const choosing = join !== null && join.order_id === null;
		// The «elegí a qué servicio se suma» warning becomes the choice's prompt, not one more alert.
		const warnings: string[] = raw.warnings ?? [];
		return {
			joinChoice:
				options.length > 1
					? { orderId: join.order_id ?? null, prompt: choosing ? (warnings[warnings.length - 1] ?? null) : null, options }
					: null,
			loneBulls: raw.lone_bulls
				? {
						orderId: raw.lone_bulls.order_id,
						code: raw.lone_bulls.code,
						endedOn: raw.lone_bulls.ended_on,
						bulls: raw.lone_bulls.bulls ?? []
					}
				: null,
			batch: raw.batch,
			date: raw.date,
			from: raw.from
				? { paddockId: raw.from.paddock_id, paddockName: raw.from.paddock_name, enteredOn: raw.from.entered_on, days: raw.from.days }
				: null,
			to: raw.to ?? null,
			sharesWith: raw.shares_with ?? [],
			warnings: choosing ? warnings.slice(0, -1) : warnings,
			service: raw.service
				? {
						orderId: raw.service.order_id,
						code: raw.service.code,
						servedBatches: raw.service.served_batches ?? [],
						bullsGoByDefault: !!raw.service.bulls_go_by_default,
						joinings: (raw.service.joinings ?? []).map((j: any) => ({
							orderId: j.order_id,
							code: j.code,
							message: j.message,
							heiferWarnings: j.heifer_warnings ?? []
						})),
						separation: (raw.service.separation ?? []).map((s: any) => ({
							orderId: s.order_id,
							code: s.code,
							ownBulls: s.own_bulls ?? [],
							otherBulls: s.other_bulls ?? [],
							joinedOn: s.joined_on ?? null,
							sameDay: Boolean(s.same_day)
						}))
					}
				: null
		};
	},

	occupancy(raw: any): OccupancyOverview {
		return {
			paddocks: (raw.paddocks ?? []).map(
				(p: any): PaddockOccupancy => ({
					...PaddockMapper.paddock(p),
					isOccupied: !!p.is_occupied,
					occupiedSince: p.occupied_since ?? null,
					daysOccupied: p.days_occupied ?? null,
					lastLeftOn: p.last_left_on ?? null,
					daysResting: p.days_resting ?? null,
					heads: p.heads ?? 0,
					totalKg: p.total_kg ?? null,
					headsPerHa: p.heads_per_ha ?? null,
					categoryWeights: (p.category_weights ?? []).map((c: any) => ({
						categoryId: c.category_id ?? null,
						name: c.name ?? null,
						...weightFigures(c),
						sexes: c.sexes?.map((s: any) => ({ sex: s.sex, ...weightFigures(s) })) ?? null
					})),
					batches: (p.batches ?? []).map((b: any) => ({
						id: b.id,
						name: b.name,
						heads: b.heads ?? 0,
						totalKg: b.total_kg ?? null,
						since: b.since,
						days: b.days ?? null,
						females: b.females ?? 0,
						servingAway: b.serving_away ?? 0,
						...batchKind(b),
						...femalesWithBulls(b)
					})),
					service: p.service
						? {
								orderId: p.service.order_id,
								code: p.service.code,
								endedOn: p.service.ended_on ?? null,
								together: (p.service.together ?? []).map((t: any) => ({
									orderId: t.order_id,
									code: t.code,
									endedOn: t.ended_on ?? null
								}))
							}
						: null,
					openIncidents: p.open_incidents ?? [],
					bullsServingHere: (p.bulls_serving_here ?? []).map(servingBull),
					bullsServingAway: (p.bulls_serving_away ?? []).map(servingBull),
					currentCover: p.current_cover ? PaddockCoverMapper.cover(p.current_cover) : null,
					environments: (p.environments ?? []).map(PaddockEnvironmentMapper.environment),
					waterlogging: p.waterlogging ? PaddockWaterloggingMapper.waterlogging(p.waterlogging) : null,
					waterloggingTendency: p.waterlogging_tendency
						? PaddockWaterloggingMapper.tendency(p.waterlogging_tendency)
						: null,
					waterTable: p.water_table ? PaddockWaterTableMapper.reading(p.water_table) : null,
					waterTableSalinity: p.water_table_salinity
						? PaddockWaterTableSalinityMapper.sample(p.water_table_salinity)
						: null
				})
			),
			withoutPaddock: (raw.without_paddock ?? []).map(looseBatch),
			emptyWithoutPaddock: (raw.empty_without_paddock ?? []).map(looseBatch)
		};
	},

	forecast(raw: any): PaddockMovementForecast {
		return {
			notices: (raw.notices ?? []).map((n: any) => ({
				batchId: n.batch_id,
				batchName: n.batch_name,
				paddockId: n.paddock_id,
				paddockName: n.paddock_name,
				message: n.message
			})),
			prompts: (raw.prompts ?? []).map((p: any) => ({ batchId: p.batch_id, batchName: p.batch_name, lastPaddock: p.last_paddock ?? null }))
		};
	}
};
