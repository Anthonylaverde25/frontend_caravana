import type { Par01PrintFemale } from './Par01PrintContext';

export type Par01BreedMode = 'WRITTEN' | 'CODE' | 'FIXED';

export interface Par01BreedSelection {
  breedId: number;
  breedName: string;
  colorId: number | null;
  colorName: string | null;
}

export interface Par01BreedEntry extends Par01BreedSelection {
  /** Single letter printed on paper (`A`, `B`, `C`, `D`). */
  code: string;
}

export interface Par01SheetConfig {
  tagAtBirth: boolean;
  weighAtBirth: boolean;
  breedMode: Par01BreedMode;
  fixedBreed: Par01BreedSelection | null;
  breedLegend: Par01BreedEntry[];
  orientation: 'auto' | 'portrait' | 'landscape';
}

export const DEFAULT_PAR01_CONFIG: Par01SheetConfig = {
  tagAtBirth: true,
  weighAtBirth: true,
  breedMode: 'WRITTEN',
  fixedBreed: null,
  breedLegend: [],
  orientation: 'auto'
};

export type Par01ColumnKey =
  | 'n'
  | 'madre'
  | 'res_v'
  | 'res_nm'
  | 'res_m'
  | 'res_n'
  | 'cria'
  | 'sexo_m'
  | 'sexo_h'
  | 'peso'
  | 'raza'
  | 'pelaje'
  | 'fecha'
  | 'fuera';

export interface Par01Column {
  key: Par01ColumnKey;
  label: string;
  sub?: string;
  center?: boolean;
  box?: boolean;
  ticks?: boolean;
  group?: 'outcome' | 'sex';
  width: number;
}

interface ColumnSpec extends Omit<Par01Column, 'width'> {
  minMm: number;
  maxMm: number;
  grow: number;
}

export const PORTRAIT_ROWS = 16;
export const LANDSCAPE_ROWS = 12;
export const FREE_ROWS_FROM_ORDER = 4;

const PRINTABLE_MM = { portrait: 192, landscape: 281 } as const;

export const formatBreedLabel = (entry: Par01BreedSelection): string =>
  entry.colorName ? `${entry.breedName} ${entry.colorName}` : entry.breedName;

const specsOf = (config: Par01SheetConfig, isBlank: boolean): ColumnSpec[] => {
  const specs: ColumnSpec[] = [
    { key: 'n', label: '#', minMm: 6.5, maxMm: 9, grow: 0, center: true },
    isBlank
      ? { key: 'madre', label: 'Caravana madre', sub: '10 dígitos', minMm: 31.5, maxMm: 44, grow: 0.6, ticks: true }
      : { key: 'madre', label: 'Caravana madre', sub: 'pre-impresa', minMm: 22.5, maxMm: 34, grow: 0.4 },
    { key: 'res_v', label: 'Parió', sub: '(V)', minMm: 9.5, maxMm: 13, grow: 0.1, center: true, box: true, group: 'outcome' },
    { key: 'res_nm', label: 'Nació m.', sub: '(NM)', minMm: 10.5, maxMm: 14, grow: 0.1, center: true, box: true, group: 'outcome' },
    { key: 'res_m', label: 'Murió', sub: '(M)', minMm: 9.5, maxMm: 13, grow: 0.1, center: true, box: true, group: 'outcome' },
    { key: 'res_n', label: 'Atrasada', sub: '(N)', minMm: 13, maxMm: 15.5, grow: 0.1, center: true, box: true, group: 'outcome' }
  ];

  if (config.tagAtBirth) {
    specs.push({ key: 'cria', label: 'Caravana cría', sub: '10 díg. (opc.)', minMm: 31.5, maxMm: 44, grow: 0.7, ticks: true });
  }

  specs.push(
    { key: 'sexo_m', label: 'M', minMm: 8, maxMm: 12, grow: 0.1, center: true, box: true, group: 'sex' },
    { key: 'sexo_h', label: 'H', minMm: 8, maxMm: 12, grow: 0.1, center: true, box: true, group: 'sex' }
  );

  if (config.weighAtBirth) {
    specs.push({ key: 'peso', label: 'Peso', sub: 'kg (opc.)', minMm: 12.5, maxMm: 22, grow: 0.4, center: true });
  }

  if (config.breedMode === 'CODE') {
    const letters = config.breedLegend.map((b) => b.code);
    const sub = letters.length === 0 ? 'A–D' : letters.length <= 2 ? letters.join(' / ') : `${letters[0]}–${letters[letters.length - 1]}`;
    specs.push({ key: 'raza', label: 'Raza', sub, minMm: 12, maxMm: 16, grow: 0.15, center: true });
  } else if (config.breedMode === 'WRITTEN') {
    specs.push({ key: 'raza', label: 'Raza', sub: 'opc.', minMm: 17, maxMm: 36, grow: 1.1 });
    specs.push({ key: 'pelaje', label: 'Pelaje', sub: 'opc.', minMm: 15.5, maxMm: 32, grow: 0.9 });
  }

  specs.push({ key: 'fecha', label: 'Fecha', sub: 'DD/MM/AA', minMm: 18, maxMm: 28, grow: 0.5, center: true });

  if (!isBlank) {
    specs.push({ key: 'fuera', label: 'Fuera orden', sub: '(X)', minMm: 10, maxMm: 14, grow: 0.1, center: true, box: true });
  }

  return specs;
};

