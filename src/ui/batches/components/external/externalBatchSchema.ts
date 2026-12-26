import { z } from 'zod';
import type { EntryOrder, EntryOrderDestinationPayload, StoreEntryOrderPayload } from '@/features/entry-orders/types';
import { modeOf } from '@/core/entry-orders/domain/rules/destinationCoverage';

const optionalNumber = z.preprocess(
  (val) => (val === '' || val === null || val === undefined ? null : Number(val)),
  z.number({ invalid_type_error: 'Tiene que ser un número' }).nullable()
);

/** A choice still to make: null until made. Demanded in the refinement, so it never hides the other errors. */
const pickedNumber = z.preprocess((val) => (val === '' || val === null || val === undefined ? null : Number(val)), z.number().nullable());

/** Head of the troop: the sum of its categories' head (0 while none is declared). */
export const headCountOf = (lines: { head_count?: unknown }[] | undefined): number =>
  (lines ?? []).reduce<number>((sum, line) => sum + (Number(line.head_count) || 0), 0);

/**
 * The troop of an entry order as the "Nueva orden de ingreso" form holds it, as needed to confirm
 * the purchase. The same rules the server applies (EntryTroop), checked here first so the form
 * marks the field before submitting. A draft is held to draftErrorsOf() instead.
 * A troop brings one or more categories, each with its head; the head of the troop is their sum.
 * Whether the categories admit the declared sexes is enforced by the form itself, which fixes the
 * composition when the categories leave a single one, and by the server.
 *
 * Where the animals go: decided at the reception (LATER, "Definir al recibir", the default of a
 * planned order), all to one own batch (SAME) or distributed by category and sex (DISTRIBUTE).
 * Whatever is left without a destination goes to a transit batch whose name is optional: the
 * section shows only when something may go there (`needs_transit_batch`, kept by the destination
 * section, which knows the categories' sexes).
 */
