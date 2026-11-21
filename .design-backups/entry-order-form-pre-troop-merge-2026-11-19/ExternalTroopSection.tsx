import React from 'react';
import { ExternalBatchForm, ExternalFormSection } from './externalFormParts';
import ExternalCategoriesEditor from './ExternalCategoriesEditor';

/**
 * What was bought: one or more categories with their head. The head of the troop is the sum of its
 * categories, and so are its sexes: each category carries its own, and only the calves' line asks
 * (ExternalCategoriesEditor). The troop's condition and age range are no longer asked on screen.
 */
export const ExternalTroopSection: React.FC<{ form: ExternalBatchForm }> = ({ form }) => (
  <ExternalFormSection id="troop" title="Tropa" description="Qué se compró: una línea por categoría con sus cabezas.">
    <ExternalCategoriesEditor form={form} />
  </ExternalFormSection>
);

export default ExternalTroopSection;