const solve = (specs: ColumnSpec[], printableMm: number): { columns: Par01Column[]; fits: boolean } => {
  const baseSum = specs.reduce((s, c) => s + c.minMm, 0);
  const cols = specs.map((c) => ({ ...c, mm: c.minMm }));
  let extra = Math.max(0, printableMm - baseSum);

  for (let pass = 0; pass < 5 && extra > 0.5; pass++) {
    const eligible = cols.filter((c) => c.grow > 0 && c.mm < c.maxMm - 0.1);
    const totalGrow = eligible.reduce((s, c) => s + c.grow, 0);
    if (totalGrow <= 0) break;

    let used = 0;
    eligible.forEach((c) => {
      const add = Math.min(extra * (c.grow / totalGrow), c.maxMm - c.mm);
      c.mm += add;
      used += add;
    });
    extra -= used;
    if (used < 0.1) break;
  }

  if (extra > 0.2) {
    const targets = cols.filter((c) => c.key !== 'n');
    const weights = targets.map((c) => (c.box ? 0.3 : c.ticks ? 1.2 : 1.0));
    const wSum = weights.reduce((a, b) => a + b, 0);
    targets.forEach((c, i) => {
      c.mm += extra * (weights[i] / wSum);
    });
  }

  const totalMm = cols.reduce((s, c) => s + c.mm, 0);

  return {
    columns: cols.map(({ minMm: _min, maxMm: _max, grow: _grow, mm, ...column }) => ({
      ...column,
      width: (mm / totalMm) * 100
    })),
    fits: baseSum <= printableMm
  };
};

export const par01ColumnsOf = (config: Par01SheetConfig, isBlank: boolean, landscape: boolean): Par01Column[] =>
  solve(specsOf(config, isBlank), landscape ? PRINTABLE_MM.landscape : PRINTABLE_MM.portrait).columns;

export const par01FitsPortrait = (config: Par01SheetConfig, isBlank: boolean): boolean =>
  solve(specsOf(config, isBlank), PRINTABLE_MM.portrait).fits;

export interface Par01BatchGroup {
  key: string;
  id: number | null;
  name: string;
  code: string;
  pending: number;
  overdue: number;
}

export interface Par01RowItem {
  num: number;
  female: Par01PrintFemale | null;
  batchKey: string | null;
  isFree: boolean;
}

export interface Par01PaginatedPage {
  pageNum: number;
  pageTotal: number;
  items: Par01RowItem[];
  isLast: boolean;
  batchKeysOnPage: Set<string>;
}

const batchKeyOf = (female: Par01PrintFemale): string =>
  female.currentBatchId !== null ? String(female.currentBatchId) : 'none';

/** Active lots of the printed females, preserving appearance order with L1..LN codes. */
export const buildPar01Batches = (females: Par01PrintFemale[]): Par01BatchGroup[] => {
  const map = new Map<string, Omit<Par01BatchGroup, 'code'>>();

  females.forEach((female) => {
    const key = batchKeyOf(female);
    const existing = map.get(key) ?? {
      key,
      id: female.currentBatchId,
      name: female.currentBatchName || 'Sin lote asignado',
      pending: 0,
      overdue: 0
    };
    existing.pending += 1;
    if (female.status === 'OVERDUE') existing.overdue += 1;
    map.set(key, existing);
  });

  return [...map.values()].map((batch, idx) => ({ ...batch, code: `L${idx + 1}` }));
};