export const externalBatchSchema = z
  .object({
    // What is required is demanded in superRefine(): a field failing here would skip it, and the
    // troop and the destination would not be marked until the provider was chosen.
    provider_id: pickedNumber,
    farm_id: pickedNumber,
    auction_number: z
      .string()
      .trim()
      .max(20, 'Máximo 20 caracteres')
      .regex(/^[A-Za-z0-9]*$/, 'Sólo letras y números'),
    batch_name_mode: z.enum(['AUTO', 'CUSTOM']),
    batch_name: z.string().trim().max(255),
    destination_mode: z.enum(['SAME', 'DISTRIBUTE', 'LATER']),
    same_batch_id: z.number().nullable(),
    destinations: z.array(
      z.object({
        category_position: z.number(),
        breed_position: z.number().nullable().optional(),
        sex_scope: z.enum(['ALL', 'M', 'H']),
        destination_batch_id: z.number()
      })
    ),
    needs_transit_batch: z.boolean(),
    categories: z
      .array(
        z.object({
          category_id: z.number().nullable(),
          head_count: optionalNumber
        })
      ),
    sex_composition: z.enum(['MALE', 'FEMALE', 'MIXED']).nullable().optional(),
    male_count: optionalNumber,
    female_count: optionalNumber,
    /**
     * No longer asked on screen: kept so an older draft or a scanned ING-02 sheet keeps what it
     * declared. The server still checks the ranges.
     */
    condition: z.enum(['REGULAR', 'GOOD', 'VERY_GOOD', 'EXCELLENT']).nullable().optional(),
    age_min_months: optionalNumber,
    age_max_months: optionalNumber,
    knows_to_eat: z.boolean().nullable().optional(),
    tick_vaccinated: z.boolean().nullable().optional(),
    shrink_percent: optionalNumber,
    /** "Registrar ingreso": the animals are weighed at the chute, so no estimated weight is asked. */
    weighed_at_reception: z.boolean().optional(),
    estimated_weight: optionalNumber,
    min_weight: optionalNumber,
    max_weight: optionalNumber,
    purchase_date: z.string().min(1, 'Indicá la fecha de compra'),
    employee_id: z.number().int().positive().nullable().optional(),
    responsable: z.string().trim().max(255),
    observations: z.string().trim().max(2000),
    breeds: z
      .array(
        z.object({
          breed_id: z.number().nullable(),
          color_id: z.number().nullable(),
          /** The category line it belongs to; null, the whole troop. */
          category_position: z.number().nullable().optional(),
          /** Head of its line of this breed, optional ("3 Angus" of 5 heifers). */
          head_count: optionalNumber.optional(),
          /** Calves of several breeds: how many of this breed are males and females, optional. */
          male_count: optionalNumber.optional(),
          female_count: optionalNumber.optional()
        })
      )
  })
  .superRefine((data, ctx) => {
    const issue = (path: string, message: string) => ctx.addIssue({ code: z.ZodIssueCode.custom, path: [path], message });

    if (data.provider_id == null) issue('provider_id', 'Elegí el proveedor');
    if (data.farm_id == null) issue('farm_id', 'Elegí el establecimiento');
    if (data.categories.length === 0) issue('categories', 'Declará al menos una categoría');
    if (data.breeds.length === 0) issue('breeds', 'Declará al menos una raza');
    // The sex follows from the categories: asked only once they are all chosen.
    if (data.sex_composition == null && data.categories.length > 0 && data.categories.every((line) => line.category_id != null)) {
      issue('sex_composition', 'Indicá el sexo');
    }

    if (data.destination_mode === 'SAME' && data.same_batch_id == null) {
      issue('same_batch_id', 'Elegí el lote propio de destino');
    }

    // The transit batch's name is never demanded: without one, the reception that needs the batch
    // names it after the order ("Tránsito EN-…").

    const categoryIds = new Set<number>();

    data.categories.forEach((line, index) => {
      const lineIssue = (field: 'category_id' | 'head_count', message: string) =>
        ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['categories', index, field], message });

      if (line.category_id == null) lineIssue('category_id', 'Elegí la categoría');
      else if (categoryIds.has(line.category_id)) lineIssue('category_id', 'Categoría repetida: sumá sus cabezas en un renglón');
      else categoryIds.add(line.category_id);

      if (line.head_count == null) lineIssue('head_count', 'Indicá las cabezas');
      else if (!Number.isInteger(line.head_count) || line.head_count < 1) lineIssue('head_count', 'Al menos una cabeza');
    });

    const headCount = headCountOf(data.categories);

    // Both sexes may come without how many of each (calves whose sex was not declared).
    if (data.sex_composition === 'MIXED' && (data.male_count != null || data.female_count != null)) {
      if (!data.male_count || !data.female_count) {
        issue('male_count', 'Indicá cuántos machos y cuántas hembras');
      } else if (data.male_count + data.female_count !== headCount) {
        issue('male_count', `Machos y hembras suman ${data.male_count + data.female_count}, no ${headCount}`);
      }
    }

    if (data.estimated_weight == null) {
      if (!data.weighed_at_reception) issue('estimated_weight', 'Indicá el peso aproximado');
    } else if (data.estimated_weight <= 0) {
      issue('estimated_weight', 'Mayor a cero');
    }

    if (data.shrink_percent != null && (data.shrink_percent < 0 || data.shrink_percent >= 100)) {
      issue('shrink_percent', 'Entre 0 y 100');
    }

    // Head by breed, line by line, when said: every breed of the line counted, adding up to the line.
    data.categories.forEach((line, lineIndex) => {
      const position = lineIndex + 1;
      const own = data.breeds.map((b, i) => ({ b, i })).filter(({ b }) => b.category_position === position);
      const counted = own.filter(({ b }) => b.head_count != null);

      if (own.length < 2 || counted.length === 0 || line.head_count == null) return;

      const breedIssue = (i: number, message: string) =>
        ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['breeds', i, 'head_count'], message });
      const sum = counted.reduce((total, { b }) => total + (b.head_count as number), 0);

      own.filter(({ b }) => b.head_count == null).forEach(({ i }) => breedIssue(i, 'Indicá las cabezas, o borrá las de las otras razas'));
      own.filter(({ b }) => b.head_count != null && (!Number.isInteger(b.head_count) || (b.head_count as number) < 1)).forEach(({ i }) => breedIssue(i, 'Al menos una'));

      if (counted.length === own.length && sum !== line.head_count) breedIssue(own[own.length - 1].i, `Suman ${sum} de ${line.head_count}`);
    });

    // Males and females by breed (calves of several breeds), when said: every breed of the line, both counts.
    data.categories.forEach((_, lineIndex) => {
      const position = lineIndex + 1;
      const own = data.breeds.map((b, i) => ({ b, i })).filter(({ b }) => b.category_position === position);
      const split = own.filter(({ b }) => b.male_count != null || b.female_count != null);

      if (split.length === 0) return;

      const sexIssue = (i: number, message: string) =>
        ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['breeds', i, 'male_count'], message });

      own
        .filter(({ b }) => b.male_count == null || b.female_count == null)
        .forEach(({ i }) => sexIssue(i, 'Indicá machos y hembras de cada raza, o de ninguna'));
      split
        .filter(({ b }) => b.head_count != null && b.male_count != null && b.female_count != null && b.male_count + b.female_count !== b.head_count)
        .forEach(({ b, i }) => sexIssue(i, `Machos y hembras suman ${(b.male_count ?? 0) + (b.female_count ?? 0)} de ${b.head_count}`));
    });

    const pairs = new Set<string>();

    data.breeds.forEach((line, index) => {
      if (line.breed_id == null) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['breeds', index, 'breed_id'],
          message: 'Elegí la raza'
        });
        return;
      }

      // The same breed and coat may go for two categories, never twice for the same one.
      const pair = `${line.breed_id}:${line.color_id ?? '-'}:${line.category_position ?? '*'}`;

      if (pairs.has(pair)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['breeds', index, 'color_id'],
          message: 'Raza y pelaje repetidos'
        });
      }

      pairs.add(pair);
    });
  })
  // Past the refinement the choices are made.
  .transform((data) => ({
    ...data,
    provider_id: data.provider_id as number,
    farm_id: data.farm_id as number,
    sex_composition: data.sex_composition as 'MALE' | 'FEMALE' | 'MIXED'
  }));

