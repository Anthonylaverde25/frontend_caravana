import { SimulationPreset } from './types';

/**
 * Generates an SVG Data URI representing an authentic, high-resolution scanned A4 worksheet
 * corresponding to the specified Work Template preset.
 */
export function generateSimulationSvg(preset: SimulationPreset, pageNumber: number = 1, totalPages: number = 1): string {
  const { templateCode, templateTitle, context, rows } = preset;

  // Header metadata formatting
  const establishment = context.establecimiento || context.farm_name || 'ESTANCIA LA PRIMAVERA';
  const renspa = context.renspa || context.provider_renspa || '02.001.0.00001/01';
  const date = context.fecha || context.evaluation_date || context.entry_date || context.fecha_destete || context.fecha_recorrida || context.fecha_movimiento || context.planned_start_date || new Date().toISOString().slice(0, 10);

  // Determine columns and cell format based on templateCode
  let columns: Array<{ label: string; width: number; align?: 'left' | 'center' | 'right' }> = [];
  let formatRowCells: (row: any, index: number) => string[] = () => [];
  let secondaryContextText = '';

  switch (templateCode) {
    case 'TOR-01':
      secondaryContextText = `VET: ${context.veterinarian_name || 'Dr. Esteban Rossi'} | MP: ${context.veterinarian_license || '4892-BA'} | RONDA: ${context.sample_round || 1} | EVALUACIÓN: Manga Central`;
      columns = [
        { label: '#', width: 30, align: 'center' },
        { label: 'TORO / TAG', width: 110, align: 'left' },
        { label: 'CE (CM)', width: 75, align: 'center' },
        { label: 'CC', width: 55, align: 'center' },
        { label: 'LÍBIDO', width: 65, align: 'center' },
        { label: 'APLOMOS', width: 90, align: 'left' },
        { label: 'RASPAJE', width: 80, align: 'center' },
        { label: 'SEROLOG.', width: 80, align: 'center' },
        { label: 'DICT.', width: 50, align: 'center' },
        { label: 'OBSERVACIONES', width: 100, align: 'left' },
      ];
      formatRowCells = (r, idx) => [
        String(idx + 1),
        r.caravana || '',
        r.ce_cm ? `${r.ce_cm} cm` : '-',
        r.bcs ? String(r.bcs) : '-',
        r.libido || 'MEDIA',
        r.aplomos || 'Correctos',
        r.scrape_collected ? `[X] ${r.scrape_tube || 'R-01'}` : '[ ] -',
        r.serology_collected ? `[X] ${r.serology_tube || 'S-01'}` : '[ ] -',
        r.physical_verdict || 'A',
        r.observations || '',
      ];
      break;

    case 'LSER-01': {
      // Same grid as the printed sheet (Potreros 2.8): the planned order, the paddock and the bull
      // box in the header, then one female per row with the ID (or name) of her batch.
      const bulls = Array.isArray(context.toros) ? context.toros.join(' · ') : String(context.toros || '—');
      secondaryContextText = `ORDEN: [ ${context.orden || '—'}${context.service_order_id ? ` • ID ${context.service_order_id}` : ''} ] | POTRERO: [ ${context.potrero || 'el de la orden'} ] | TOROS: [ ${bulls || '—'} ] | SALIDA: ${context.start_date || date}`;
      columns = [
        { label: '#', width: 45, align: 'center' },
        { label: 'CARAVANA DEL VIENTRE', width: 235, align: 'left' },
        { label: 'LOTE (ID)', width: 160, align: 'center' },
        { label: 'OBSERVACIONES', width: 300, align: 'left' },
      ];
      formatRowCells = (r, idx) => [String(idx + 1), r.caravana || '', String(r.lote_id ?? ''), r.observations || ''];
      break;
    }

    case 'DEST-01': {
      // Per animal: the header box names no batch, each row carries its own with its M letter.
      const perRow = (rows as any[]).some((r) => String(r.lote_destino || '').trim() !== '') || /por animal/i.test(String(context.lote_destete || ''));
      const lote = perRow ? '— POR ANIMAL —' : context.lote_destete || 'Destete Marzo 2026';
      const manejo = perRow
        ? 'MANEJO: COL. M'
        : context.sistema_manejo === 'CORRAL'
          ? '[X] CORRAL [ ] PASTURA'
          : context.sistema_manejo === 'PASTURA'
            ? '[ ] CORRAL [X] PASTURA'
            : '[ ] CORRAL [ ] PASTURA';
      const orden = context.orden_destete ? `ORDEN: ${context.orden_destete} | ` : 'ORDEN: ______ | ';
      secondaryContextText = `${orden}LOTE DESTETE: [ ${lote} ] | ${manejo} | TIPO: ${context.tipo_destete || '—'} | ORIGEN: ${context.lote_origen || '—'}`;

      const withCategory = (rows as any[]).some((r) => r.cs_nueva !== undefined);
      columns = [
        { label: '#', width: 35, align: 'center' },
        { label: 'CARAVANA CRÍA', width: perRow ? 115 : 145, align: 'left' },
        { label: 'CARAVANA MADRE', width: perRow ? 115 : 145, align: 'left' },
        ...(withCategory ? [{ label: 'C/S NUEVA', width: 120, align: 'left' as const }] : []),
        { label: 'PESO (KG)', width: 85, align: 'right' },
        ...(perRow
          ? [
              { label: 'LOTE DESTINO', width: 150, align: 'left' as const },
              { label: 'M', width: 35, align: 'center' as const },
            ]
          : []),
        { label: 'OBSERVACIONES', width: perRow ? 90 : withCategory ? 130 : 250, align: 'left' },
      ];
      formatRowCells = (r, idx) => [
        String(idx + 1),
        r.caravana || '',
        r.caravana_madre || '-',
        ...(withCategory ? [r.cs_nueva || ''] : []),
        r.peso ? `${r.peso}` : '',
        ...(perRow ? [r.lote_destino || '', r.manejo || ''] : []),
        r.observations || '',
      ];
      break;
    }

    case 'CACT-01': {
      // The destination column is printed only when the sheet works per animal; when a
      // single destination applies it lives in the header, where the schema puts it.
      const perRow = (rows as any[]).some((r) => String(r.lote_destino || '').trim() !== '');
      const destino = perRow ? '— POR ANIMAL —' : context.lote_destino || 'Recría Otoño 2026';
      // With one destination per animal the management system lives in the M column, the same
      // way the batch name does: the header box has nothing single to say.
      const manejo = perRow
        ? '— POR ANIMAL (COL. M) —'
        : context.sistema_manejo === 'CORRAL'
        ? '[X] CORRAL  [ ] PASTURA'
        : context.sistema_manejo === 'PASTURA'
          ? '[ ] CORRAL  [X] PASTURA'
          : '[ ] CORRAL  [ ] PASTURA';

      secondaryContextText = `ORIGEN: [ ${context.lote_origen || 'Rodeo Cría 1'} ] → DESTINO: [ ${destino} ] | ${context.actividad_origen || 'Cría'} → ${context.actividad_destino || 'Recría'} | ${manejo} | CABEZAS: ${context.total_cabezas ?? '__'} | KG: ${context.peso_total ?? '__'}`;

      // The C/S nueva column only exists on sheets whose order says the category changes.
      const withCategory = (rows as any[]).some((r) => r.cs_nueva !== undefined);

      columns = perRow
        ? [
            { label: '#', width: 40, align: 'center' },
            { label: 'CARAVANA', width: 135, align: 'left' },
            { label: 'PESO ACTUAL (KG)', width: 120, align: 'right' },
            { label: 'SEXO', width: 55, align: 'center' },
            { label: 'CATEGORÍA', width: 105, align: 'left' },
            { label: 'DENT.', width: 65, align: 'center' },
            { label: 'LOTE DESTINO', width: 140, align: 'left' },
            { label: 'M', width: 40, align: 'center' },
            ...(withCategory ? [{ label: 'C/S NUEVA', width: 100, align: 'left' as const }] : []),
            { label: 'OBSERV.', width: withCategory ? 60 : 100, align: 'left' },
          ]
        : [
            { label: '#', width: 45, align: 'center' },
            { label: 'CARAVANA', width: 165, align: 'left' },
            { label: 'PESO ACTUAL (KG)', width: 150, align: 'right' },
            { label: 'SEXO', width: 70, align: 'center' },
            { label: 'CATEGORÍA', width: 130, align: 'left' },
            { label: 'DENTICIÓN', width: 100, align: 'center' },
            ...(withCategory ? [{ label: 'C/S NUEVA', width: 120, align: 'left' as const }] : []),
            { label: 'OBSERVACIONES', width: withCategory ? 80 : 140, align: 'left' },
          ];

      formatRowCells = (r, idx) =>
        perRow
          ? [
              String(idx + 1),
              r.caravana || '',
              r.peso_actual ? `${r.peso_actual} kg` : '-',
              r.sexo || 'M',
              r.categoria || '-',
              r.dientes || '-',
              r.lote_destino || '-',
              r.manejo || '',
              ...(withCategory ? [r.cs_nueva || ''] : []),
              r.observations || '',
            ]
          : [
              String(idx + 1),
              r.caravana || '',
              r.peso_actual ? `${r.peso_actual} kg` : '-',
              r.sexo || 'M',
              r.categoria || '-',
              r.dientes || '-',
              ...(withCategory ? [r.cs_nueva || ''] : []),
              r.observations || '',
            ];
      break;
    }

    case 'REP-01':
      secondaryContextText = `RODEO DE VIENTRES | MÉTODO: Tacto Rectal & Ultrasonografía | LOTE: ${context.lote || 'Vientres Cabeza'}`;
      if (context.service_order_code) {
        secondaryContextText = `ORDEN: ${context.service_order_code} | ${secondaryContextText}`;
      }
      columns = [
        { label: '#', width: 45, align: 'center' },
        { label: 'CARAVANA VIENTRE', width: 140, align: 'left' },
        { label: 'CATEGORÍA', width: 100, align: 'left' },
        { label: 'P / V', width: 110, align: 'center' },
        { label: 'ESTADIO (OPC.)', width: 110, align: 'center' },
        { label: 'MESES (OPC.)', width: 90, align: 'center' },
        { label: 'OBSERVACIONES', width: 145, align: 'left' },
      ];
      formatRowCells = (r, idx) => {
        // What the hand wrote: a crossed box, an empty pair of boxes (not checked) or a scrawl.
        const mark = String(r.diagnosis ?? '').trim().toUpperCase();
        const box =
          mark === 'P' || mark === 'PREGNANT' ? '[X]P [ ]V'
          : mark === 'V' || mark === 'EMPTY' ? '[ ]P [X]V'
          : mark === '' ? '[ ]P [ ]V'
          : mark;
        return [
          String(idx + 1),
          r.caravana || '',
          r.category || 'Vaca',
          box,
          r.gestational_stage || '',
          r.gestation_months || '',
          r.observations || '',
        ];
      };
      break;

    case 'PAR-01': {
      // Canonical B&N format: integrated LOTE A RECORRER, 4 outcome boxes (including Atrasada N), M | H sex boxes.
      const box = (on: boolean) => (on ? '[X]' : '[ ]');
      const isCross = (v: unknown) => ['X', '✓', '✔', 'SI', 'TRUE', '1'].includes(String(v ?? '').trim().toUpperCase());
      const hasAtomicOutcome = (r: any) => 'res_v' in r || 'res_nm' in r || 'res_m' in r || 'res_n' in r;
      const outcome = (r: any, mark: string) => {
        if (hasAtomicOutcome(r)) {
          const map: Record<string, unknown> = { V: r.res_v, NM: r.res_nm, M: r.res_m, N: r.res_n };
          return box(isCross(map[mark]));
        }
        return box(String(r.resultado || '').toUpperCase().split(/[,\s]+/).includes(mark));
      };
      const sexMark = (r: any, target: 'M' | 'H') => {
        if ('sexo_m' in r || 'sexo_h' in r) return box(isCross(target === 'M' ? r.sexo_m : r.sexo_h));
        return box(String(r.sexo || '').toUpperCase().includes(target));
      };
      const orden = context.orden_paricion ? `ORDEN: ${context.orden_paricion}` : 'ORDEN: ______';
      const breedTxt = context.raza_leyenda ? ` | RAZA (${context.raza_modo || 'CODIGO'}): ${context.raza_leyenda}` : '';
      secondaryContextText = `${orden} | LOTE A RECORRER: ${context.lote || '—'} | RECORRIDA: ${context.fecha_recorrida || '__/__/____'}${breedTxt}`;
      columns = [
        { label: '#', width: 28, align: 'center' },
        { label: 'MADRE', width: 92, align: 'left' },
        { label: 'PARIÓ', width: 42, align: 'center' },
        { label: 'NAC. M.', width: 48, align: 'center' },
        { label: 'MURIÓ', width: 42, align: 'center' },
        { label: 'ATRAS. (N)', width: 54, align: 'center' },
        { label: 'CRÍA', width: 88, align: 'left' },
        { label: 'M', width: 26, align: 'center' },
        { label: 'H', width: 26, align: 'center' },
        { label: 'PESO', width: 42, align: 'right' },
        { label: 'RAZA', width: 62, align: 'left' },
        { label: 'PELAJE', width: 60, align: 'left' },
        { label: 'FECHA', width: 72, align: 'center' },
        { label: 'FUERA ORD.', width: 62, align: 'center' },
      ];
      formatRowCells = (r, idx) => [
        String(idx + 1),
        r.caravana_madre || '',
        outcome(r, 'V'),
        outcome(r, 'NM'),
        outcome(r, 'M'),
        outcome(r, 'N'),
        r.caravana_cria || '',
        sexMark(r, 'M'),
        sexMark(r, 'H'),
        r.peso || '',
        r.raza || '',
        r.pelaje || '',
        r.fecha_nacimiento || '',
        box(String(r.fuera_de_orden || '') !== ''),
      ];
      break;
    }

    case 'MON-01':
      secondaryContextText = `SERVICIO DE MONTA A CAMPO | POTRERO 4 | INICIO: ${context.planned_start_date || date}`;
      columns = [
        { label: '#', width: 40, align: 'center' },
        { label: 'VIENTRE / TAG', width: 140, align: 'left' },
        { label: 'CATEGORÍA', width: 110, align: 'left' },
        { label: 'CC (1-5)', width: 70, align: 'center' },
        { label: 'TORO DETECTADO', width: 140, align: 'left' },
        { label: 'FECHA MONTA', width: 100, align: 'center' },
        { label: 'OBSERVACIONES', width: 140, align: 'left' },
      ];
      formatRowCells = (r, idx) => [
        String(idx + 1),
        r.caravana || '',
        r.category || 'Vaquillona',
        r.body_condition ? String(r.body_condition) : '3.0',
        r.sire_caravan || 'TORO-01',
        r.service_date || date,
        r.observations || '',
      ];
      break;

    case 'OP-01':
      secondaryContextText = `CONTROL MENSUAL DE PESAJES | BÁSCULA MANGA | TROPA RECRÍA`;
      columns = [
        { label: '#', width: 45, align: 'center' },
        { label: 'CARAVANA / ID', width: 160, align: 'left' },
        { label: 'CATEGORÍA', width: 140, align: 'left' },
        { label: 'PESO ACTUAL (KG)', width: 140, align: 'right' },
        { label: 'COND. CORP.', width: 95, align: 'center' },
        { label: 'OBSERVACIONES', width: 160, align: 'left' },
      ];
      formatRowCells = (r, idx) => [
        String(idx + 1),
        r.caravana || '',
        r.category || 'Novillito',
        r.weight ? `${r.weight} kg` : '-',
        r.body_condition || '3.5',
        r.observations || '',
      ];
      break;

    case 'OP-02':
      secondaryContextText = `TRANSFERENCIA A INVERNADA | MOVIMIENTO OPERATIVO`;
      columns = [
        { label: '#', width: 45, align: 'center' },
        { label: 'CARAVANA / ID', width: 140, align: 'left' },
        { label: 'CATEGORÍA', width: 120, align: 'left' },
        { label: 'LOTE ORIGEN', width: 130, align: 'left' },
        { label: 'LOTE DESTINO', width: 140, align: 'left' },
        { label: 'OBSERVACIONES', width: 165, align: 'left' },
      ];
      formatRowCells = (r, idx) => [
        String(idx + 1),
        r.caravana || '',
        r.category || 'Novillo',
        r.source_batch || 'Recría 1',
        r.target_batch || 'Feedlot 2',
        r.observations || '',
      ];
      break;

    case 'ING-02': {
      // The categories table rides in the context line; the rows are RAZAS POR CATEGORÍA.
      const lines = [1, 2, 3, 4]
        .filter((n) => context[`categoria_${n}`])
        .map((n) => `${n}·${context[`categoria_${n}`]} ${context[`cabezas_${n}`] || '?'}${context[`sexo_${n}`] ? ` (${context[`sexo_${n}`]})` : ''}`)
        .join(' · ');
      secondaryContextText = `PROVEEDOR: ${context.proveedor || '—'} | CAMPO: ${context.establecimiento || '—'} | TROPA: ${lines || '—'} | PESO: ${context.peso_aprox || '—'} kg`;
      columns = [
        { label: 'LETRA', width: 70, align: 'center' },
        { label: 'CAT. N°', width: 110, align: 'center' },
        { label: 'RAZA', width: 260, align: 'left' },
        { label: 'PELAJE', width: 200, align: 'left' },
        { label: 'CAB.', width: 90, align: 'center' },
      ];
      formatRowCells = (r, idx) => [String.fromCharCode(65 + idx), r.cat_nro || '', r.raza || '', r.pelaje || '', r.cabezas || ''];
      break;
    }

    case 'ING-03':
      secondaryContextText = `ORDEN: ${context.orden_ingreso || '—'} | HOJA: ${context.hoja_recepcion || '—'} | DTE: ${context.dte || '—'} | RECEPCIÓN: ${context.fecha_recepcion || '—'}${context.peso_promedio ? ` | PESO PROMEDIO: ${context.peso_promedio} kg` : ''}${context.cabezas_recibidas ? ` | TOTAL: ${context.cabezas_recibidas}` : ''}`;
      // One ~8 mm line per head: the chute writes the caravan (10 digits), marks an X on SEXO M or H
      // and on the boxes of what it came off the truck with, and writes the lot code (L1, L2) when
      // the sheet prints one.
      columns = [
        { label: '#', width: 35, align: 'center' },
        { label: 'CARAVANA', width: 130, align: 'left' },
        { label: 'CAT.', width: 70, align: 'left' },
        { label: 'M', width: 28, align: 'center' },
        { label: 'H', width: 28, align: 'center' },
        { label: 'RAZA', width: 70, align: 'left' },
        { label: 'PELAJE', width: 65, align: 'left' },
        { label: 'LOTE', width: 40, align: 'center' },
        { label: 'EST. CORP.', width: 45, align: 'center' },
        { label: 'PESO', width: 60, align: 'right' },
        { label: 'OJO', width: 45, align: 'center' },
        { label: 'OREJA', width: 55, align: 'center' },
        { label: 'APLOMO', width: 60, align: 'center' },
      ];
      formatRowCells = (r, idx) => [
        String(idx + 1),
        r.caravana || '',
        r.cat || '',
        r.sexo_m || '',
        r.sexo_h || '',
        r.raza || '',
        r.pelaje || '',
        r.lote || '',
        r.ec || '',
        r.peso || '',
        r.lesion_ojo || '',
        r.lesion_oreja || '',
        r.lesion_aplomo || '',
      ];
      break;

    case 'ING-01':
    default:
      secondaryContextText = `PROVEEDOR: ${context.provider_name || 'Estancia Las Lilas'} | CUIT: ${context.provider_cuit || '30-71234567-9'} | GUIA: ${context.guia_dte || 'DTE-884920'}`;
      columns = [
        { label: '#', width: 35, align: 'center' },
        { label: 'CARAVANA / TAG', width: 155, align: 'left' },
        { label: 'CATEGORÍA', width: 130, align: 'left' },
        { label: 'SEXO', width: 55, align: 'center' },
        { label: 'RAZA / PELAJE', width: 115, align: 'left' },
        { label: 'DTE', width: 55, align: 'center' },
        { label: 'PESO (KG)', width: 85, align: 'right' },
        { label: 'OBSERVACIONES', width: 110, align: 'left' },
      ];
      formatRowCells = (r, idx) => [
        String(idx + 1),
        r.caravana || '',
        r.category || 'Vaca de Cría',
        r.sex || 'H',
        r.breed || 'Angus',
        r.teeth !== undefined && r.teeth !== null ? String(r.teeth) : '4',
        r.entry_weight ? `${r.entry_weight} kg` : '-',
        r.observations || '',
      ];
      break;
  }

  // Calculate table positions
  const tableX = 40;
  const tableY = 230;
  const rowHeight = 36;
  const maxRowsOnPage = 14;
  const displayRows = rows.slice(0, maxRowsOnPage);

  // SVG Markup Generation
  const svgContent = `
<svg xmlns="http://www.w3.org/2000/svg" width="800" height="1130" viewBox="0 0 800 1130" style="background:#FAF8F5;font-family:'Segoe UI',Roboto,Helvetica,Arial,sans-serif;">
  <defs>
    <filter id="paper-shadow" x="-5%" y="-5%" width="110%" height="110%">
      <feDropShadow dx="0" dy="4" stdDeviation="6" flood-color="#000" flood-opacity="0.08"/>
    </filter>
  </defs>

  <!-- Sheet Background -->
  <rect width="800" height="1130" fill="#FAF8F5"/>
  <rect x="25" y="25" width="750" height="1080" fill="none" stroke="#0E3D26" stroke-width="2.5" rx="4"/>
  <rect x="30" y="30" width="740" height="1070" fill="none" stroke="#0E3D26" stroke-width="0.8" rx="2" stroke-dasharray="6,3"/>

  <!-- Header Section -->
  <rect x="40" y="45" width="720" height="85" fill="#FFFFFF" stroke="#0E3D26" stroke-width="1.8" rx="3"/>
  <text x="60" y="78" font-size="20" font-weight="900" fill="#0E3D26" letter-spacing="0.5">${templateTitle.toUpperCase()} (${templateCode})</text>
  <text x="60" y="105" font-size="12" font-weight="700" fill="#555555">ESTABLECIMIENTO: ${establishment} | RENSPA: ${renspa} | FECHA: ${date}</text>
  
  <!-- Template Badge (Right Header) -->
  <rect x="625" y="55" width="120" height="65" fill="#0E3D26" rx="3"/>
  <text x="685" y="85" font-size="18" font-weight="900" fill="#FFFFFF" text-anchor="middle">${templateCode}</text>
  <text x="685" y="105" font-size="10" font-weight="700" fill="#A7F3D0" text-anchor="middle">HOJA ${pageNumber} DE ${totalPages}</text>

  <!-- Secondary Metadata Box -->
  <rect x="40" y="145" width="720" height="65" fill="#F4F2EB" stroke="#CBD5E1" stroke-width="1.2" rx="3"/>
  <text x="60" y="172" font-size="12" font-weight="800" fill="#0E3D26">DATOS DEL LOTE Y PARÁMETROS OPERATIVOS:</text>
  <text x="60" y="194" font-size="11.5" font-weight="600" fill="#334155">${secondaryContextText}</text>

  <!-- Table Header -->
  <rect x="${tableX}" y="${tableY}" width="720" height="34" fill="#0E3D26" rx="2"/>
  ${(() => {
    let curX = tableX;
    return columns.map((col) => {
      const textX = col.align === 'center' ? curX + col.width / 2 : col.align === 'right' ? curX + col.width - 8 : curX + 8;
      const anchor = col.align === 'center' ? 'middle' : col.align === 'right' ? 'end' : 'start';
      const result = `<text x="${textX}" y="${tableY + 22}" font-size="10.5" font-weight="800" fill="#FFFFFF" text-anchor="${anchor}">${col.label}</text>`;
      curX += col.width;
      return result;
    }).join('\n');
  })()}

  <!-- Table Rows -->
  ${displayRows.map((row, rIdx) => {
    const rowY = tableY + 34 + rIdx * rowHeight;
    const isZebra = rIdx % 2 === 1;
    const rowBg = isZebra ? '#F8F6F0' : '#FFFFFF';
    const cells = formatRowCells(row, rIdx);

    let cellX = tableX;
    const cellsSvg = columns.map((col, cIdx) => {
      const val = cells[cIdx] || '';
      const textX = col.align === 'center' ? cellX + col.width / 2 : col.align === 'right' ? cellX + col.width - 8 : cellX + 8;
      const anchor = col.align === 'center' ? 'middle' : col.align === 'right' ? 'end' : 'start';
      const cellMarkup = `
        <text x="${textX}" y="${rowY + 23}" font-size="11" font-weight="600" font-family="'Courier New', monospace" fill="#1E3A8A" text-anchor="${anchor}">${val}</text>
      `;
      cellX += col.width;
      return cellMarkup;
    }).join('');

    return `
      <rect x="${tableX}" y="${rowY}" width="720" height="${rowHeight}" fill="${rowBg}" stroke="#E2E8F0" stroke-width="0.8"/>
      ${cellsSvg}
    `;
  }).join('')}

  <!-- Footer & Signatures -->
  <rect x="40" y="930" width="720" height="135" fill="#FFFFFF" stroke="#CBD5E1" stroke-width="1.2" rx="3"/>
  <text x="60" y="955" font-size="11.5" font-weight="800" fill="#0E3D26">OBSERVACIONES Y NOTAS SANITARIAS DE CAMPO:</text>
  <text x="60" y="978" font-size="11" font-style="italic" fill="#475569">${context.observaciones || 'Planilla de manga completada satisfactoriamente. Sanidad y caravaneo verificado conforme a protocolo.'}</text>
  
  <line x1="80" y1="1035" x2="330" y2="1035" stroke="#334155" stroke-width="1.2"/>
  <text x="205" y="1052" font-size="10.5" font-weight="700" fill="#64748B" text-anchor="middle">FIRMA RESPONSABLE DE MANGA</text>

  <line x1="470" y1="1035" x2="700" y2="1035" stroke="#334155" stroke-width="1.2"/>
  <text x="585" y="1052" font-size="10.5" font-weight="700" fill="#64748B" text-anchor="middle">FIRMA Y MATRÍCULA VETERINARIO</text>

  <text x="400" y="1098" font-size="9.5" font-weight="700" fill="#94A3B8" text-anchor="middle">JHOANGEL GANADERO • SISTEMA INTEGRAL DE REGISTRO ZOOTÉCNICO Y TRAZABILIDAD</text>
</svg>
`;

  return `data:image/svg+xml;utf8,${encodeURIComponent(svgContent.trim())}`;
}
