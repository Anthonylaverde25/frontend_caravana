import { Fragment, useEffect, useRef, type ReactNode } from 'react';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import CircularProgress from '@mui/material/CircularProgress';
import Typography from '@mui/material/Typography';
import type { ConfirmationBlock, ConversationTurn } from '@/core/assistant/domain/AssistantTypes';
import AnswerSummary from './AnswerSummary';
import AssistantAnswer from './AssistantAnswer';
import ConfirmationCard from './ConfirmationCard';
import QuickPrompts from './QuickPrompts';
import ThinkingIndicator from './ThinkingIndicator';
import UserBubble from './UserBubble';

interface MessageListProps {
	turns: ConversationTurn[];
	pending: boolean;
	disablePrompts?: boolean;
	loadingMessages?: boolean;
	onPick: (prompt: string) => void;
	/** 'drawer' shows each answer's blocks; 'workspace' lists summaries and the canvas shows the blocks. */
	mode?: 'drawer' | 'workspace';
	selectedAnswerId?: string | null;
	onSelectAnswer?: (answerId: string) => void;
	onExpandAnswer?: (answerId: string) => void;
	onNavigate?: () => void;
	onOpenAllPrompts?: () => void;
}

const WELCOME =
	'Hola, soy XIMON. Consulto las existencias, lotes, servicios, partos y órdenes de tu establecimiento, ' +
	'y armo tablas y gráficos con esos datos. Además, puedo registrar tareas, pesajes, consumos de lotes, tactos, partos, abortos, ' +
	'caravaneo de crías, destetes, cambios de categoría, muertes e ingresos de hacienda (DTE y recepción), siempre con tu confirmación; ' +
	'lo demás se carga desde el sistema.';

/** The scrolling conversation; keeps the newest turn in view. */
export function MessageList({
	turns,
	pending,
	disablePrompts = false,
	loadingMessages = false,
	onPick,
	mode = 'drawer',
	selectedAnswerId = null,
	onSelectAnswer,
	onExpandAnswer,
	onNavigate,
	onOpenAllPrompts
}: MessageListProps) {
	const endRef = useRef<HTMLDivElement>(null);
	const lastTurnId = turns.at(-1)?.id;

	/** The answer's pending write, if any; its buttons send the next message, which the backend reads. */
	const withConfirmation = (turn: ConversationTurn, answer: ReactNode) => {
		const block =
			turn.role === 'assistant'
				? turn.response.blocks.find((b): b is ConfirmationBlock => b.type === 'confirmation')
				: undefined;

		if (!block) return answer;

		// When the card says it all (the text only repeated it), the empty answer bubble is left out.
		const cardOnly = turn.role === 'assistant' && turn.response.blocks.every((b) => b.type === 'confirmation');

		return (
			<Fragment key={turn.id}>
				{!cardOnly && answer}
				<ConfirmationCard
					block={block}
					active={turn.id === lastTurnId && !pending && !disablePrompts && !block.status}
					onConfirm={() => onPick('Confirmar')}
					onCancel={() => onPick('Cancelar')}
				/>
			</Fragment>
		);
	};

	useEffect(() => {
		endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
	}, [turns.length, pending]);

	return (
		<Box sx={{ height: '100%', overflowY: 'auto', p: 2, display: 'flex', flexDirection: 'column', gap: 2 }}>
			<Box
				sx={{ p: 1.5, px: 2, borderRadius: '12px', border: 1, borderColor: 'divider', bgcolor: 'action.hover' }}
			>
				<Typography
					variant="body2"
					sx={{ lineHeight: 1.5 }}
				>
					{WELCOME}
				</Typography>
			</Box>

			{loadingMessages && turns.length === 0 && (
				<Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 1.25, py: 4 }}>
					<CircularProgress size={18} />
					<Typography sx={{ fontSize: '0.8rem', color: 'text.secondary' }}>Cargando conversación…</Typography>
				</Box>
			)}

			{!loadingMessages && turns.length === 0 && (
				<QuickPrompts
					disabled={pending || disablePrompts}
					onPick={onPick}
					onOpenAll={onOpenAllPrompts}
				/>
			)}

			{turns.map((turn) => {
				if (turn.role === 'user')
					return (
						<UserBubble
							key={turn.id}
							text={turn.text}
							at={turn.at}
						/>
					);

				if (turn.role === 'assistant' && mode === 'workspace') {
					return withConfirmation(
						turn,
						<AnswerSummary
							key={turn.id}
							response={turn.response}
							at={turn.at}
							selected={turn.id === selectedAnswerId}
							onSelect={() => onSelectAnswer?.(turn.id)}
						/>
					);
				}

				if (turn.role === 'assistant') {
					return withConfirmation(
						turn,
						<AssistantAnswer
							key={turn.id}
							response={turn.response}
							at={turn.at}
							onNavigate={onNavigate}
							onExpand={onExpandAnswer ? () => onExpandAnswer(turn.id) : undefined}
						/>
					);
				}

				return (
					<Alert
						key={turn.id}
						severity="error"
						sx={{ fontSize: '0.8rem', py: 0.5 }}
					>
						{turn.message}
					</Alert>
				);
			})}

			{pending && <ThinkingIndicator />}
			<div ref={endRef} />
		</Box>
	);
}

export default MessageList;
