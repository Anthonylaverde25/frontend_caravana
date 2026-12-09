import { useCallback, useMemo, useRef, useState } from 'react';
import axiosInstance from '@/utils/axios';
import type { Par01BreedOption } from '../components/scan/par01/par01Catalog';
import { parsePar01BreedLegend, resolveRowBreedFromLegend } from '../components/scan/par01/par01BreedLegend';
import type { WeighingIncidentDeclaration } from '@/features/milestone-weighings/types';

export const PAR01_CODE = 'PAR-01';

/** The header of a scanned PAR-01 sheet, as read. The round date is informative. */
export interface Par01Metadata {
  orden_paricion: string;
  lote: string;
  fecha_recorrida: string;
  responsable: string;
  observaciones: string;
  raza_modo: string;
  raza_leyenda: string;
}

export interface Par01ClosingCounts {
  novedades_pagina: number | null;
  total_v: number | null;
  total_nm: number | null;
  total_m: number | null;
  total_n: number | null;
  total_fuera_orden: number | null;
}

/**
 * One row of the sheet as read, then supervised. `dientes` and `father_id` are not on the paper:
 * the review sets them (0 and the gestation's sire suggestion by default).
 */
export interface Par01Row {
  id: string;
  pageKey: string;
  caravana_madre: string;
  resultado: string;
  caravana_cria: string;
  sexo: string;
  peso: string;
  /** 'X' when the calf is weighed later («Se pesa después»): a live calf needs its weight or this. */
  no_pesado: string;
  raza: string;
  /** The coat (pelaje), a name of the catalog: one the breed admits. */
  pelaje: string;
  fecha_nacimiento: string;
  observations: string;
  dientes: string;
  father_id: string;
  /** 'X' when the "Fuera de orden" box is crossed: a calving the order did not list, declared. */
  fuera_de_orden: string;
}

export interface Par01Page {
  key: string;
  fileName: string;
  previewUrl: string | null;
  hojaNumero: number | null;
  hojaTotal: number | null;
  metadata: Par01Metadata;
  closingCounts: Par01ClosingCounts;
  rows: Par01Row[];
}

interface ExtractedCell {
  value?: unknown;
  confidence?: number;
}

export interface Par01IdentifyResponse {
  identified_template?: { code?: string; title?: string } | null;
  context?: Record<string, unknown>;
  data?: { mapped_rows?: Record<string, ExtractedCell | undefined>[] }[];
}

const MANUAL_PAGE_KEY = 'manual';
const CROSSED = ['X', '✓', '✔', 'SI', 'SÍ', 'TRUE', '1'];

const text = (raw: unknown): string => String(raw ?? '').trim();

const cellValue = (raw: unknown): unknown =>
  raw && typeof raw === 'object' && 'value' in (raw as object) ? (raw as ExtractedCell).value : raw;

const cellText = (raw: unknown): string => text(cellValue(raw));

const isCrossed = (raw: unknown): boolean => CROSSED.includes(cellText(raw).toUpperCase());

const toNumberOrNull = (raw: unknown): number | null => {
  const s = cellText(raw);
  const value = Number(s);
  return s !== '' && Number.isFinite(value) ? value : null;
};

/** DD/MM/YYYY as written, or ISO; anything unreadable stays empty — a date is never invented. */
export const normalizeSheetDate = (raw: unknown): string => {
  const clean = text(raw).replace(/\s*([/\-.])\s*/g, '$1');
  const ymd = clean.match(/^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})$/);

  if (ymd) return `${ymd[1]}-${ymd[2].padStart(2, '0')}-${ymd[3].padStart(2, '0')}`;

  const dmy = clean.match(/^(\d{1,2})[-/.](\d{1,2})[-/.](\d{2,4})$/);

  if (dmy) return `${dmy[3].length === 2 ? `20${dmy[3]}` : dmy[3]}-${dmy[2].padStart(2, '0')}-${dmy[1].padStart(2, '0')}`;

  return '';
};

const cleanWeight = (raw: unknown): string => text(raw).replace(/kg/i, '').replace(',', '.').trim();

const readOutcome = (r: Record<string, ExtractedCell | undefined>): string => {
  const hasAtomic = 'res_v' in r || 'res_nm' in r || 'res_m' in r || 'res_n' in r;
  if (!hasAtomic) return text(r.resultado?.value).toUpperCase();

  const marks: string[] = [];
  if (isCrossed(r.res_n)) marks.push('N');
  if (isCrossed(r.res_v)) marks.push('V');
  if (isCrossed(r.res_nm)) marks.push('NM');
  if (isCrossed(r.res_m)) marks.push('M');
  return marks.join(', ');
};

const readSex = (r: Record<string, ExtractedCell | undefined>): string => {
  const hasAtomic = 'sexo_m' in r || 'sexo_h' in r;
  if (!hasAtomic) return text(r.sexo?.value).toUpperCase();

  const m = isCrossed(r.sexo_m);
  const h = isCrossed(r.sexo_h);
  return m && h ? 'MH' : m ? 'M' : h ? 'H' : '';
};

