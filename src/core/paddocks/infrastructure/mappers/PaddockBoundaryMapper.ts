/* eslint-disable @typescript-eslint/no-explicit-any */
import {
	BoundaryWarning,
	DrawnBoundary,
	GeoBBox,
	PaddockBoundary,
	PaddockBoundaryMap
} from '../../domain/entities/PaddockBoundary';

export const PaddockBoundaryMapper = {
	feature(raw: any): PaddockBoundary {
		const p = raw.properties ?? {};

		return {
			id: raw.id,
			paddockId: p.paddock_id,
			ring: raw.geometry.coordinates[0],
			name: p.name,
			code: p.code ?? null,
			kind: p.kind,
			isActive: !!p.is_active,
			declaredAreaHa: p.declared_area_ha ?? null,
			measuredAreaHa: p.measured_area_ha,
			areaGapPct: p.area_gap_pct ?? null,
			centroid: p.centroid,
			drawnAt: p.drawn_at ?? null,
			drawnBy: p.drawn_by ?? null
		};
	},

	map(raw: any): PaddockBoundaryMap {
		return {
			boundaries: (raw.features ?? []).map(PaddockBoundaryMapper.feature),
			bbox: (raw.bbox as GeoBBox | null) ?? null
		};
	},

	drawn(raw: any): DrawnBoundary {
		return {
			boundary: PaddockBoundaryMapper.feature(raw.feature),
			warnings: (raw.warnings ?? []).map((w: any): BoundaryWarning => ({ code: w.code, message: w.message }))
		};
	}
};
