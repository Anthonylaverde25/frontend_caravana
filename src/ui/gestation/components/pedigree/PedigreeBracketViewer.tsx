import { useEffect, useMemo, useRef, useState } from 'react';
import { Box, useTheme } from '@mui/material';
import type { DescendantsResponse, PedigreeResponse } from '@/core/genetics';
import BracketBloodlineAndScalePanel from './bracket/BracketBloodlineAndScalePanel';
import BracketDiagnosticBanner from './bracket/BracketDiagnosticBanner';
import BracketOffspringPanel from './bracket/BracketOffspringPanel';
import BracketToolbar from './bracket/BracketToolbar';
import BracketTraceDrawer from './bracket/BracketTraceDrawer';
import BracketTreeGrid from './bracket/BracketTreeGrid';
import { buildCommonAncestorKeySet, type TraceTarget } from './bracket/bracketTreeModel';

interface PedigreeBracketViewerProps {
	pedigree: PedigreeResponse;
	descendantsData?: DescendantsResponse;
	isLoadingDescendants?: boolean;
	onSelectCaravan: (caravanId: number) => void;
	onOpenMatingAdvisor: () => void;
	onViewInGraph?: (caravanId: number) => void;
}

export default function PedigreeBracketViewer({
	pedigree,
	descendantsData,
	isLoadingDescendants = false,
	onSelectCaravan,
	onOpenMatingAdvisor,
	onViewInGraph,
}: PedigreeBracketViewerProps) {
	const theme = useTheme();
	const isDark = theme.palette.mode === 'dark';
	const containerRef = useRef<HTMLDivElement>(null);

	const [orientation, setOrientation] = useState<'horizontal' | 'vertical'>('horizontal');
	const [isFullscreen, setIsFullscreen] = useState(false);
	const [traceTarget, setTraceTarget] = useState<TraceTarget | null>(null);

	useEffect(() => {
		const handleKeyDown = (e: KeyboardEvent) => {
			if (e.key === 'Escape' && isFullscreen) {
				setIsFullscreen(false);
			}
		};
		window.addEventListener('keydown', handleKeyDown);
		return () => window.removeEventListener('keydown', handleKeyDown);
	}, [isFullscreen]);

	const commonAncestorKeys = useMemo(
		() => buildCommonAncestorKeySet(pedigree.inbreeding.common_ancestors),
		[pedigree.inbreeding.common_ancestors]
	);

	return (
		<Box
			ref={containerRef}
			sx={
				isFullscreen
					? {
							position: 'fixed',
							top: 0,
							left: 0,
							right: 0,
							bottom: 0,
							zIndex: 1300,
							bgcolor: isDark ? 'background.default' : '#f8fafc',
							p: 3,
							overflow: 'auto',
						}
					: { width: '100%' }
			}
		>
			<BracketToolbar
				currentAnimal={pedigree.animal}
				orientation={orientation}
				onChangeOrientation={setOrientation}
				isFullscreen={isFullscreen}
				onToggleFullscreen={() => setIsFullscreen((prev) => !prev)}
				onSelectCaravan={onSelectCaravan}
				onOpenMatingAdvisor={onOpenMatingAdvisor}
				onViewInGraph={onViewInGraph}
			/>

			<BracketDiagnosticBanner
				pedigree={pedigree}
				onSelectCaravan={onSelectCaravan}
			/>

			<BracketTreeGrid
				pedigree={pedigree}
				orientation={orientation}
				commonAncestorKeys={commonAncestorKeys}
				onSelectCaravan={onSelectCaravan}
				onTraceAncestor={setTraceTarget}
			/>

			<BracketBloodlineAndScalePanel
				pedigree={pedigree}
				onTraceAncestor={setTraceTarget}
				onSelectCaravan={onSelectCaravan}
			/>

			<BracketOffspringPanel
				animal={pedigree.animal}
				descendantsData={descendantsData}
				isLoading={isLoadingDescendants}
				onSelectCaravan={onSelectCaravan}
			/>

			<BracketTraceDrawer
				pedigree={pedigree}
				traceTarget={traceTarget}
				onClose={() => setTraceTarget(null)}
				onSelectCaravan={onSelectCaravan}
			/>
		</Box>
	);
}
