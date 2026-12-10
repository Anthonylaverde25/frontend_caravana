import React from 'react';
import { Box, Typography } from '@mui/material';
import type { Lser01SheetBatch } from './useLser01Order';

/** Bull slots in the box: the planned ones pre-printed, the rest free for a bull added at the chute. */
const BULL_SLOTS = 6;

const headCellStyle: React.CSSProperties = {
  border: '1px solid #000',
  backgroundColor: '#f0f0f0',
  padding: '3px 8px',
};

const valueCellStyle: React.CSSProperties = {
  border: '1px solid #000',
  padding: '3px 10px',
  verticalAlign: 'middle',
};

const HeadLabel: React.FC<{ children: React.ReactNode; color?: string }> = ({ children, color = '#000' }) => (
  <Typography variant="caption" sx={{ fontWeight: 900, color, textTransform: 'uppercase', fontSize: '0.58rem', display: 'block' }}>
    {children}
  </Typography>
);

const Value: React.FC<{ children: React.ReactNode; mono?: boolean }> = ({ children, mono }) => (
  <Typography sx={{ fontWeight: 800, fontSize: '0.82rem', color: '#002B49', fontFamily: mono ? 'monospace' : undefined }}>
    {children}
  </Typography>
);

interface Lser01SheetHeaderProps {
  title: string;
  code: string;
  establishment: string;
  orderCode: string | null;
  orderId: number | null;
  paddock: { id: number; name: string } | null;
  batches: Lser01SheetBatch[];
  bullTags: string[];
  responsable: string;
}

/**
 * LSER-01 header (Potreros 2.8): the planned order with its ID, the paddock, the legend of the
 * served batches (the IDs the rows use) and the bull box. The operator writes the day the bulls go
 * out, crosses out a bull that stays and writes one that goes in the free slots.
 */
export const Lser01SheetHeader: React.FC<Lser01SheetHeaderProps> = ({
  title,
  code,
  establishment,
  orderCode,
  orderId,
  paddock,
  batches,
  bullTags,
  responsable,
}) => {
  const slots = Array.from({ length: Math.max(BULL_SLOTS, bullTags.length) }, (_, i) => bullTags[i] ?? '');

  return (
    <>
      <Box sx={{ mb: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 900, color: '#000', letterSpacing: '-1px', textTransform: 'uppercase', fontSize: '1.4rem' }}>
            {title}
          </Typography>
          <Typography variant="body2" sx={{ color: '#444', fontWeight: 600, mt: -0.5, fontSize: '0.72rem' }}>
            Al cargarse inicia la orden planificada con los toros que salieron
          </Typography>
        </Box>
        <Box sx={{ border: '2px solid #000', px: 1.5, py: 0.5, textAlign: 'center' }}>
          <Typography sx={{ fontWeight: 900, fontSize: '0.9rem', color: '#000', fontFamily: 'monospace', letterSpacing: '1px' }}>{code}</Typography>
        </Box>
      </Box>

      <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: '8px', border: '2px solid #000', color: '#000' }}>
        <tbody>
          <tr>
            <td style={{ ...headCellStyle, width: '40%' }}><HeadLabel>Establecimiento</HeadLabel></td>
            <td style={{ ...headCellStyle, width: '30%' }}><HeadLabel>Orden de servicio (ID)</HeadLabel></td>
            <td style={{ ...headCellStyle, width: '30%' }}><HeadLabel>Potrero (ID)</HeadLabel></td>
          </tr>
          <tr style={{ height: 30 }}>
            <td style={valueCellStyle}><Value>{establishment}</Value></td>
            <td style={valueCellStyle}><Value mono>{orderCode ? `${orderCode}  •  ID ${orderId}` : ''}</Value></td>
            <td style={valueCellStyle}><Value>{paddock ? `${paddock.name}  •  ID ${paddock.id}` : ''}</Value></td>
          </tr>
          <tr>
            <td style={headCellStyle} colSpan={2}><HeadLabel>Lotes de la orden: el ID va en la columna «Lote» de cada vientre</HeadLabel></td>
            <td style={headCellStyle}><HeadLabel>Fecha de salida de los toros</HeadLabel></td>
          </tr>
          <tr style={{ height: 30 }}>
            <td style={valueCellStyle} colSpan={2}>
              <Value>{batches.map((b) => `${b.name} = ${b.id}`).join('   •   ')}</Value>
            </td>
            <td style={valueCellStyle}>
              <Typography sx={{ fontWeight: 700, fontSize: '0.8rem', color: '#94a3b8', letterSpacing: '2px' }}>____ / ____ / ________</Typography>
            </td>
          </tr>
        </tbody>
      </table>

      <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: '8px', border: '3px solid #000', color: '#000' }}>
        <tbody>
          <tr>
            <td style={{ ...headCellStyle, backgroundColor: '#0f172a' }} colSpan={slots.length}>
              <HeadLabel color="#fff">Toros que salen con los vientres: tachar el que no sale, escribir el que se agrega</HeadLabel>
            </td>
          </tr>
          <tr style={{ height: 36 }}>
            {slots.map((tag, i) => (
              <td key={i} style={{ ...valueCellStyle, width: `${100 / slots.length}%`, backgroundColor: tag ? '#f8fafc' : '#fff' }}>
                <Typography sx={{ fontWeight: 900, fontSize: '0.95rem', fontFamily: 'monospace', color: '#000', letterSpacing: '0.5px' }}>{tag}</Typography>
              </td>
            ))}
          </tr>
        </tbody>
      </table>

      <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: '10px', border: '2px solid #000', color: '#000' }}>
        <tbody>
          <tr>
            <td style={{ ...headCellStyle, width: '50%' }}><HeadLabel>Responsable / Firma</HeadLabel></td>
            <td style={{ ...headCellStyle, width: '50%' }}><HeadLabel>Observaciones</HeadLabel></td>
          </tr>
          <tr style={{ height: 30 }}>
            <td style={valueCellStyle}><Value>{responsable}</Value></td>
            <td style={valueCellStyle} />
          </tr>
        </tbody>
      </table>

      <Box sx={{ border: '1.5px solid #000', bgcolor: '#fffbeb', p: '4px 8px', mb: 1.5 }}>
        <Typography sx={{ fontSize: '0.58rem', fontWeight: 800, color: '#92400e' }}>
          Los vientres de la orden vienen impresos con su lote • Tachar el que no salga • Agregar en los renglones libres el que aparezca, con el ID de su lote
        </Typography>
        <Typography sx={{ fontSize: '0.52rem', color: '#78350f' }}>
          Un vientre que no esté en un lote de la orden bloquea la carga: transferirlo antes. Los vientres no se mueven; un vientre que no figure queda igualmente en servicio.
        </Typography>
      </Box>
    </>
  );
};

export default Lser01SheetHeader;
