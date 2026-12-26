/** The caravans a DTE lacks: they are loaded, or their animals did not come off the truck. */
export type MissingCaravansFate = 'LOAD' | 'DID_NOT_COME';

/** What was written about what a registration lacks against its papers. */
export interface ShortfallAnswers {
	missingFate: MissingCaravansFate;
	missingReason: string;
	/** Nothing else will come: the order is closed incomplete. */
	closeNow: boolean;
	closeReason: string;
}

const heads = (n: number) => (n === 1 ? '1 cabeza' : `${n} cabezas`);

const isReason = (text: string) => text.trim().length >= 3;

/**
 * What a registration ("Registrar ingreso") lacks: head of the DTE without caravan, and head bought
 * without DTE. A registration leaves nothing in transit, so the first are loaded or declared as not
 * having come off; the second come in another trip, unless the user closes the order.
 */
export const entryShortfallOf = (received: number, dteHeads: number, bought: number, answers: ShortfallAnswers) => {
	const caravansMissing = received > 0 ? Math.max(0, dteHeads - received) : 0;
	const didNotCome = answers.missingFate === 'DID_NOT_COME' && caravansMissing > 0;
	const short = received > 0 && dteHeads < bought;
	const closes = short && answers.closeNow;
	const one = caravansMissing === 1;

	return {
		caravansMissing,
		short,
		closeReasonMissing: closes && !isReason(answers.closeReason),
		missingReasonMissing: didNotCome && !isReason(answers.missingReason),
		/** The caravans are still to load: nothing was said about them. */
		toLoad:
			caravansMissing > 0 && !didNotCome
				? `${one ? 'Falta 1 caravana' : `Faltan ${caravansMissing} caravanas`} del DTE: cargalas, o marcá que no ${one ? 'bajó' : 'bajaron'} y por qué.`
				: null,
		message: `El DTE declara ${dteHeads} de ${bought} cabezas compradas: la orden queda "En espera de DTE" por ${heads(bought - dteHeads)}, que llegan en otro viaje.`,
		/** What the registration sends about it. */
		missingHeadCount: didNotCome ? caravansMissing : 0,
		missingReason: didNotCome ? answers.missingReason.trim() : null,
		closeIncompleteReason: closes ? answers.closeReason.trim() || null : null
	};
};