export type ExternalBatchFormInput = z.input<typeof externalBatchSchema>;
export type ExternalBatchFormValues = z.output<typeof externalBatchSchema>;

const today = (): string => new Date().toISOString().slice(0, 10);

/**
 * A blank form. A planned order leaves the destination to the reception; "Registrar ingreso"
 * receives at once, so it starts on one own batch.
 */
export const emptyExternalBatchForm = (destinationMode: 'SAME' | 'LATER' = 'LATER'): ExternalBatchFormInput => ({
  provider_id: undefined,
  farm_id: undefined,
  auction_number: '',
  batch_name_mode: 'AUTO',
  batch_name: '',
  destination_mode: destinationMode,
  same_batch_id: null,
  destinations: [],
  needs_transit_batch: destinationMode === 'LATER',
  categories: [{ category_id: null, head_count: null }],
  sex_composition: undefined as unknown as 'MALE',
  male_count: null,
  female_count: null,
  condition: null,
  age_min_months: null,
  age_max_months: null,
  knows_to_eat: null,
  tick_vaccinated: null,
  shrink_percent: null,
  weighed_at_reception: false,
  estimated_weight: null,
  min_weight: null,
  max_weight: null,
  purchase_date: today(),
  employee_id: null,
  responsable: '',
  observations: '',
  breeds: [{ breed_id: null, color_id: null }]
});

