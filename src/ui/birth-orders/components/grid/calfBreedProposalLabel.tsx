import React from 'react';
import { Box } from '@mui/material';
import type { CalfBreedProposal } from '@/core/breeds/domain/entities/Breed';
import { breedShareLines } from '@/ui/breeds/breedCompositionFormat';

/** Where the breed shown in the cell comes from: kept from the parents or chosen over them. */
export const proposalTag = (proposal: CalfBreedProposal | undefined, chosenBreedId: number | ''): string | null => {
  if (!proposal || proposal.breed_id === null) return null;
  if (chosenBreedId !== '' && chosenBreedId !== proposal.breed_id) return 'a mano';

  return proposal.by_threshold ? 'propuesta · por umbral' : 'propuesta';
};

/**
 * The tooltip of the breed cell: the composition with its fractions, how to go back to the proposal
 * after choosing another breed, or why there is no proposal.
 */
export const proposalTooltip = (proposal: CalfBreedProposal | undefined, chosenBreedId: number | ''): React.ReactNode => {
  if (!proposal) return '';
  if (proposal.breed_id === null) return `Sin raza propuesta: ${(proposal.reason_label ?? '').toLowerCase()}.`;

  const lines = breedShareLines(proposal);
  const manual = chosenBreedId !== '' && chosenBreedId !== proposal.breed_id;

  return (
    <Box>
      <Box sx={{ fontWeight: 600 }}>Por sus padres: {proposal.text}</Box>
      {lines.length > 1 && lines.map((line) => <Box key={line}>{line}</Box>)}
      {manual && <Box sx={{ mt: 0.5 }}>Elegida a mano. Para volver, elegí {proposal.breed_name} (propuesta).</Box>}
    </Box>
  );
};