const EMPTY_METADATA: Par01Metadata = {
  orden_paricion: '',
  lote: '',
  fecha_recorrida: '',
  responsable: '',
  observaciones: '',
  raza_modo: '',
  raza_leyenda: ''
};

let pageSequence = 0;

export const emptyPar01Row = (pageKey: string, id: string): Par01Row => ({
  id,
  pageKey,
  caravana_madre: '',
  resultado: '',
  caravana_cria: '',
  sexo: '',
  peso: '',
  no_pesado: '',
  raza: '',
  pelaje: '',
  fecha_nacimiento: '',
  observations: '',
  dientes: '0',
  father_id: '',
  fuera_de_orden: ''
});

/** Turns a POST /work-templates/identify response of a PAR-01 page into a page of the sheet. */
export const par01PageFromIdentifyResponse = (response: Par01IdentifyResponse, fileName: string, previewUrl: string | null): Par01Page => {
  const context = response?.context ?? {};
  const mappedRows = response?.data?.[0]?.mapped_rows ?? [];
  pageSequence += 1;
  const key = `par-page-${Date.now()}-${pageSequence}`;

  return {
    key,
    fileName,
    previewUrl,
    hojaNumero: toNumberOrNull(context.hoja_numero),
    hojaTotal: toNumberOrNull(context.hoja_total),
    metadata: {
      orden_paricion: cellText(context.orden_paricion).toUpperCase(),
      lote: cellText(context.lote),
      fecha_recorrida: normalizeSheetDate(cellText(context.fecha_recorrida)),
      responsable: cellText(context.responsable),
      observaciones: cellText(context.observaciones),
      raza_modo: cellText(context.raza_modo).toUpperCase(),
      raza_leyenda: cellText(context.raza_leyenda)
    },
    closingCounts: {
      novedades_pagina: toNumberOrNull(context.novedades_pagina),
      total_v: toNumberOrNull(context.total_v),
      total_nm: toNumberOrNull(context.total_nm),
      total_m: toNumberOrNull(context.total_m),
      total_n: toNumberOrNull(context.total_n),
      total_fuera_orden: toNumberOrNull(context.total_fuera_orden)
    },
    rows: mappedRows
      .map((r, idx) => ({
        ...emptyPar01Row(key, `${key}-${idx}`),
        caravana_madre: text(r.caravana_madre?.value),
        resultado: readOutcome(r),
        caravana_cria: text(r.caravana_cria?.value),
        sexo: readSex(r),
        peso: cleanWeight(r.peso?.value),
        raza: text(r.raza?.value),
        pelaje: text(r.pelaje?.value),
        fecha_nacimiento: normalizeSheetDate(r.fecha_nacimiento?.value),
        observations: text(r.observations?.value),
        fuera_de_orden: isCrossed(r.fuera_de_orden) ? 'X' : ''
      }))
      .filter((r) => r.caravana_madre !== '' || r.resultado !== '' || r.caravana_cria !== '')
  };
};

/**
 * State of a PAR-01 load: one round spread across several scanned pages that are confirmed together,
 * so the all-or-nothing rule covers every page. A page naming another order is refused.
 */
