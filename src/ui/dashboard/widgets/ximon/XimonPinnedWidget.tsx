import { Box, Link, Typography } from '@mui/material';
import { Link as RouterLink } from 'react-router';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import BlockRenderer from '@/ui/assistant/components/blocks/BlockRenderer';
import { ximonConversationPath } from '@/ui/ximon/ximonRoutes';
import { WidgetRenderProps } from '../../types/dashboard.types';
import { WidgetCard } from '../../components/primitives/WidgetCard';
import { decodePinnedBlock } from './pinnedBlockConfig';

function formatPinnedAt(iso: string): string {
	const date = new Date(iso);

	return Number.isNaN(date.getTime())
		? ''
		: date.toLocaleString('es-AR', {
				day: '2-digit',
				month: '2-digit',
				year: 'numeric',
				hour: '2-digit',
				minute: '2-digit'
			});
}

/** An answer block pinned from XIMON, shown as it was when pinned, with the way back to its conversation. */
export function XimonPinnedWidget({ instance }: WidgetRenderProps) {
	const pinned = decodePinnedBlock(instance.config);

	if (!pinned) {
		return (
			<WidgetCard title={instance.title ?? 'Fijado desde XIMON'}>
				<Typography sx={{ fontSize: '0.8125rem', color: 'text.secondary' }}>
					No se pudo leer el contenido fijado. Quitalo y volvé a fijarlo desde XIMON.
				</Typography>
			</WidgetCard>
		);
	}

	const when = formatPinnedAt(pinned.pinnedAt);

	return (
		<WidgetCard
			title={instance.title ?? pinned.question ?? 'Fijado desde XIMON'}
			subtitle={
				<Box
					component="span"
					sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.5 }}
				>
					<FuseSvgIcon size={13}>lucide:sparkles</FuseSvgIcon>
					{when ? `Fijado desde XIMON el ${when}` : 'Fijado desde XIMON'}
				</Box>
			}
			footnote={
				pinned.conversationId ? (
					<Link
						component={RouterLink}
						to={ximonConversationPath(pinned.conversationId)}
						underline="hover"
						sx={{ fontWeight: 600 }}
					>
						Abrir la conversación
					</Link>
				) : undefined
			}
		>
			<BlockRenderer
				block={pinned.block}
				size="compact"
			/>
		</WidgetCard>
	);
}

export default XimonPinnedWidget;
