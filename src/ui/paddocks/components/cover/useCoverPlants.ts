import { useState } from 'react';
import type { CoverForageDraft, PaddockCover, PaddockLandUse } from '@/core/paddocks/domain/entities/PaddockCover';
import { growsByItself, proposedSowing } from '@/core/paddocks/domain/rules/paddockCoverRules';

interface Options {
	landUse: PaddockLandUse | null;
	/** When the use starts: the sowing proposed for a plant that is sown for it. */
	start: string | null;
	/** The use whose plants keep the sowing they had. */
	current: PaddockCover | null;
	/** The plants already chosen when the window opens. */
	initial?: number[];
}

/** The plants of a use being written and when each one was sown, with the dates proposed for them. */
export function useCoverPlants({ landUse, start, current, initial = [] }: Options) {
	const [forageIds, setForageIds] = useState<number[]>(initial);
	/** Only the sowing dates the person wrote; the others follow the proposal. */
	const [sownOn, setSownOn] = useState<Record<number, string>>({});
	/** What the person said of each plant of a natural field: that they sowed it, or that they did not. */
	const [saidSown, setSaidSown] = useState<Record<number, boolean>>({});

	const proposed = (forageId: number) => proposedSowing(forageId, landUse, start, current) ?? '';
	const isSown = (forageId: number): boolean =>
		!growsByItself(landUse) || (saidSown[forageId] ?? proposed(forageId) !== '');
	const sowingOf = (forageId: number): string => (isSown(forageId) ? (sownOn[forageId] ?? proposed(forageId)) : '');

	/** What the server cannot tell: somebody said they sowed it, and the day is missing. */
	const missing = (): Record<string, string> =>
		Object.fromEntries(
			forageIds.flatMap((id, index) =>
				growsByItself(landUse) && isSown(id) && !sowingOf(id)
					? [[`forages.${index}.sown_on`, 'Indicá cuándo, aunque sea aproximado.']]
					: []
			)
		);

	const draft = (): CoverForageDraft[] =>
		forageIds.map((forageId) => ({ forageId, sownOn: sowingOf(forageId) || null }));

	return {
		forageIds,
		isSown,
		sowingOf,
		missing,
		draft,
		setForageIds,
		setSowing: (forageId: number, date: string) => setSownOn((all) => ({ ...all, [forageId]: date })),
		setSown: (forageId: number, sown: boolean) => setSaidSown((all) => ({ ...all, [forageId]: sown }))
	};
}
