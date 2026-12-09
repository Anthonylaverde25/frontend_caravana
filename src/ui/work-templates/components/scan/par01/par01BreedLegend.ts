import { parseBirthSheetMark } from '@/features/birth-orders/types';
import type { Par01Page, Par01Row } from '../../../hooks/usePar01Pages';
import { findBreed, findCoat, normalizeCatalogName, type Par01BreedOption } from './par01Catalog';

export interface DecodedBreedCoat {
  breedName: string;
  coatName: string;
}

export interface ParsedPar01BreedLegend {
  mode: 'FIXED' | 'CODE' | 'NONE';
  fixed: DecodedBreedCoat | null;
  byCode: Record<string, DecodedBreedCoat>;
  rawTokens: Record<string, string>;
}

/**
 * Matches a printed label like `"Angus Negro"` or `"Brangus · Colorado"` against the company
 * breed/coat catalog. Prefers the longest normalized breed prefix when concatenated without delimiter.
 */
const matchBreedAndCoat = (label: string, catalog: Par01BreedOption[]): DecodedBreedCoat | null => {
  const clean = label.trim();
  if (!clean) return null;

  const split = clean.split(/[·/|]+/).map((s) => s.trim()).filter(Boolean);
  if (split.length >= 2) {
    const breed = findBreed(catalog, split[0]);
    if (breed) {
      const coat = findCoat(breed.colors, split[1]);
      return { breedName: breed.name, coatName: coat?.name ?? '' };
    }
  }

  const exact = findBreed(catalog, clean);
  if (exact) return { breedName: exact.name, coatName: '' };

  const normFull = normalizeCatalogName(clean);
  const sorted = [...catalog].sort((a, b) => normalizeCatalogName(b.name).length - normalizeCatalogName(a.name).length);

  for (const breed of sorted) {
    const normBreed = normalizeCatalogName(breed.name);
    if (normBreed && normFull.startsWith(normBreed)) {
      const remainder = normFull.slice(normBreed.length);
      if (!remainder) return { breedName: breed.name, coatName: '' };
      const coat = breed.colors.find(
        (c) => normalizeCatalogName(c.name) === remainder || (c.code ? normalizeCatalogName(c.code) === remainder : false)
      );
      return { breedName: breed.name, coatName: coat?.name ?? '' };
    }
  }

  return null;
};

/** Parses OCR header `raza_modo` + `raza_leyenda` into concrete catalog Breed + Coat mappings. */
export const parsePar01BreedLegend = (
  rawMode: string,
  rawLegend: string,
  catalog: Par01BreedOption[]
): ParsedPar01BreedLegend => {
  const modeUpper = normalizeCatalogName(rawMode);
  const mode: ParsedPar01BreedLegend['mode'] =
    modeUpper === 'fija' || modeUpper === 'fixed'
      ? 'FIXED'
      : modeUpper === 'codigo' || modeUpper === 'code'
        ? 'CODE'
        : 'NONE';

  if (mode === 'FIXED') {
    const clean = rawLegend.replace(/\(aplica.*\)$/i, '').trim();
    const fixed = matchBreedAndCoat(clean, catalog) ?? (clean ? { breedName: clean, coatName: '' } : null);
    return { mode, fixed, byCode: {}, rawTokens: clean ? { FIJA: clean } : {} };
  }

  if (mode === 'CODE') {
    const byCode: Record<string, DecodedBreedCoat> = {};
    const rawTokens: Record<string, string> = {};
    const parts = rawLegend.split(/[·;|,\n]+/).map((s) => s.trim()).filter(Boolean);

    parts.forEach((part) => {
      const m = part.match(/^([A-D])\s*[=:.\-]\s*(.+)$/i);
      if (!m) return;
      const code = m[1].toUpperCase();
      const label = m[2].trim();
      rawTokens[code] = label;
      const resolved = matchBreedAndCoat(label, catalog);
      if (resolved) byCode[code] = resolved;
    });

    return { mode, fixed: null, byCode, rawTokens };
  }

  return { mode: 'NONE', fixed: null, byCode: {}, rawTokens: {} };
};

