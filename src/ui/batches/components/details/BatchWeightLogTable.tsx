import { useMemo } from 'react';
import { Box, Stack, Typography } from '@mui/material';
import type { StatusTone } from '@/configs/theme/statusTones';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import { WeightRecord } from '../BatchWeightChart';

interface BatchWeightLogTableProps {
    history: WeightRecord[];
}

const COLUMNS = ['Fecha', 'Etapa / actividad', 'Tipo', 'Cabezas', 'Peso kg', 'Dif. (+/-)'];
const GRID = '1fr 1.4fr 1fr 1fr 1fr 1.2fr';

const TYPE_TONE: Record<string, StatusTone> = {
    MOVEMENT_IN: 'done',
    MOVEMENT_OUT: 'attention',
    TRANSFER: 'progress',
    INITIAL: 'neutral',
};

const formatNumber = (value: number, digits = 1) =>
    value.toLocaleString('es-AR', { minimumFractionDigits: digits, maximumFractionDigits: digits });

/**
 * Weight log of a batch.
 *
 * The kg/cab difference between two rows only means something when both were computed
 * over the SAME set of animals. When the composition changed, the row reports the
 * transfer — head and kilos that moved — instead of a gain or a loss that never happened.
 */
export default function BatchWeightLogTable({ history }: BatchWeightLogTableProps) {
    const sortedHistory = useMemo(() => {
        if (!history || history.length === 0) return [];
        return [...history].sort((a, b) => {
            const byDate = new Date(b.weighing_date).getTime() - new Date(a.weighing_date).getTime();
            return byDate !== 0 ? byDate : b.id - a.id;
        });
    }, [history]);

    return (
        <Box sx={{ border: '1px solid', borderColor: 'divider', borderRadius: '4px', overflow: 'hidden' }}>
            <Box sx={{ display: 'grid', gridTemplateColumns: GRID, bgcolor: 'background.default', borderBottom: '2px solid', borderBottomColor: 'divider' }}>
                {COLUMNS.map((col) => (
                    <Box
                        key={col}
                        sx={{
                            p: 1,
                            borderRight: '1px solid', borderRightColor: 'divider',
                            '&:last-child': { borderRight: 0 },
                            display: 'flex',
                            justifyContent: 'center',
                            alignItems: 'center',
                        }}
                    >
                        <Typography variant="caption" sx={{ fontWeight: 500, color: 'text.secondary', fontSize: 'support' }}>
                            {col}
                        </Typography>
                    </Box>
                ))}
            </Box>

            {sortedHistory.length === 0 && (
                <Box sx={{ p: 4, textAlign: 'center' }}>
                    <Typography variant="caption" sx={{ color: 'text.secondary', fontStyle: 'italic' }}>
                        No hay registros de peso disponibles.
                    </Typography>
                </Box>
            )}

            {sortedHistory.map((record, index) => {
                // The list arrives newest first, so the previous point in time is the next row.
                const previous = index < sortedHistory.length - 1 ? sortedHistory[index + 1] : null;
                const tone = `tone.${TYPE_TONE[record.type] ?? 'neutral'}`;

                const sameComposition =
                    previous != null &&
                    record.caravans_count != null &&
                    previous.caravans_count != null &&
                    record.weighed_count === previous.weighed_count &&
                    record.caravans_count === previous.caravans_count;

                const gain =
                    sameComposition && record.weight != null && previous?.weight != null
                        ? record.weight - previous.weight
                        : null;

                const headDelta =
                    previous != null && record.caravans_count != null && previous.caravans_count != null
                        ? record.caravans_count - previous.caravans_count
                        : null;

                const massDelta =
                    previous != null && record.total_weight != null && previous.total_weight != null
                        ? record.total_weight - previous.total_weight
                        : null;

                const isBase = previous === null;

                return (
                    <Box
                        key={record.id}
                        sx={{
                            display: 'grid',
                            gridTemplateColumns: GRID,
                            borderBottom: '1px solid', borderBottomColor: 'divider',
                            '&:last-child': { borderBottom: 0 },
                            bgcolor: isBase ? 'tone.done.soft' : 'transparent',
                            '&:hover': { bgcolor: isBase ? 'tone.done.soft' : 'action.hover' },
                        }}
                    >
                        <Cell>
                            <Typography variant="body2" sx={{ fontWeight: 600, fontSize: 'data', color: isBase ? 'tone.done.main' : 'text.secondary' }}>
                                {record.weighing_date}
                            </Typography>
                        </Cell>

                        <Cell align="flex-start">
                            <Typography variant="body2" sx={{ fontWeight: 600, fontSize: 'data', color: 'text.primary' }}>
                                {(record as any).activity_name || '-'}
                            </Typography>
                        </Cell>

                        <Cell>
                            <Typography
                                variant="caption"
                                sx={{
                                    fontWeight: 600,
                                    fontSize: 'min',
                                    px: 1,
                                    py: 0.2,
                                    borderRadius: '6px',
                                    bgcolor: `${tone}.soft`,
                                    color: `${tone}.main`,
                                }}
                            >
                                {record.type}
                            </Typography>
                        </Cell>

                        <Cell>
                            {record.caravans_count == null ? (
                                <Typography variant="caption" sx={{ color: 'tone.attention.main', fontSize: 'min', fontWeight: 600 }}>
                                    sin registrar
                                </Typography>
                            ) : (
                                <Box sx={{ textAlign: 'center' }}>
                                    <Typography variant="body2" sx={{ fontWeight: 600, fontSize: 'data', color: 'text.primary' }}>
                                        {record.caravans_count}
                                    </Typography>
                                    {record.weighed_count != null && record.weighed_count !== record.caravans_count && (
                                        <Typography variant="caption" sx={{ display: 'block', fontSize: 'min', color: 'tone.attention.main' }}>
                                            {record.weighed_count} pesadas
                                        </Typography>
                                    )}
                                </Box>
                            )}
                        </Cell>

                        <Cell>
                            <Box sx={{ textAlign: 'center' }}>
                                <Typography variant="body2" sx={{ fontWeight: 600, fontSize: 'data', color: record.weight == null ? 'text.secondary' : 'primary.main' }}>
                                    {record.weight != null ? formatNumber(record.weight) : '—'}
                                </Typography>
                                {record.total_weight != null && (
                                    <Typography variant="caption" sx={{ display: 'block', fontSize: 'min', color: 'text.secondary', fontWeight: 600 }}>
                                        {formatNumber(record.total_weight, 0)} kg tot.
                                    </Typography>
                                )}
                            </Box>
                        </Cell>

                        <Cell>
                            {isBase && (
                                <Typography variant="caption" sx={{ color: 'tone.done.main', fontWeight: 600, letterSpacing: 0.5, fontSize: 'min' }}>
                                    Base
                                </Typography>
                            )}

                            {/* A change of composition is reported as the transfer it was, never
                                as kilos gained or lost by the animals. */}
                            {!isBase && headDelta != null && headDelta !== 0 && (
                                <Stack alignItems="center">
                                    <Typography
                                        variant="caption"
                                        sx={{ fontWeight: 600, fontSize: 'data', color: headDelta > 0 ? 'tone.done.main' : 'tone.attention.main' }}
                                    >
                                        {headDelta > 0 ? `+${headDelta}` : headDelta} cab.
                                    </Typography>
                                    {massDelta != null && (
                                        <Typography variant="caption" sx={{ fontSize: 'min', color: 'text.secondary', fontWeight: 600 }}>
                                            {massDelta > 0 ? '+' : '−'}
                                            {formatNumber(Math.abs(massDelta), 0)} kg
                                        </Typography>
                                    )}
                                </Stack>
                            )}

                            {!isBase && gain != null && (headDelta === 0 || headDelta == null) && (
                                <Stack direction="row" spacing={0.5} alignItems="center">
                                    <FuseSvgIcon size={12} sx={{ color: gain >= 0 ? 'tone.done.main' : 'tone.danger.main' }}>
                                        {gain >= 0 ? 'heroicons-outline:arrow-trending-up' : 'heroicons-outline:arrow-trending-down'}
                                    </FuseSvgIcon>
                                    <Typography variant="caption" sx={{ fontWeight: 600, fontSize: 'data', color: gain >= 0 ? 'tone.done.main' : 'tone.danger.main' }}>
                                        {gain > 0 ? `+${formatNumber(gain)}` : formatNumber(gain)}
                                    </Typography>
                                </Stack>
                            )}

                            {!isBase && gain == null && (headDelta === 0 || headDelta == null) && (
                                <Typography variant="caption" sx={{ color: 'text.secondary', fontSize: 'min' }}>
                                    —
                                </Typography>
                            )}
                        </Cell>
                    </Box>
                );
            })}
        </Box>
    );
}

function Cell({ children, align = 'center' }: { children: React.ReactNode; align?: 'center' | 'flex-start' }) {
    return (
        <Box
            sx={{
                p: 1,
                borderRight: '1px solid', borderRightColor: 'divider',
                '&:last-child': { borderRight: 0 },
                display: 'flex',
                justifyContent: align,
                alignItems: 'center',
            }}
        >
            {children}
        </Box>
    );
}
