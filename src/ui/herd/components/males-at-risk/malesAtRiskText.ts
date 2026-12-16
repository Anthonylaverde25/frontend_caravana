import type { MaleAtRisk } from '@/features/male-exposure/types';
import { formatDate } from '@/core/paddocks/domain/rules/paddockRules';

const NAMED = 5;

const months = (count: number) => `${count} ${count === 1 ? 'mes' : 'meses'}`;

const listed = (names: string[]) =>
	names.length < 2 ? names.join('') : `${names.slice(0, -1).join(', ')} y ${names[names.length - 1]}`;

/** "3 machos sin castrar junto a hembras" */
export const malesAtRiskTitle = (males: MaleAtRisk[]): string =>
	`${males.length} ${males.length === 1 ? 'macho' : 'machos'} sin castrar junto a hembras`;

/** Who they live with: "Comparten Potrero Único con 6 hembras de Vientres." */
export function malesAtRiskCompany(males: MaleAtRisk[]): string {
	const [first] = males;
	const females = `${first.females} ${first.females === 1 ? 'hembra' : 'hembras'} de ${listed(first.female_batches.map((b) => b.name))}`;
	const verb = males.length === 1 ? 'Comparte' : 'Comparten';

	return `${verb} ${first.paddock_name ?? 'lote'} con ${females}.`;
}

/** The first NAMED animals by tag, the rest counted (never "y 1 más"): a whole batch of calves still reads in one line. */
const named = (males: MaleAtRisk[]): string =>
	males.length <= NAMED + 1
		? listed(males.map((m) => m.identification))
		: `${males
				.slice(0, NAMED)
				.map((m) => m.identification)
				.join(', ')} y ${males.length - NAMED} más`;

/** "15 meses", or "9 a 15 meses" when they differ. */
const ages = (males: MaleAtRisk[]): string => {
	const all = males.map((m) => m.age_months ?? 0);
	const [min, max] = [Math.min(...all), Math.max(...all)];

	return min === max ? months(min) : `${min} a ${months(max)}`;
};

/** One line per reason, each with its animals: the rancher reads why before deciding. */
export function malesAtRiskLines(males: MaleAtRisk[]): string[] {
	const grown = males.filter((m) => m.status === 'CAN_SERVE');
	const soon = males.filter((m) => m.status === 'SOON');
	const unknown = males.filter((m) => m.status === 'AGE_UNKNOWN');
	const firstDate = soon.map((m) => m.serves_from ?? '').sort()[0];

	return [
		grown.length > 0
			? `${named(grown)} (${ages(grown)}): ya ${grown.length === 1 ? 'puede' : 'pueden'} servir.`
			: null,
		soon.length > 0
			? `${named(soon)} (${ages(soon)}): ${soon.length === 1 ? 'puede' : 'pueden'} servir desde el ${formatDate(firstDate)}.`
			: null,
		unknown.length > 0
			? `${named(unknown)}: sin fecha de nacimiento. Revisá si ya ${unknown.length === 1 ? 'puede' : 'pueden'} servir.`
			: null
	].filter((line): line is string => line !== null);
}