/** A draft back into the form, to keep editing it. */
export const formFromOrder = (order: EntryOrder): ExternalBatchFormInput => {
  const rules: EntryOrderDestinationPayload[] = order.destinations.map((d) => ({
    category_position: d.category_position,
    breed_position: d.breed_position ?? null,
    sex_scope: d.sex_scope,
    destination_batch_id: d.batch.id
  }));
  const mode = modeOf(rules, order.categories.length);

  return {
    provider_id: order.provider.id,
    farm_id: order.farm.id,
    auction_number: order.auction_number ?? '',
    batch_name_mode: order.batch_name_mode,
    batch_name: order.batch_name_mode === 'CUSTOM' ? (order.batch_name ?? '') : '',
    destination_mode: mode,
    same_batch_id: mode === 'SAME' ? rules[0].destination_batch_id : null,
    destinations: mode === 'DISTRIBUTE' ? rules : [],
    needs_transit_batch: order.needs_transit_batch,
    categories:
      order.categories.length > 0
        ? order.categories.map((c) => ({ category_id: c.category_id, head_count: c.head_count }))
        : [{ category_id: null, head_count: null }],
    sex_composition: order.sex_composition ?? (undefined as unknown as 'MALE'),
    male_count: order.male_count,
    female_count: order.female_count,
    condition: order.condition,
    age_min_months: order.age_min_months,
    age_max_months: order.age_max_months,
    knows_to_eat: order.knows_to_eat,
    tick_vaccinated: order.tick_vaccinated,
    shrink_percent: order.shrink_percent,
    weighed_at_reception: false,
    estimated_weight: order.estimated_weight,
    min_weight: order.min_weight,
    max_weight: order.max_weight,
    purchase_date: order.purchase_date,
    employee_id: order.assignee?.id ?? null,
    responsable: order.responsable ?? '',
    observations: order.observations ?? '',
    breeds:
      order.breeds.length > 0
        ? order.breeds.map((b) => ({
            breed_id: b.breed_id,
            color_id: b.color_id,
            category_position: b.category_position ?? null,
            head_count: b.head_count ?? null,
            male_count: b.male_count ?? null,
            female_count: b.female_count ?? null
          }))
        : [{ breed_id: null, color_id: null }]
  };
};

/**
 * The destinations as the server takes them, for the lines that are sent: a line's position is
 * its place among the categories sent, which a blank line of a draft does not take.
 */
/** A line's position among the categories sent (a blank line of a draft is not sent), by its place in the form. */
const sentPositions = (categories: { category_id?: number | null }[]): Map<number, number> => {
  const positions = new Map<number, number>();

  categories.forEach((line, index) => {
    if (line.category_id != null) positions.set(index + 1, positions.size + 1);
  });

  return positions;
};

/** A breed line's position among the breeds sent (one without its breed is not sent), by its place in the form. */
const sentBreedPositions = (breeds: { breed_id?: number | null }[]): Map<number, number> => {
  const positions = new Map<number, number>();

  breeds.forEach((line, index) => {
    if (line.breed_id != null) positions.set(index + 1, positions.size + 1);
  });

  return positions;
};

const destinationsOf = (
  input: Pick<ExternalBatchFormInput, 'destination_mode' | 'same_batch_id' | 'destinations' | 'categories' | 'breeds'>
): EntryOrderDestinationPayload[] => {
  const positions = sentPositions(input.categories);
  const breedPositions = sentBreedPositions(input.breeds);

  const rules: EntryOrderDestinationPayload[] =
    input.destination_mode === 'SAME' && input.same_batch_id != null
      ? [...positions.keys()].map((position) => ({
          category_position: position,
          sex_scope: 'ALL',
          destination_batch_id: input.same_batch_id as number
        }))
      : input.destination_mode === 'DISTRIBUTE'
        ? (input.destinations as EntryOrderDestinationPayload[])
        : [];

  return rules
    .filter((rule) => positions.has(rule.category_position) && (rule.breed_position == null || breedPositions.has(rule.breed_position)))
    .map((rule) => ({
      ...rule,
      category_position: positions.get(rule.category_position) as number,
      breed_position: rule.breed_position == null ? null : (breedPositions.get(rule.breed_position) as number)
    }));
};

/**
 * A draft only needs to know who sells and from where: the rest can be completed later, and is
 * demanded when the purchase is confirmed. What is filled in is still checked by the server.
 */
export const draftErrorsOf = (input: ExternalBatchFormInput): Partial<Record<'provider_id' | 'farm_id', string>> => ({
  ...(input.provider_id == null || (input.provider_id as unknown) === '' ? { provider_id: 'Elegí el proveedor' } : {}),
  ...(input.farm_id == null || (input.farm_id as unknown) === '' ? { farm_id: 'Elegí el establecimiento' } : {})
});

