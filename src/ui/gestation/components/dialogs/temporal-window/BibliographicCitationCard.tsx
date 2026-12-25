import React from 'react';
import { Box, Typography, Chip } from '@mui/material';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';

export const BibliographicCitationCard: React.FC = () => {

  return (
    <Box
      sx={{
        p: 1.75,
        borderRadius: '8px',
        bgcolor: 'primary.soft',
        border: '1px solid',
        borderColor: 'divider',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: 1,
      }}
    >
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
        <FuseSvgIcon size={20} color="primary">heroicons-outline:book-open</FuseSvgIcon>
        <Box>
          <Typography variant="caption" sx={{ fontWeight: 600, color: 'primary.main', display: 'block' }}>
            Bibliografía Oficial de Referencia:
          </Typography>
          <Typography variant="caption" sx={{ color: 'text.secondary', fontSize: 'min' }}>
            <em>"Manejo de un Rodeo de Cría"</em> — Ing. Jorge Carrillo (INTA Balcarce). Cap. II: Estacionamiento del Servicio (PDF Págs. 30, 38-41).
          </Typography>
        </Box>
      </Box>
      <Chip
        label="INTA Balcarce"
        size="small"
        sx={{
          fontWeight: 600,
          fontSize: 'min',
          bgcolor: 'primary.soft',
          color: 'primary.main',
        }}
      />
    </Box>
  );
};

export default BibliographicCitationCard;
