import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router';
import {
	Background,
	BackgroundVariant,
	Controls,
	type Edge,
	MarkerType,
	MiniMap,
	type Node,
	Position,
	ReactFlow,
	ReactFlowProvider,
	useEdgesState,
	useNodesState,
	useReactFlow,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import dagre from '@dagrejs/dagre';
import {
	Autocomplete,
	Box,
	Button,
	Chip,
	CircularProgress,
	Dialog,
	DialogActions,
	DialogContent,
	DialogTitle,
	Divider,
	IconButton,
	Paper,
	Stack,
	TextField,
	Tooltip,
	Typography,
	useTheme,
} from '@mui/material';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import { formatInbreedingBadge } from '@/core/genetics';
import { useCaravansSummary } from '@/features/caravans/hooks/useCaravansSummary';
import { useDescendants, usePedigree } from '@/features/genetics/hooks';
import { formatNodeTag, getRiskPalette, getVitalStatusBadge } from './pedigreeRiskTheme';
import CattleNode, { type CattleNodeData } from './react-flow/CattleNode';

const nodeTypes = { cattleNode: CattleNode };
const NODE_WIDTH = 248;
const NODE_HEIGHT = 104;

function getLayoutedElements(nodes: Node[], edges: Edge[], direction: 'TB' | 'LR') {
	const g = new dagre.graphlib.Graph();
	g.setDefaultEdgeLabel(() => ({}));
	const isHorizontal = direction === 'LR';
	g.setGraph({ rankdir: direction, nodesep: isHorizontal ? 45 : 60, ranksep: 90 });

	nodes.forEach((n) => g.setNode(n.id, { width: NODE_WIDTH, height: NODE_HEIGHT }));
	edges.forEach((e) => g.setEdge(e.source, e.target));
	dagre.layout(g);

	return {
		nodes: nodes.map((n) => {
			const pos = g.node(n.id);
			return {
				...n,
				targetPosition: isHorizontal ? Position.Left : Position.Top,
				sourcePosition: isHorizontal ? Position.Right : Position.Bottom,
				position: { x: pos.x - NODE_WIDTH / 2, y: pos.y - NODE_HEIGHT / 2 },
			};
		}),
		edges,
	};
}

interface PedigreeFlowViewerProps {
	focusedCaravanId: number | null;
	onChangeFocusedCaravanId: (id: number) => void;
	onOpenMatingAdvisor: (id?: number, sex?: 'M' | 'H' | null) => void;
}

function FlowContent({ focusedCaravanId, onChangeFocusedCaravanId, onOpenMatingAdvisor }: PedigreeFlowViewerProps) {
	const theme = useTheme();
	const isDark = theme.palette.mode === 'dark';
	const navigate = useNavigate();
	const { fitView } = useReactFlow();

	const [direction, setDirection] = useState<'TB' | 'LR'>('TB');
	const [searchInput, setSearchInput] = useState('');
	const [clickedNode, setClickedNode] = useState<CattleNodeData | null>(null);

	const { data: summaryPage, isFetching: isSearching } = useCaravansSummary({ scope: 'all', search: searchInput, perPage: 25 });
	const { data: pedigree, isLoading: isLoadingPedigree } = usePedigree(focusedCaravanId, 4);
	const { data: descendantsData } = useDescendants(focusedCaravanId, 2);

	const searchOptions = useMemo(() => {
		const list = (summaryPage?.data ?? []).map((c) => ({
			id: c.id,
			label: `${c.identification ? `#${c.identification}` : c.label} — ${c.category || 'Bovino'} (${c.sex === 'M' ? 'Macho' : 'Hembra'})`,
		}));
		if (pedigree && !list.some((o) => o.id === pedigree.animal.id)) {
			list.unshift({
				id: pedigree.animal.id,
				label: `${formatNodeTag(pedigree.animal.identification, pedigree.animal.label)} — ${pedigree.animal.category || 'Bovino'} (${pedigree.animal.sex === 'M' ? 'Macho' : 'Hembra'})`,
			});
		}
		return list;
	}, [summaryPage?.data, pedigree]);

	const { nodes: initialNodes, edges: initialEdges } = useMemo(() => {
		if (!pedigree) return { nodes: [], edges: [] };

		const nodesMap = new Map<string, Node>();
		const edgesList: Edge[] = [];
		const edgeKeys = new Set<string>();

		const subjectKey = `caravan:${pedigree.animal.id}`;
		nodesMap.set(subjectKey, {
			id: subjectKey,
			type: 'cattleNode',
			position: { x: 0, y: 0 },
			data: {
				nodeKey: subjectKey,
				nodeType: 'CARAVAN',
				id: pedigree.animal.id,
				identification: pedigree.animal.identification,
				label: pedigree.animal.label,
				sex: pedigree.animal.sex,
				category: pedigree.animal.category,
				breed: pedigree.animal.breed,
				batchName: pedigree.animal.batch_name,
				status: pedigree.animal.status,
				fx: pedigree.inbreeding.f,
				fxRisk: pedigree.inbreeding.risk,
				fMin: pedigree.pending_paternity?.f_min ?? null,
				fMax: pedigree.pending_paternity?.f_max ?? null,
				completeness5g: pedigree.completeness.index_5g,
				isRoot: true,
				onOpenMatingAdvisor: (id, sex) => onOpenMatingAdvisor(id, sex),
			} satisfies CattleNodeData,
		});

		const posToNodeKey = new Map<string, string>();
		pedigree.ancestors.forEach((anc) => {
			if (anc.is_unknown || anc.node_type === 'UNKNOWN') return;
			const key = anc.node_type === 'SEMEN_SIRE' ? `sire:${anc.semen_sire_id}` : `caravan:${anc.id}`;
			posToNodeKey.set(anc.position, key);

			if (!nodesMap.has(key)) {
				nodesMap.set(key, {
					id: key,
					type: 'cattleNode',
					position: { x: 0, y: 0 },
					data: {
						nodeKey: key,
						nodeType: anc.node_type === 'SEMEN_SIRE' ? 'SEMEN_SIRE' : 'CARAVAN',
						id: anc.id,
						semenSireId: anc.semen_sire_id,
						identification: anc.identification,
						label: anc.label || 'Desconocido',
						sex: anc.sex,
						category: anc.category,
						breed: anc.breed,
						batchName: anc.batch_name,
						status: anc.status,
						fx: null,
						fxRisk: 'UNKNOWN',
						studName: anc.stud_name,
						registryCode: anc.registry_code,
						onOpenMatingAdvisor: anc.node_type === 'CARAVAN' ? (id, sex) => onOpenMatingAdvisor(id, sex) : undefined,
					} satisfies CattleNodeData,
				});
			}
		});

		const addEdge = (source: string, target: string, isMaleLine: boolean, label: string) => {
			const eid = `${source}->${target}`;
			if (edgeKeys.has(eid) || !nodesMap.has(source) || !nodesMap.has(target)) return;
			edgeKeys.add(eid);
			const color = isMaleLine ? '#0284c7' : '#db2777';
			edgesList.push({
				id: eid,
				source,
				target,
				type: 'smoothstep',
				style: { stroke: color, strokeWidth: 2.2 },
				markerEnd: { type: MarkerType.ArrowClosed, width: 15, height: 15, color },
				label,
				labelStyle: { fontSize: '10px', fontWeight: 800, fill: color },
				labelBgStyle: { fill: isDark ? '#0f172a' : '#ffffff', fillOpacity: 0.9, stroke: color, strokeWidth: 1, borderRadius: 4 },
			});
		};

		pedigree.ancestors.forEach((anc) => {
			const sourceKey = posToNodeKey.get(anc.position);
			if (!sourceKey) return;
			const targetKey = anc.parent_position ? posToNodeKey.get(anc.parent_position) : subjectKey;
			if (!targetKey) return;
			const isMaleEdge = anc.position.endsWith('S');
			addEdge(sourceKey, targetKey, isMaleEdge, isMaleEdge ? 'Padre ♂' : 'Madre ♀');
		});

		(descendantsData?.descendants ?? []).forEach((desc) => {
			const childKey = `caravan:${desc.id}`;
			if (!nodesMap.has(childKey)) {
				nodesMap.set(childKey, {
					id: childKey,
					type: 'cattleNode',
					position: { x: 0, y: 0 },
					data: {
						nodeKey: childKey,
						nodeType: 'CARAVAN',
						id: desc.id,
						identification: desc.identification,
						label: desc.label,
						sex: desc.sex,
						category: desc.category,
						breed: desc.breed,
						batchName: desc.batch_name,
						status: desc.status,
						fx: desc.inbreeding.f,
						fxRisk: desc.inbreeding.risk,
						onOpenMatingAdvisor: (id, sex) => onOpenMatingAdvisor(id, sex),
					} satisfies CattleNodeData,
				});
			}
			const parentKey = `caravan:${desc.parent_in_tree_id}`;
			const parentIsMale = desc.parent_in_tree_id === pedigree.animal.id ? pedigree.animal.sex === 'M' : true;
			addEdge(parentKey, childKey, parentIsMale, 'Cría');
		});

		return getLayoutedElements(Array.from(nodesMap.values()), edgesList, direction);
	}, [pedigree, descendantsData, direction, isDark, onOpenMatingAdvisor]);

	const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
	const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);

	useEffect(() => {
		setNodes(initialNodes);
		setEdges(initialEdges);
		const t = setTimeout(() => fitView({ padding: 0.2, duration: 500 }), 60);
		return () => clearTimeout(t);
	}, [initialNodes, initialEdges, fitView, setNodes, setEdges]);

	const onNodeClick = useCallback((_: React.MouseEvent, node: Node) => {
		setClickedNode(node.data as unknown as CattleNodeData);
	}, []);

	const clickedVital = clickedNode && clickedNode.nodeType === 'CARAVAN' ? getVitalStatusBadge(clickedNode.status) : null;
	const clickedPalette = clickedNode ? getRiskPalette(clickedNode.fxRisk, isDark) : null;

	return (
		<Box sx={{ width: '100%' }}>
			<Paper elevation={0} variant="outlined" sx={{ p: 2, mb: 2, borderRadius: '8px', bgcolor: isDark ? 'rgba(255,255,255,0.02)' : '#f8fafc' }}>
				<Stack direction={{ xs: 'column', md: 'row' }} spacing={2} justifyContent="space-between" alignItems={{ xs: 'stretch', md: 'center' }}>
					<Box sx={{ flex: 1, minWidth: { xs: '100%', md: 340 } }}>
						<Typography variant="caption" sx={{ fontWeight: 700, mb: 0.5, color: 'text.secondary', display: 'block', textTransform: 'uppercase', fontSize: '0.7rem' }}>
							Enfocar Animal en el Grafo (4G Ascendencia + 2G Descendencia)
						</Typography>
						<Autocomplete
							size="small"
							loading={isSearching}
							options={searchOptions}
							value={searchOptions.find((o) => o.id === focusedCaravanId) ?? null}
							inputValue={searchInput}
							onInputChange={(_, val, reason) => {
								if (reason === 'input' || reason === 'clear') setSearchInput(val);
							}}
							onChange={(_, val) => {
								if (val) {
									onChangeFocusedCaravanId(val.id);
									setSearchInput('');
								}
							}}
							isOptionEqualToValue={(opt, val) => opt.id === val.id}
							renderInput={(params) => <TextField {...params} placeholder="Buscar caravana o cría sin etiqueta..." />}
						/>
					</Box>

					<Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" useFlexGap>
						<Button
							variant="outlined"
							size="small"
							startIcon={<FuseSvgIcon size={18}>heroicons-outline:arrows-up-down</FuseSvgIcon>}
							onClick={() => setDirection((prev) => (prev === 'TB' ? 'LR' : 'TB'))}
							sx={{ textTransform: 'none', fontWeight: 700 }}
						>
							{direction === 'TB' ? 'Vertical' : 'Horizontal'}
						</Button>
						<Button
							variant="outlined"
							size="small"
							startIcon={<FuseSvgIcon size={18}>heroicons-outline:arrows-pointing-out</FuseSvgIcon>}
							onClick={() => fitView({ padding: 0.2, duration: 500 })}
							sx={{ textTransform: 'none', fontWeight: 700 }}
						>
							Ajustar (Fit)
						</Button>
						<Button
							variant="contained"
							color="warning"
							size="small"
							startIcon={<FuseSvgIcon size={18}>heroicons-outline:sparkles</FuseSvgIcon>}
							onClick={() => onOpenMatingAdvisor(pedigree?.animal.id, pedigree?.animal.sex)}
							sx={{ textTransform: 'none', fontWeight: 800 }}
						>
							Simular Cruza
						</Button>
					</Stack>
				</Stack>
			</Paper>

			<Paper elevation={0} variant="outlined" sx={{ height: 640, borderRadius: '8px', overflow: 'hidden', bgcolor: isDark ? '#090d16' : '#f8fafc', position: 'relative' }}>
				{isLoadingPedigree ? (
					<Box sx={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 1.5 }}>
						<CircularProgress size={28} />
						<Typography variant="body2" color="text.secondary">Construyendo grafo genealógico...</Typography>
					</Box>
				) : (
					<ReactFlow nodes={nodes} edges={edges} onNodesChange={onNodesChange} onEdgesChange={onEdgesChange} onNodeClick={onNodeClick} nodeTypes={nodeTypes} fitView minZoom={0.2} maxZoom={2}>
						<Background variant={BackgroundVariant.Dots} gap={20} size={1.5} color={isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)'} />
						<Controls />
						<MiniMap
							nodeStrokeColor={(n) => ((n.data as unknown as CattleNodeData)?.sex === 'M' ? '#0284c7' : '#db2777')}
							nodeColor={(n) => ((n.data as unknown as CattleNodeData)?.sex === 'M' ? '#e0f2fe' : '#fce7f3')}
							nodeBorderRadius={4}
							style={{ background: isDark ? '#1e293b' : '#ffffff', border: `1px solid ${theme.palette.divider}`, borderRadius: 8 }}
						/>
					</ReactFlow>
				)}
			</Paper>

			<Dialog
				open={Boolean(clickedNode)}
				onClose={() => setClickedNode(null)}
				maxWidth="xs"
				fullWidth
				PaperProps={{ sx: { borderRadius: '8px', boxShadow: 1, bgcolor: 'background.paper' } }}
			>
				{clickedNode && (
					<>
						<DialogTitle sx={{ p: 2, px: 3, display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: 1, borderColor: 'divider' }}>
							<Box>
								<Typography variant="h6" sx={{ fontSize: '1.1rem', fontWeight: 600, fontFamily: 'monospace' }}>
									{formatNodeTag(clickedNode.identification, clickedNode.label)}
								</Typography>
								<Typography variant="caption" color="text.secondary">
									{clickedNode.nodeType === 'SEMEN_SIRE' ? `${clickedNode.studName || 'Semen externo'}` : `${clickedNode.category || 'Bovino'} • ${clickedNode.breed || 'Sin raza'}`}
								</Typography>
							</Box>
							<IconButton onClick={() => setClickedNode(null)} sx={{ color: 'primary.main' }}>
								<FuseSvgIcon size={20}>heroicons-outline:x-mark</FuseSvgIcon>
							</IconButton>
						</DialogTitle>
						<DialogContent sx={{ p: 3 }}>
							<Stack spacing={1.5}>
								{clickedVital && (
									<Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
										<Typography variant="body2" color="text.secondary">Estado vital:</Typography>
										<Chip size="small" label={clickedVital.label} color={clickedVital.color} />
									</Box>
								)}
								{clickedNode.nodeType === 'CARAVAN' && clickedPalette && (
									<Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
										<Typography variant="body2" color="text.secondary">Consanguinidad (Fx):</Typography>
										<Chip
											size="small"
											label={formatInbreedingBadge(clickedNode.fx, clickedNode.fxRisk, clickedNode.fMin, clickedNode.fMax)}
											sx={{ fontWeight: 700, bgcolor: clickedPalette.bg, color: clickedPalette.text, border: '1px solid', borderColor: clickedPalette.border }}
										/>
									</Box>
								)}
								{clickedNode.batchName && (
									<Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
										<Typography variant="body2" color="text.secondary">Lote:</Typography>
										<Typography variant="body2" sx={{ fontWeight: 600 }}>{clickedNode.batchName}</Typography>
									</Box>
								)}
							</Stack>
						</DialogContent>
						<Divider />
						<DialogActions sx={{ p: 2, px: 3, bgcolor: 'background.default', justifyContent: 'space-between' }}>
							{clickedNode.nodeType === 'CARAVAN' && clickedNode.id !== null ? (
								<>
									<Button
										size="small"
										onClick={() => {
											onChangeFocusedCaravanId(clickedNode.id!);
											setClickedNode(null);
										}}
										sx={{ textTransform: 'none', fontWeight: 600 }}
									>
										Centrar aquí
									</Button>
									<Stack direction="row" spacing={1}>
										<Button
											size="small"
											variant="outlined"
											onClick={() => navigate(`/gestation/pedigree/${clickedNode.id}`)}
											sx={{ textTransform: 'none', fontWeight: 600 }}
										>
											Ficha 3G
										</Button>
										<Button
											size="small"
											variant="contained"
											color="warning"
											onClick={() => {
												const id = clickedNode.id!;
												const sex = clickedNode.sex;
												setClickedNode(null);
												onOpenMatingAdvisor(id, sex);
											}}
											sx={{ textTransform: 'none', fontWeight: 700, boxShadow: 'none' }}
										>
											Simular Cruza
										</Button>
									</Stack>
								</>
							) : (
								<Button variant="contained" onClick={() => setClickedNode(null)} sx={{ ml: 'auto', textTransform: 'none', fontWeight: 700 }}>
									Cerrar
								</Button>
							)}
						</DialogActions>
					</>
				)}
			</Dialog>
		</Box>
	);
}

export default function PedigreeFlowViewer(props: PedigreeFlowViewerProps) {
	return (
		<ReactFlowProvider>
			<FlowContent {...props} />
		</ReactFlowProvider>
	);
}