export function usePar01Pages() {
  const [pages, setPagesState] = useState<Par01Page[]>([]);
  const pagesRef = useRef<Par01Page[]>([]);
  const [manualRows, setManualRows] = useState<Par01Row[]>([]);
  const [metadata, setMetadata] = useState<Par01Metadata>(EMPTY_METADATA);
  const metadataRef = useRef<Par01Metadata>(EMPTY_METADATA);
  const [isIdentifying, setIsIdentifying] = useState(false);
  const [pageError, setPageError] = useState<string | null>(null);
  /** A problem with the weighing, declared on review for the calves weighed later. */
  const [weighingIncident, setWeighingIncident] = useState<WeighingIncidentDeclaration | null>(null);

  const setMeta = useCallback((updater: Par01Metadata | ((prev: Par01Metadata) => Par01Metadata)) => {
    setMetadata((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      metadataRef.current = next;
      return next;
    });
  }, []);

  const setPages = useCallback((update: (prev: Par01Page[]) => Par01Page[]) => {
    pagesRef.current = update(pagesRef.current);
    setPagesState(pagesRef.current);
  }, []);

  const appendPage = useCallback(
    (page: Par01Page) => {
      if (pagesRef.current.length === 0) {
        setMeta(page.metadata);
      } else {
        setMeta((prev) => ({
          ...prev,
          fecha_recorrida: prev.fecha_recorrida || page.metadata.fecha_recorrida,
          responsable: prev.responsable || page.metadata.responsable,
          observaciones: prev.observaciones || page.metadata.observaciones,
          raza_modo: prev.raza_modo || page.metadata.raza_modo,
          raza_leyenda: prev.raza_leyenda || page.metadata.raza_leyenda
        }));
      }

      setPages((prev) => [...prev, page]);
    },
    [setPages, setMeta]
  );

  const addPageFromFile = useCallback(
    async (file: File): Promise<boolean> => {
      setIsIdentifying(true);
      setPageError(null);
      const formData = new FormData();
      formData.append('document', file);

      try {
        const response = await axiosInstance.post<Par01IdentifyResponse>('/work-templates/identify', formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
          timeout: 210000
        });
        const code = response.data?.identified_template?.code;

        if (code !== PAR01_CODE) {
          setPageError(`La hoja "${file.name}" no es una planilla PAR-01${code ? ` (se detectó ${code})` : ''}.`);
          return false;
        }

        const page = par01PageFromIdentifyResponse(response.data, file.name, URL.createObjectURL(file));
        const first = pagesRef.current[0];

        if (first && page.metadata.orden_paricion.toUpperCase() !== first.metadata.orden_paricion.toUpperCase()) {
          setPageError(
            `La hoja "${file.name}" dice orden ${page.metadata.orden_paricion || '(sin código)'} y la hoja 1 ${first.metadata.orden_paricion || '(sin código)'}: cargala por separado.`
          );
          return false;
        }

        appendPage(page);

        return true;
      } catch (err) {
        const error = err as { response?: { data?: { message?: string } }; message?: string };
        setPageError(error.response?.data?.message || error.message || 'No se pudo analizar la hoja.');

        return false;
      } finally {
        setIsIdentifying(false);
      }
    },
    [appendPage]
  );

  const removePage = useCallback((key: string) => setPages((prev) => prev.filter((p) => p.key !== key)), [setPages]);

  const rows = useMemo<Par01Row[]>(() => {
    const ordered = pages
      .map((page, loadIndex) => ({ page, loadIndex }))
      .sort((a, b) => (a.page.hojaNumero ?? 1000 + a.loadIndex) - (b.page.hojaNumero ?? 1000 + b.loadIndex));

    return [...ordered.flatMap(({ page }) => page.rows), ...manualRows];
  }, [pages, manualRows]);

  const missingPages = useMemo<number[]>(() => {
    const total = Math.max(0, ...pages.map((p) => p.hojaTotal ?? 0));
    const present = new Set(pages.map((p) => p.hojaNumero).filter((n): n is number => n !== null));

    return Array.from({ length: total }, (_, i) => i + 1).filter((n) => !present.has(n));
  }, [pages]);

  const patchRows = useCallback(
    (patch: (list: Par01Row[]) => Par01Row[]) => {
      setManualRows(patch);
      setPages((prev) => prev.map((page) => ({ ...page, rows: patch(page.rows) })));
    },
    [setPages]
  );

  const updateRow = useCallback(
    (id: string, field: keyof Par01Row, value: string) => patchRows((list) => list.map((r) => (r.id === id ? { ...r, [field]: value } : r))),
    [patchRows]
  );

  const deleteRow = useCallback((id: string) => patchRows((list) => list.filter((r) => r.id !== id)), [patchRows]);

  const addRow = useCallback(() => setManualRows((prev) => [...prev, emptyPar01Row(MANUAL_PAGE_KEY, `manual-${Date.now()}`)]), []);

  const fillMissingDates = useCallback(
    (date: string) => patchRows((list) => list.map((r) => (r.resultado.trim() !== '' && !r.fecha_nacimiento ? { ...r, fecha_nacimiento: date } : r))),
    [patchRows]
  );

  /** Decodes A-D breed codes or applies fixed breed from the printed header legend against catalog. */
  const applyBreedLegend = useCallback(
    (catalog: Par01BreedOption[], modeOverride?: string, legendOverride?: string) => {
      const parsed = parsePar01BreedLegend(
        modeOverride ?? metadataRef.current.raza_modo,
        legendOverride ?? metadataRef.current.raza_leyenda,
        catalog
      );
      if (parsed.mode === 'NONE') return;

      patchRows((list) =>
        list.map((row) => {
          const decoded = resolveRowBreedFromLegend(row, parsed);
          return decoded ? { ...row, ...decoded } : row;
        })
      );
    },
    [patchRows]
  );

  const setMetadataField = useCallback(
    <K extends keyof Par01Metadata>(field: K, value: Par01Metadata[K]) => {
      setMeta((prev) => ({ ...prev, [field]: value }));
    },
    [setMeta]
  );

  const reset = useCallback(() => {
    setPages(() => []);
    setManualRows([]);
    setMeta(EMPTY_METADATA);
    setPageError(null);
    setWeighingIncident(null);
  }, [setPages, setMeta]);

  const startWith = useCallback(
    (page: Par01Page) => {
      reset();
      appendPage(page);
    },
    [reset, appendPage]
  );

  return {
    pages,
    rows,
    addPage: appendPage,
    metadata,
    isIdentifying,
    pageError,
    missingPages,
    addPageFromFile,
    removePage,
    updateRow,
    deleteRow,
    addRow,
    fillMissingDates,
    applyBreedLegend,
    setMetadataField,
    weighingIncident,
    setWeighingIncident,
    setPageError,
    reset,
    startWith
  };
}

export type Par01PagesState = ReturnType<typeof usePar01Pages>;