/** Applies parsed breed legend (`CODE` or `FIXED`) to a scanned row when applicable. */
export const resolveRowBreedFromLegend = (
  row: Par01Row,
  legend: ParsedPar01BreedLegend
): Pick<Par01Row, 'raza' | 'pelaje'> | null => {
  const mark = parseBirthSheetMark(row.resultado);

  if (legend.mode === 'FIXED' && legend.fixed) {
    if (mark.outcome === 'LIVE' && row.raza.trim() === '') {
      return {
        raza: legend.fixed.breedName,
        pelaje: row.pelaje.trim() || legend.fixed.coatName
      };
    }
    return null;
  }

  if (legend.mode === 'CODE') {
    const code = row.raza.trim().toUpperCase();
    const match = /^[A-D]$/.test(code) ? legend.byCode[code] : undefined;
    if (match) {
      return {
        raza: match.breedName,
        pelaje: row.pelaje.trim() || match.coatName
      };
    }
  }

  return null;
};

/**
 * Compares handwritten Closing Control totals against actual extracted rows. Always non-blocking:
 * surfaces a checksum warning before confirmation so skewed/missed marks stand out immediately.
 */
export const reconcilePar01Closing = (pages: Par01Page[], rows: Par01Row[]): string[] => {
  const discrepancies: string[] = [];

  const rowTally = { v: 0, nm: 0, m: 0, n: 0, fuera: 0 };
  const byPage = new Map<string, number>();

  rows.forEach((row) => {
    const mark = parseBirthSheetMark(row.resultado);
    if (mark.outcome === 'LIVE') rowTally.v += 1;
    if (mark.outcome === 'STILLBORN') rowTally.nm += 1;
    if (mark.outcome === 'PERINATAL_DEATH') rowTally.m += 1;
    if (mark.overdue) rowTally.n += 1;
    if (row.fuera_de_orden.trim() !== '') rowTally.fuera += 1;

    if (!mark.empty) {
      byPage.set(row.pageKey, (byPage.get(row.pageKey) ?? 0) + 1);
    }
  });

  pages.forEach((page, idx) => {
    const declaredPage = page.closingCounts.novedades_pagina;
    if (declaredPage !== null) {
      const actualPage = byPage.get(page.key) ?? 0;
      if (declaredPage !== actualPage) {
        discrepancies.push(`Hoja ${page.hojaNumero ?? idx + 1}: cierre indica ${declaredPage} novedad(es), se leyeron ${actualPage}`);
      }
    }
  });

  // Check last page that carries global closing totals.
  const closingPage = [...pages].reverse().find((p) =>
    [p.closingCounts.total_v, p.closingCounts.total_nm, p.closingCounts.total_m, p.closingCounts.total_n, p.closingCounts.total_fuera_orden]
      .some((v) => v !== null)
  );

  if (closingPage) {
    const c = closingPage.closingCounts;
    if (c.total_v !== null && c.total_v !== rowTally.v) discrepancies.push(`Parieron (V): cierre=${c.total_v}, filas=${rowTally.v}`);
    if (c.total_nm !== null && c.total_nm !== rowTally.nm) discrepancies.push(`Nac. muerto (NM): cierre=${c.total_nm}, filas=${rowTally.nm}`);
    if (c.total_m !== null && c.total_m !== rowTally.m) discrepancies.push(`Murió al pie (M): cierre=${c.total_m}, filas=${rowTally.m}`);
    if (c.total_n !== null && c.total_n !== rowTally.n) discrepancies.push(`Atrasada (N): cierre=${c.total_n}, filas=${rowTally.n}`);
    if (c.total_fuera_orden !== null && c.total_fuera_orden !== rowTally.fuera) {
      discrepancies.push(`Fuera de orden: cierre=${c.total_fuera_orden}, filas=${rowTally.fuera}`);
    }
  }

  return discrepancies;
};
