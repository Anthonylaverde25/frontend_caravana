import { createContext, useContext, type ReactNode } from 'react';
import { IconButton, Tooltip } from '@mui/material';
import { useNavigate } from 'react-router';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import { XIMON_ROUTE, type XimonPromptNavigationState } from '@/ui/ximon/ximonRoutes';
import { BATCH_TYPE_SCOPE_OPTIONS } from '../../registry/boardTemplates';
import { BoardScope } from '../../types/dashboard.types';

interface AskXimonContextValue {
	widgetName: string;
	scope: BoardScope;
}

const AskXimonContext = createContext<AskXimonContextValue | null>(null);

interface AskXimonProviderProps extends AskXimonContextValue {
	children: ReactNode;
}

/** Lets a widget's cards offer "Preguntar a XIMON" about themselves (only on a saved board, not while editing). */
export function AskXimonProvider({ widgetName, scope, children }: AskXimonProviderProps) {
	return <AskXimonContext.Provider value={{ widgetName, scope }}>{children}</AskXimonContext.Provider>;
}

function buildPrompt(subject: string, { widgetName, scope }: AskXimonContextValue): string {
	const batchType = BATCH_TYPE_SCOPE_OPTIONS.find((o) => o.value === scope.batchTypeCode)?.label;
	const about = subject === widgetName ? `«${subject}»` : `«${subject}» (${widgetName})`;
	const context = [`campaña ${scope.campaign}`, batchType].filter(Boolean).join(', ');

	return `Sobre ${about} del dashboard, ${context}: `;
}

interface AskXimonActionProps {
	/** What the question is about: the card's title or the KPI's label. */
	subject?: string;
}

/** Sparkle button that opens XIMON in a new tab with a question about this card already started. */
export function AskXimonAction({ subject }: AskXimonActionProps) {
	const context = useContext(AskXimonContext);
	const navigate = useNavigate();

	if (!context) return null;

	const about = subject || context.widgetName;
	const state: XimonPromptNavigationState = { prompt: buildPrompt(about, context) };

	return (
		<Tooltip title="Preguntar a XIMON">
			<IconButton
				size="small"
				className="ximon-ask"
				aria-label={`Preguntar a XIMON sobre ${about}`}
				onClick={() => navigate(XIMON_ROUTE, { state })}
				sx={{ width: 28, height: 28, borderRadius: '6px', color: 'primary.main', flexShrink: 0 }}
			>
				<FuseSvgIcon size={15}>lucide:sparkles</FuseSvgIcon>
			</IconButton>
		</Tooltip>
	);
}
