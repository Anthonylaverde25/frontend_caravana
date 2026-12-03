import React from 'react';
import type { ConfirmDestinationLine } from './WeaningOrderConfirmSummary';
import type { DestinationActivity } from './useDestinationActivity';
import { Consequence } from './WeaningOrderConfirmSummary';

/** The destinations of one activity: one order of the weaning. */
export interface ActivityGroup {
  activity: DestinationActivity;
  lines: ConfirmDestinationLine[];
  count: number;
}

/** The destinations that receive calves, by the activity they live in, in the order they were declared. */
export function activityGroupsOf(destinations: ConfirmDestinationLine[]): ActivityGroup[] {
  const groups = new Map<string, ActivityGroup>();

  destinations
    .filter((d) => d.count > 0)
    .forEach((d) => {
      const group = groups.get(d.activity.key) ?? { activity: d.activity, lines: [], count: 0 };
      group.lines.push(d);
      group.count += d.count;
      groups.set(d.activity.key, group);
    });

  return [...groups.values()];
}

const calves = (n: number) => `${n} cría${n === 1 ? '' : 's'}`;

/**
 * Which activity the weaning order belongs to — and, when its batches live in two, that it becomes
 * one order per activity: said before confirming, so two codes in the list are no surprise.
 */
export const WeaningActivitySplit: React.FC<{ groups: ActivityGroup[]; register: boolean }> = ({ groups, register }) => {
  if (groups.length === 0) return null;

  if (groups.length === 1) {
    return (
      <Consequence icon="heroicons-outline:document-text">
        La orden queda en <strong>{groups[0].activity.name}</strong>.
      </Consequence>
    );
  }

  return (
    <Consequence icon="heroicons-outline:document-duplicate">
      Los lotes son de actividades distintas: {register ? 'se registran' : 'se crean'} <strong>{groups.length} órdenes</strong>, una por
      actividad —{' '}
      {groups.map((g, index) => (
        <React.Fragment key={g.activity.key}>
          {index > 0 && (index === groups.length - 1 ? ' y ' : ', ')}
          <strong>{g.activity.name}</strong> ({g.lines.map((l) => l.label).join(', ')} · {calves(g.count)})
        </React.Fragment>
      ))}
      .
    </Consequence>
  );
};
