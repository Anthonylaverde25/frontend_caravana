import {
	Box,
	IconButton,
	Link,
	Stack,
	TableBody,
	TableCell,
	TableHead,
	TableRow,
	Tooltip,
	Typography
} from '@mui/material';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import { SheetGrid } from 'src/components/sheet-grid/SheetGrid';
import { SheetGridEmptyRow } from 'src/components/sheet-grid/SheetGridEmptyRow';
import { useGridCellStyles } from 'src/components/sheet-grid/useGridCellStyles';
import type { AiClientWrite } from '@/features/ai-activity/types';
import { channelIcon, formatDateTime, SUBJECT_TYPE_LABELS } from './aiActivityFormat';

interface AiActivityGridProps {
	rows: AiClientWrite[];
	/** Position of the first row in the whole list, for the # column. */
	offset: number;
	onOpenSubject: (row: AiClientWrite) => void;
	onOpenDetail: (row: AiClientWrite) => void;
}

const COLUMNS = 8;
const caption = { color: 'text.secondary', fontSize: '0.66rem', lineHeight: 1.3 } as const;

/** How many rows of the page belong to the same request, and the place of each one in it. */
function operationPositions(rows: AiClientWrite[]): Map<number, { index: number; size: number }> {
	const sizes = new Map<string, number>();
	rows.forEach((row) => sizes.set(row.operation_id, (sizes.get(row.operation_id) ?? 0) + 1));
	const seen = new Map<string, number>();

	return new Map(
		rows.map((row) => {
			const index = (seen.get(row.operation_id) ?? 0) + 1;
			seen.set(row.operation_id, index);

			return [row.id, { index, size: sizes.get(row.operation_id) ?? 1 }];
		})
	);
}

/** One row per record an AI channel wrote: when, through which channel, what, on which record and for whom. */
export default function AiActivityGrid({ rows, offset, onOpenSubject, onOpenDetail }: AiActivityGridProps) {
	const { headSx, indexSx, textCellSx, cellSx, zebraBg } = useGridCellStyles();
	const positions = operationPositions(rows);

	return (
		<SheetGrid
			minWidth={1080}
			maxHeight={{ xs: 560, lg: 'calc(var(--page-height, 100vh) - 420px)' }}
		>
			<TableHead>
				<TableRow>
					<TableCell sx={indexSx}>#</TableCell>
					<TableCell sx={{ ...headSx, width: 120 }}>Fecha y hora</TableCell>
					<TableCell sx={{ ...headSx, width: 150 }}>Canal</TableCell>
					<TableCell sx={{ ...headSx, width: 190 }}>Qué registró</TableCell>
					<TableCell sx={{ ...headSx, width: 200 }}>Registro</TableCell>
					<TableCell sx={headSx}>Detalle</TableCell>
					<TableCell sx={{ ...headSx, width: 180 }}>Pedido por</TableCell>
					<TableCell sx={{ ...headSx, width: 48 }} />
				</TableRow>
			</TableHead>
			<TableBody>
				{rows.length === 0 && (
					<SheetGridEmptyRow colSpan={COLUMNS}>La IA no registró nada con estos filtros.</SheetGridEmptyRow>
				)}
				{rows.map((row, index) => {
					const when = formatDateTime(row.created_at);
					const position = positions.get(row.id);

					return (
						<TableRow
							key={row.id}
							hover
							sx={{ bgcolor: index % 2 === 1 ? zebraBg : undefined }}
						>
							<TableCell sx={indexSx}>{offset + index + 1}</TableCell>
							<TableCell sx={textCellSx}>
								<Typography sx={{ fontSize: '0.8rem', fontWeight: 600, lineHeight: 1.3 }}>
									{when.day}
								</Typography>
								<Typography sx={caption}>{when.time} h</Typography>
							</TableCell>
							<TableCell sx={textCellSx}>
								<Stack
									direction="row"
									spacing={0.75}
									alignItems="center"
								>
									<FuseSvgIcon
										size={16}
										sx={{ color: 'primary.main' }}
									>
										{channelIcon(row.channel.code)}
									</FuseSvgIcon>
									<Box sx={{ minWidth: 0 }}>
										<Typography sx={{ fontSize: '0.8rem', fontWeight: 600, lineHeight: 1.3 }}>
											{row.channel.label}
										</Typography>
										{/* WhatsApp has one connection per conversation: its name adds nothing. */}
										{row.connection?.name && row.channel.code !== 'whatsapp' && (
											<Typography
												noWrap
												sx={caption}
											>
												{row.connection.name}
											</Typography>
										)}
									</Box>
								</Stack>
							</TableCell>
							<TableCell sx={textCellSx}>
								<Typography sx={{ fontSize: '0.8rem', fontWeight: 600, lineHeight: 1.3 }}>
									{row.action.label}
								</Typography>
								{position && position.size > 1 && (
									<Typography sx={caption}>
										{position.index} de {position.size} del mismo pedido
									</Typography>
								)}
							</TableCell>
							<TableCell sx={cellSx}>
								<Box sx={{ px: 1.25, py: 0.5 }}>
									<Link
										component="button"
										type="button"
										underline="hover"
										onClick={() => onOpenSubject(row)}
										sx={{
											fontFamily: row.subject.type === 'caravan' ? 'monospace' : undefined,
											fontWeight: 700,
											fontSize: '0.85rem',
											textAlign: 'left',
											color: 'primary.main'
										}}
									>
										{row.subject.label}
									</Link>
									<Typography sx={caption}>{SUBJECT_TYPE_LABELS[row.subject.type]}</Typography>
								</Box>
							</TableCell>
							<TableCell sx={{ ...textCellSx, fontSize: '0.8rem' }}>{row.summary}</TableCell>
							<TableCell sx={{ ...textCellSx, fontSize: '0.8rem' }}>
								{row.user?.name ?? 'Usuario eliminado'}
							</TableCell>
							<TableCell sx={{ ...cellSx, textAlign: 'center' }}>
								<Tooltip title="Ver el detalle">
									<IconButton
										size="small"
										onClick={() => onOpenDetail(row)}
										aria-label={`Ver el detalle de ${row.subject.label}`}
									>
										<FuseSvgIcon
											size={18}
											sx={{ color: 'text.secondary' }}
										>
											heroicons-outline:information-circle
										</FuseSvgIcon>
									</IconButton>
								</Tooltip>
							</TableCell>
						</TableRow>
					);
				})}
			</TableBody>
		</SheetGrid>
	);
}
