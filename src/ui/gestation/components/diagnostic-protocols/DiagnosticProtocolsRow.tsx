import React from 'react';
import {
  TableRow,
  TableCell,
  Chip,
  Box,
  Stack,
  Typography,
  IconButton,
  Button,
  Tooltip,
  alpha, useTheme,
} from '@mui/material';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import { DiagnosticProtocol } from '@/core/veterinary/domain/VeterinaryTypes';

interface DiagnosticProtocolsRowProps {
  protocol: DiagnosticProtocol;
  index: number;
  onViewDetail: (id: number) => void;
}

export const DiagnosticProtocolsRow: React.FC<DiagnosticProtocolsRowProps> = ({
  protocol,
  index,
  onViewDetail,
}) => {
  const theme = useTheme();
  const isEven = index % 2 === 1;

  const zebraBg = alpha(theme.palette.text.primary, 0.02);

  const bodyCellStyle = {
    px: 1.5,
    py: 1.25,
    borderRight: '1px solid',
    borderBottom: '1px solid',
    borderColor: 'divider',
  };

  const hasAttachments = (protocol.attachments?.length ?? 0) > 0;

  return (
    <TableRow
      hover
      sx={{
        bgcolor: isEven ? zebraBg : 'transparent',
        transition: 'background-color 0.15s ease',
        '&:hover': {
          bgcolor: 'action.hover',
        },
      }}
    >
      {/* 1. Protocol Number & Origin Channel */}
      <TableCell sx={bodyCellStyle}>
        <Stack spacing={0.5} alignItems="flex-start">
          <Typography
            variant="body2"
            sx={{
              fontWeight: 600,
              fontSize: 'support',
              color: 'text.primary',
              fontVariantNumeric: 'tabular-nums',
              letterSpacing: '0.02em',
            }}
          >
            {protocol.protocol_number}
          </Typography>

          {protocol.source_channel === 'PORTAL_VET' ? (
            <Chip
              size="small"
              icon={<FuseSvgIcon size={13}>heroicons-outline:shield-check</FuseSvgIcon>}
              label="Portal M.V."
              sx={{
                height: 20,
                fontSize: 'min',
                fontWeight: 600,
                bgcolor: 'primary.soft',
                color: 'primary.main',
                borderRadius: '4px',
              }}
            />
          ) : (
            <Chip
              size="small"
              icon={<FuseSvgIcon size={13}>heroicons-outline:document-arrow-up</FuseSvgIcon>}
              label="Digitalizado"
              sx={{
                height: 20,
                fontSize: 'min',
                fontWeight: 600,
                bgcolor: 'action.hover',
                color: 'text.secondary',
                borderRadius: '4px',
              }}
            />
          )}
        </Stack>
      </TableCell>

      {/* 2. Professional / Veterinarian */}
      <TableCell sx={bodyCellStyle}>
        <Stack spacing={0.25}>
          <Typography
            variant="body2"
            sx={{
              fontWeight: 600,
              fontSize: 'support',
              color: 'text.primary',
            }}
          >
            {protocol.signed_veterinarian_name ?? protocol.veterinarian_name ?? 'Sin asignar'}
          </Typography>
          <Typography
            variant="caption"
            sx={{
              color: 'text.secondary',
              fontSize: 'min',
              display: 'flex',
              alignItems: 'center',
              gap: 0.5,
            }}
          >
            {protocol.signed_license_number
              ? `MP: ${protocol.signed_license_number}`
              : 'Matrícula no informada'}
          </Typography>
        </Stack>
      </TableCell>

      {/* 3. Laboratory / Health Center */}
      <TableCell sx={bodyCellStyle}>
        <Stack spacing={0.25}>
          <Typography
            variant="body2"
            sx={{
              fontWeight: 600,
              fontSize: 'support',
              color: 'text.primary',
            }}
          >
            {protocol.analysing_institution?.nombre ??
              protocol.reporting_institution?.nombre ??
              'Institución no declarada'}
          </Typography>
          {/* ADR-31 (rev.): la derivación es un hecho declarado, así que se lee. */}
          <Typography
            variant="caption"
            sx={{
              color: protocol.is_derived ? 'warning.dark' : 'text.secondary',
              fontSize: 'min',
            }}
          >
            {protocol.is_derived
              ? `Derivado desde ${protocol.reporting_institution?.nombre ?? 'otro centro'}`
              : 'Centro de Diagnóstico'}
          </Typography>
        </Stack>
      </TableCell>

      {/* 4. Dates */}
      <TableCell sx={bodyCellStyle}>
        <Stack spacing={0.25}>
          <Typography
            variant="body2"
            sx={{
              fontWeight: 600,
              fontSize: 'support',
              color: 'text.primary',
            }}
          >
            {protocol.result_date}
          </Typography>
          <Typography
            variant="caption"
            sx={{
              color: 'text.secondary',
              fontSize: 'min',
            }}
          >
            Muestra: {protocol.sample_date}
          </Typography>
        </Stack>
      </TableCell>

      {/* 5. Determinations */}
      <TableCell sx={{ ...bodyCellStyle, textAlign: 'center' }}>
        <Box>
          <Typography
            variant="body2"
            sx={{
              fontWeight: 600,
              fontSize: 'data',
              color: 'text.primary',
            }}
          >
            {protocol.samples_count}
          </Typography>
          <Typography
            variant="caption"
            sx={{
              color: 'text.secondary',
              fontSize: 'min',
            }}
          >
            Muestras
          </Typography>
        </Box>
      </TableCell>

      {/* 6. Positive Findings */}
      <TableCell sx={{ ...bodyCellStyle, textAlign: 'center' }}>
        {protocol.positive_findings_count > 0 ? (
          <Chip
            size="small"
            icon={<FuseSvgIcon size={14}>heroicons-outline:exclamation-triangle</FuseSvgIcon>}
            label={`${protocol.positive_findings_count} Positivo${protocol.positive_findings_count > 1 ? 's' : ''}`}
            sx={{
              bgcolor: 'tone.danger.soft',
              color: 'tone.danger.main',
              fontWeight: 600,
              borderRadius: '6px',
              fontSize: 'min',
            }}
          />
        ) : (
          <Chip
            size="small"
            icon={<FuseSvgIcon size={14}>heroicons-outline:check</FuseSvgIcon>}
            label="0 Reactivos"
            sx={{
              bgcolor: 'tone.done.soft',
              color: 'tone.done.main',
              fontWeight: 600,
              borderRadius: '6px',
              fontSize: 'min',
            }}
          />
        )}
      </TableCell>

      {/* 7. Status & Certification */}
      <TableCell sx={{ ...bodyCellStyle, textAlign: 'center' }}>
        {protocol.status === 'VOIDED' ? (
          <Chip
            size="small"
            icon={<FuseSvgIcon size={14}>heroicons-outline:no-symbol</FuseSvgIcon>}
            label="Anulado"
            variant="outlined"
            sx={{
              color: 'text.secondary',
              borderColor: 'divider',
              fontWeight: 600,
              fontSize: 'min',
              borderRadius: '6px',
            }}
          />
        ) : protocol.verification_status === 'VERIFIED' ? (
          <Chip
            size="small"
            icon={<FuseSvgIcon size={14}>heroicons-outline:check-circle</FuseSvgIcon>}
            label="Verificado"
            sx={{
              bgcolor: 'tone.done.soft',
              color: 'tone.done.main',
              fontWeight: 600,
              fontSize: 'min',
              borderRadius: '6px',
            }}
          />
        ) : (
          <Chip
            size="small"
            icon={<FuseSvgIcon size={14}>heroicons-outline:clock</FuseSvgIcon>}
            label="Sin Aval"
            sx={{
              bgcolor: 'tone.attention.soft',
              color: 'tone.attention.main',
              fontWeight: 600,
              fontSize: 'min',
              borderRadius: '6px',
            }}
          />
        )}
      </TableCell>

      {/* 8. Actions */}
      <TableCell align="right" sx={{ ...bodyCellStyle, borderRight: 0 }}>
        <Stack direction="row" spacing={0.5} justifyContent="flex-end" alignItems="center">
          {hasAttachments && (
            <Tooltip title="Contiene documento adjunto original">
              <Box
                sx={{
                  color: 'primary.main',
                  display: 'flex',
                  alignItems: 'center',
                  p: 0.5,
                }}
              >
                <FuseSvgIcon size={18}>heroicons-outline:paper-clip</FuseSvgIcon>
              </Box>
            </Tooltip>
          )}

          <Button
            size="small"
            variant="outlined"
            onClick={() => onViewDetail(protocol.id)}
            startIcon={<FuseSvgIcon size={16}>heroicons-outline:eye</FuseSvgIcon>}
            sx={{
              fontWeight: 600,
              fontSize: 'min',
              textTransform: 'none',
              borderRadius: '6px',
              px: 1.5,
              py: 0.35,
              color: 'primary.main',
              borderColor: 'divider',
              '&:hover': {
                borderColor: 'primary.main',
                bgcolor: 'primary.soft',
              },
            }}
          >
            Ver
          </Button>
        </Stack>
      </TableCell>
    </TableRow>
  );
};

export default DiagnosticProtocolsRow;