/**
 * Splits a PAR-01 order (females + 4 fixed grey free rows when open/draft) across A4 pages.
 * Multi-lot orders account for `.lot-subheader-row` height so rows never overflow A4.
 */
export function paginatePar01Order(
  females: Par01PrintFemale[],
  batches: Par01BatchGroup[],
  options: { isBlank: boolean; blankPages: number; isLandscape: boolean; includeFreeRows: boolean }
): { pages: Par01PaginatedPage[]; batchPagesMap: Record<string, string[]>; multiLot: boolean } {
  const rowsPerPage = options.isLandscape ? LANDSCAPE_ROWS : PORTRAIT_ROWS;

  if (options.isBlank) {
    const pages: Par01PaginatedPage[] = Array.from({ length: options.blankPages }, (_, pIdx) => ({
      pageNum: pIdx + 1,
      pageTotal: options.blankPages,
      isLast: pIdx === options.blankPages - 1,
      batchKeysOnPage: new Set<string>(),
      items: Array.from({ length: rowsPerPage }, (_, rIdx) => ({
        num: pIdx * rowsPerPage + rIdx + 1,
        female: null,
        batchKey: null,
        isFree: false
      }))
    }));
    return { pages, batchPagesMap: {}, multiLot: false };
  }

  const freeCount = options.includeFreeRows ? FREE_ROWS_FROM_ORDER : 0;
  const allItems: Par01RowItem[] = [
    ...females.map((female, idx) => ({
      num: idx + 1,
      female,
      batchKey: batchKeyOf(female),
      isFree: false
    })),
    ...Array.from({ length: freeCount }, (_, idx) => ({
      num: females.length + idx + 1,
      female: null,
      batchKey: 'FREE',
      isFree: true
    }))
  ];

  if (allItems.length === 0) {
    return {
      pages: [{ pageNum: 1, pageTotal: 1, items: [], isLast: true, batchKeysOnPage: new Set<string>() }],
      batchPagesMap: {},
      multiLot: false
    };
  }

  const multiLot = batches.length > 1;
  let rawPages: { items: Par01RowItem[]; batchKeysOnPage: Set<string> }[] = [];

  if (!multiLot) {
    const singleKey = batches[0]?.key ?? null;
    for (let i = 0; i < allItems.length; i += rowsPerPage) {
      rawPages.push({
        items: allItems.slice(i, i + rowsPerPage),
        batchKeysOnPage: singleKey ? new Set([singleKey]) : new Set()
      });
    }
  } else {
    const slotBudget = options.isLandscape ? 11.5 : 16.0;
    const SUB_COST = 0.9;
    let current: Par01RowItem[] = [];
    let used = 0;
    let lastGroup: string | null = null;

    allItems.forEach((item) => {
      const grp = item.isFree ? 'FREE' : (item.batchKey ?? 'none');
      const cost = 1 + (grp !== lastGroup ? SUB_COST : 0);

      if (current.length > 0 && used + cost > slotBudget) {
        rawPages.push({
          items: current,
          batchKeysOnPage: new Set(current.filter((x) => !x.isFree && x.batchKey).map((x) => x.batchKey as string))
        });
        current = [];
        used = 0;
        lastGroup = null;
      }

      used += 1 + (grp !== lastGroup ? SUB_COST : 0);
      lastGroup = grp;
      current.push(item);
    });

    if (current.length > 0) {
      rawPages.push({
        items: current,
        batchKeysOnPage: new Set(current.filter((x) => !x.isFree && x.batchKey).map((x) => x.batchKey as string))
      });
    }
  }

  const pages: Par01PaginatedPage[] = rawPages.map((p, idx) => ({
    ...p,
    pageNum: idx + 1,
    pageTotal: rawPages.length,
    isLast: idx === rawPages.length - 1
  }));

  const batchPagesMap: Record<string, string[]> = {};
  batches.forEach((b) => {
    batchPagesMap[b.key] = [];
  });
  pages.forEach((p) => {
    p.batchKeysOnPage.forEach((bKey) => {
      batchPagesMap[bKey]?.push(`H${p.pageNum}`);
    });
  });

  return { pages, batchPagesMap, multiLot };
}
