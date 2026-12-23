/**
 * Writes with digits the numbers of a dictated Spanish text, so tags and kilos can be checked at a
 * glance: "la cero tres dos uno pesó doscientos cuarenta y cinco" → "la 0321 pesó 245".
 *
 * Left as they are: a lone number under ten ("dos vacas") and capitalised words inside a sentence,
 * which are names of batches or paddocks ("potrero Quince").
 */
const UNITS = new Map<string, number>(
	Object.entries({
		uno: 1,
		una: 1,
		un: 1,
		dos: 2,
		tres: 3,
		cuatro: 4,
		cinco: 5,
		seis: 6,
		siete: 7,
		ocho: 8,
		nueve: 9
	})
);

const TEENS = new Map<string, number>(
	Object.entries({
		diez: 10,
		once: 11,
		doce: 12,
		trece: 13,
		catorce: 14,
		quince: 15,
		dieciseis: 16,
		diecisiete: 17,
		dieciocho: 18,
		diecinueve: 19,
		veinte: 20,
		veintiuno: 21,
		veintiun: 21,
		veintiuna: 21,
		veintidos: 22,
		veintitres: 23,
		veinticuatro: 24,
		veinticinco: 25,
		veintiseis: 26,
		veintisiete: 27,
		veintiocho: 28,
		veintinueve: 29
	})
);

const TENS = new Map<string, number>(
	Object.entries({
		treinta: 30,
		cuarenta: 40,
		cincuenta: 50,
		sesenta: 60,
		setenta: 70,
		ochenta: 80,
		noventa: 90
	})
);

const HUNDREDS = new Map<string, number>(
	Object.entries({
		ciento: 100,
		doscient: 200,
		trescient: 300,
		cuatrocient: 400,
		quinient: 500,
		seiscient: 600,
		setecient: 700,
		ochocient: 800,
		novecient: 900
	})
);

interface Parsed {
	/** Index of the first word after the number. */
	next: number;
	value: number;
}

function plain(word: string): string {
	return word.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
}

function hundredsOf(word: string | undefined): number | undefined {
	return word === undefined ? undefined : (HUNDREDS.get(word) ?? HUNDREDS.get(word.replace(/[oa]s$/, '')));
}

function parseBelowThousand(words: string[], start: number): Parsed | null {
	if (words[start] === 'cien') return { next: start + 1, value: 100 };

	const hundreds = hundredsOf(words[start]);
	let next = hundreds === undefined ? start : start + 1;
	let value = hundreds ?? 0;
	const tens = TENS.get(words[next]);
	const small = TEENS.get(words[next]) ?? UNITS.get(words[next]);

	if (tens !== undefined) {
		value += tens;
		next += 1;

		const unit = UNITS.get(words[next + 1]);

		if (words[next] === 'y' && unit !== undefined) {
			value += unit;
			next += 2;
		}
	} else if (small !== undefined) {
		value += small;
		next += 1;
	}

	return next === start ? null : { next, value };
}

function parseNumber(words: string[], start: number): Parsed | null {
	const head = words[start] === 'mil' ? { next: start, value: 1 } : parseBelowThousand(words, start);

	if (!head || words[head.next] !== 'mil') return head;

	const tail = parseBelowThousand(words, head.next + 1);

	return { next: tail?.next ?? head.next + 1, value: head.value * 1000 + (tail?.value ?? 0) };
}

/** A tag said digit by digit, or with leading zeros ("cero cuarenta y cinco" → "045"). */
function parseDigits(words: string[], start: number): { next: number; text: string } | null {
	let next = start;
	let text = '';

	while (words[next] === 'cero' || UNITS.has(words[next])) {
		text += UNITS.get(words[next]) ?? 0;
		next += 1;
	}

	if (words[next] === 'mil') return null;

	if (/^0+$/.test(text)) {
		const rest = parseNumber(words, next);

		if (rest) return { next: rest.next, text: `${text}${rest.value}` };
	}

	return text.length > 1 ? { next, text } : null;
}

/** Converts a run of words separated only by spaces. */
function convertRun(run: string, startsSentence: boolean): string {
	const originals = run.split(/\s+/);
	const words = originals.map((word, index) =>
		/^\p{Lu}/u.test(word) && !(index === 0 && startsSentence) ? '' : plain(word)
	);
	const output: string[] = [];
	let index = 0;

	while (index < words.length) {
		const digits = parseDigits(words, index);
		const number = digits ? null : parseNumber(words, index);

		if (digits) {
			output.push(digits.text);
			index = digits.next;
		} else if (number && words[number.next] === 'y' && words[number.next + 1] === 'medio') {
			output.push(`${number.value},5`);
			index = number.next + 2;
		} else if (number && number.value >= 10) {
			output.push(String(number.value));
			index = number.next;
		} else {
			output.push(originals[index]);
			index += 1;
		}
	}

	return output.join(' ');
}

export function writeNumbersAsDigits(text: string): string {
	return text.replace(/\p{L}+(?:\s+\p{L}+)*/gu, (run, offset: number) =>
		convertRun(run, offset === 0 || /[.!?¿¡]\s*$/.test(text.slice(0, offset)))
	);
}