/** The draft as it is, with what is still blank sent as null. */
export const toDraftPayload = (input: ExternalBatchFormInput): Omit<StoreEntryOrderPayload, 'confirm'> => {
  const num = (value: unknown): number | null => (value === '' || value == null || Number.isNaN(Number(value)) ? null : Number(value));
  const text = (value: string | undefined) => (value == null || value.trim() === '' ? null : value.trim());
  const mixed = input.sex_composition === 'MIXED';

  return {
    provider_id: Number(input.provider_id),
    farm_id: Number(input.farm_id),
    auction_number: text(input.auction_number),
    batch_name_mode: input.batch_name_mode,
    batch_name: input.batch_name_mode === 'CUSTOM' ? text(input.batch_name) : null,
    categories: input.categories
      .filter((c) => c.category_id != null)
      .map((c) => ({ category_id: c.category_id as number, head_count: num(c.head_count) })),
    sex_composition: input.sex_composition ?? null,
    male_count: mixed ? num(input.male_count) : null,
    female_count: mixed ? num(input.female_count) : null,
    condition: input.condition ?? null,
    age_min_months: num(input.age_min_months),
    age_max_months: num(input.age_max_months),
    knows_to_eat: input.knows_to_eat ?? null,
    tick_vaccinated: input.tick_vaccinated ?? null,
    shrink_percent: num(input.shrink_percent),
    estimated_weight: num(input.estimated_weight),
    min_weight: num(input.min_weight),
    max_weight: num(input.max_weight),
    purchase_date: input.purchase_date,
    employee_id: input.employee_id ?? null,
    responsable: input.employee_id ? null : text(input.responsable),
    observations: text(input.observations),
    // A breed of a blank line has no category to point to: it goes to the whole troop.
    breeds: input.breeds
      .filter((b) => b.breed_id != null)
      .map((b) => ({
        breed_id: b.breed_id as number,
        color_id: b.color_id,
        category_position: b.category_position == null ? null : (sentPositions(input.categories).get(b.category_position) ?? null),
        head_count: num(b.head_count),
        male_count: mixed ? num(b.male_count) : null,
        female_count: mixed ? num(b.female_count) : null
      })),
    destinations: destinationsOf(input)
  };
};

export const toEntryOrderPayload = (values: ExternalBatchFormValues): Omit<StoreEntryOrderPayload, 'confirm'> => {
  const mixed = values.sex_composition === 'MIXED';
  const text = (value: string) => (value === '' ? null : value);

  return {
    provider_id: values.provider_id,
    farm_id: values.farm_id,
    auction_number: text(values.auction_number),
    batch_name_mode: values.batch_name_mode,
    batch_name: values.batch_name_mode === 'CUSTOM' ? values.batch_name : null,
    categories: values.categories.map((c) => ({ category_id: c.category_id as number, head_count: c.head_count })),
    sex_composition: values.sex_composition,
    male_count: mixed ? values.male_count : null,
    female_count: mixed ? values.female_count : null,
    condition: values.condition ?? null,
    age_min_months: values.age_min_months,
    age_max_months: values.age_max_months,
    knows_to_eat: values.knows_to_eat ?? null,
    tick_vaccinated: values.tick_vaccinated ?? null,
    shrink_percent: values.shrink_percent,
    estimated_weight: values.estimated_weight,
    min_weight: values.min_weight,
    max_weight: values.max_weight,
    purchase_date: values.purchase_date,
    employee_id: values.employee_id ?? null,
    responsable: values.employee_id ? null : text(values.responsable),
    observations: text(values.observations),
    breeds: values.breeds.map((b) => ({
      breed_id: b.breed_id as number,
      color_id: b.color_id,
      category_position: b.category_position ?? null,
      head_count: b.head_count ?? null,
      male_count: mixed ? (b.male_count ?? null) : null,
      female_count: mixed ? (b.female_count ?? null) : null
    })),
    destinations: destinationsOf(values)
  };
};
