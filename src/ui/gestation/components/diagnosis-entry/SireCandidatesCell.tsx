import { useState } from 'react';
import { Box, ButtonBase, Popover, TableCell, Typography } from '@mui/material';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import { useGridCellStyles } from '@/components/sheet-grid/useGridCellStyles';
import type { DiagnosisFemale, OrderBull } from '@/core/service-orders/domain/entities/Diagnosis';
import { type PossibleSire, possibleSires, sireCell, stayText } from '@/core/service-orders/domain/rules/sireCandidates';

interface SireCandidatesCellProps {
  female: DiagnosisFemale;
  isPregnant: boolean;
  orderBulls: OrderBull[];
}

const helperSx = { fontSize: 'min', color: 'text.secondary' } as const;

function SireLine({ sire, isMarked }: { sire: PossibleSire; isMarked: boolean }) {
  return (
    <Box component="li" sx={{ display: 'grid', gridTemplateColumns: '20px minmax(80px, auto) minmax(0, 1fr)', columnGap: 1, py: 0.5, alignItems: 'start' }}>
      <Box sx={{ pt: '2px', color: 'primary.main' }}>{isMarked && <FuseSvgIcon size={16}>heroicons-outline:check</FuseSvgIcon>}</Box>
      <Typography sx={{ fontSize: 'data', fontWeight: isMarked ? 600 : 400, color: isMarked ? 'text.primary' : 'text.secondary' }}>{sire.name}</Typography>
      <Box>
        {sire.lines.map((line) => (
          <Typography key={`${line.orderCode}${line.loose}${line.text}`} sx={{ fontSize: 'support', lineHeight: '21px', color: 'text.secondary', fontVariantNumeric: 'tabular-nums' }}>
            {line.text}
            {line.orderCode && ` · ${line.orderCode}`}
            {line.loose && ' · sin ser del servicio'}
          </Typography>
        ))}
      </Box>
    </Box>
  );
}

/**
 * «Toro» of a female of the tacto, read-only: her sire when it is certain; otherwise how many could
 * be, and on click every bull of the order with a mark on the ones that were with her and the days.
 * The mark informs: the sire is confirmed on the calf, never here.
 */
export default function SireCandidatesCell({ female, isPregnant, orderBulls }: SireCandidatesCellProps) {
  const { cellSx } = useGridCellStyles();
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);

  if (!isPregnant) {
    return (
      <TableCell sx={cellSx}>
        <Typography sx={{ px: 1.25, fontSize: 'data', color: 'text.secondary' }}>—</Typography>
      </TableCell>
    );
  }

  const cell = sireCell(female);
  if (!cell.opens) {
    return (
      <TableCell sx={cellSx}>
        <Typography sx={{ px: 1.25, fontSize: 'data', color: cell.isSire ? 'text.primary' : 'text.secondary', fontWeight: cell.isSire ? 600 : 400 }}>{cell.text}</Typography>
      </TableCell>
    );
  }

  const isOpen = anchor !== null;
  const { withHer, others } = isOpen ? possibleSires(female, orderBulls) : { withHer: [], others: [] };

  return (
    <TableCell sx={cellSx}>
      <ButtonBase
        onClick={(e) => setAnchor(e.currentTarget)}
        aria-haspopup="dialog"
        aria-expanded={isOpen}
        sx={{ width: '100%', minHeight: 40, px: 1.25, justifyContent: 'space-between', gap: 0.5, textAlign: 'left', fontSize: 'support', color: 'primary.main', '&:hover, &:focus-visible': { bgcolor: 'action.hover' } }}
      >
        {cell.text}
        <FuseSvgIcon size={14}>heroicons-outline:chevron-down</FuseSvgIcon>
      </ButtonBase>
      <Popover
        open={isOpen}
        anchorEl={anchor}
        onClose={() => setAnchor(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
        slotProps={{ paper: { role: 'dialog', 'aria-label': `Posibles padres de la preñez de ${female.identification}`, sx: { p: 2, width: 440, maxWidth: 'calc(100vw - 32px)', borderRadius: '8px', boxShadow: 3 } } }}
      >
        <Typography sx={{ fontSize: 'data', fontWeight: 600 }}>{female.identification} · posibles padres</Typography>
        {others.length > 0 && female.exposed_from && (
          <Typography sx={helperSx}>
            Estuvo en el servicio {female.exposed_until && female.exposed_until !== female.exposed_from ? 'del ' : ''}
            {stayText(female.exposed_from, female.exposed_until)}
          </Typography>
        )}
        <Box component="ul" sx={{ listStyle: 'none', p: 0, my: 1 }}>
          {withHer.map((sire) => (
            <SireLine key={sire.key} sire={sire} isMarked />
          ))}
        </Box>
        {others.length > 0 && (
          <>
            <Typography sx={{ ...helperSx, borderTop: 1, borderColor: 'divider', pt: 1 }}>Otros toros de la orden, no estuvieron con ella</Typography>
            <Box component="ul" sx={{ listStyle: 'none', p: 0, my: 0.5 }}>
              {others.map((sire) => (
                <SireLine key={sire.key} sire={sire} isMarked={false} />
              ))}
            </Box>
          </>
        )}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, borderTop: 1, borderColor: 'divider', pt: 1 }}>
          <FuseSvgIcon size={14} sx={{ color: 'primary.main' }}>
            heroicons-outline:check
          </FuseSvgIcon>
          <Typography sx={helperSx}>Estuvo con ella. El padre se confirma con el ternero.</Typography>
        </Box>
      </Popover>
    </TableCell>
  );
}
