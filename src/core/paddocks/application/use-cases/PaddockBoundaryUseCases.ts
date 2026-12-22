import { Paddock } from '../../domain/entities/Paddock';
import { DrawnBoundary, GeoRing } from '../../domain/entities/PaddockBoundary';
import { IPaddockBoundaryRepository } from '../../domain/repositories/IPaddockBoundaryRepository';
import { IPaddockRepository } from '../../domain/repositories/IPaddockRepository';
import { adoptableHa } from '../../domain/rules/boundaryRules';

/** Draws or redraws an outline; the warnings come back, nothing of them blocks the save. */
export class DrawPaddockBoundaryUseCase {
	constructor(private repository: IPaddockBoundaryRepository) {}

	execute(paddockId: number, ring: GeoRing): Promise<DrawnBoundary> {
		return this.repository.draw(paddockId, ring);
	}
}

export class RemovePaddockBoundaryUseCase {
	constructor(private repository: IPaddockBoundaryRepository) {}

	execute(paddockId: number): Promise<void> {
		return this.repository.remove(paddockId);
	}
}

/**
 * «Usar las medidas»: the paddock keeps the measured hectares as its declared surface, through the
 * same edit as the catalog (DI5). The rest of the paddock goes unchanged.
 */
export class AdoptMeasuredAreaUseCase {
	constructor(private paddocks: IPaddockRepository) {}

	execute(paddock: Paddock): Promise<Paddock> {
		const areaHa = adoptableHa(paddock.measuredAreaHa);

		if (areaHa === null) {
			return Promise.reject(new Error('El potrero no tiene hectáreas medidas para usar.'));
		}

		return this.paddocks.update(paddock.id, {
			name: paddock.name,
			code: paddock.code ?? '',
			areaHa,
			restTargetDays: paddock.restTargetDays?.toString() ?? '',
			kind: paddock.kind,
			notes: paddock.notes ?? ''
		});
	}
}
