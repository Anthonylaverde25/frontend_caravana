import type { EntryOrder } from '@/features/entry-orders/types';

/** What the purchase declared of each sex against what arrives, for the warning before registering. */
export interface SexCheck {
  declaredMales: number;
  declaredFemales: number;
  /** Already received in earlier receptions plus what is being loaded now. */
  males: number;
  females: number;
  /** Some sex goes over what was declared: the server will raise "Machos de más" / "Hembras de más". */
  exceeds: boolean;
}

/**
 * The sexes being received against the ones the purchase declared, over the whole order (a troop
 * may come in several DTE). Null when the purchase did not say how many of each: then each caravan
 * says its sex and there is nothing to compare.
 */
/** What the check reads of a purchase: an order saved, or the troop of "Registrar ingreso" (nothing received yet). */
export type SexCheckPurchase = Pick<EntryOrder, 'sex_composition' | 'male_count' | 'female_count'> &
  Partial<Pick<EntryOrder, 'received_male_count' | 'received_female_count'>>;

export const sexCheckOf = (order: SexCheckPurchase, loadingMales: number, loadingFemales: number): SexCheck | null => {
  if (order.sex_composition !== 'MIXED' || order.male_count == null || order.female_count == null) return null;

  const males = (order.received_male_count ?? 0) + loadingMales;
  const females = (order.received_female_count ?? 0) + loadingFemales;

  return {
    declaredMales: order.male_count,
    declaredFemales: order.female_count,
    males,
    females,
    exceeds: males > order.male_count || females > order.female_count
  };
};

const word = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

export const malesAndFemales = (males: number, females: number): string =>
  `${word(males, 'macho', 'machos')} y ${word(females, 'hembra', 'hembras')}`;
