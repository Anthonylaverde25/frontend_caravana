import type {
	CommonAncestor,
	PedigreeAncestorNode,
	PedigreeAnimal,
	PedigreeResponse,
} from '@/core/genetics';

export interface TraceTarget {
	nodeKey: string;
	nodeType: 'CARAVAN' | 'SEMEN_SIRE';
	id: number | null;
	label: string;
	category: string | null;
	breed: string | null;
}

export function getAncestorKey(node: {
	node_type: string;
	id: number | null;
	semen_sire_id: number | null;
}): string | null {
	if (node.node_type === 'CARAVAN' && node.id != null) {
		return `caravan:${node.id}`;
	}
	if (node.node_type === 'SEMEN_SIRE' && node.semen_sire_id != null) {
		return `sire:${node.semen_sire_id}`;
	}
	return null;
}

export function indexAncestorsByPosition(
	ancestors: PedigreeAncestorNode[]
): Map<string, PedigreeAncestorNode> {
	const map = new Map<string, PedigreeAncestorNode>();
	ancestors.forEach((node) => {
		map.set(node.position, node);
	});
	return map;
}

export function buildCommonAncestorKeySet(commonAncestors: CommonAncestor[]): Set<string> {
	const keys = new Set<string>();
	commonAncestors.forEach((ca) => {
		const key = getAncestorKey(ca);
		if (key) keys.add(key);
	});
	return keys;
}

export interface TracePathStep {
	key: string;
	label: string;
	roleLabel: string;
}

function positionToRoleLabel(position: string): string {
	if (position === 'S') return 'Padre (1ª Gen)';
	if (position === 'D') return 'Madre (1ª Gen)';
	if (position.length === 2) return 'Abuelo/a (2ª Gen)';
	if (position.length === 3) return 'Bisabuelo/a (3ª Gen)';
	return `${position.length}ª Gen`;
}

/**
 * Finds all paths from the subject animal (`pedigree.animal`) to a target ancestor
 * across the loaded `pedigree.ancestors` list, grouped by paternal ('PATERNAL') and maternal ('MATERNAL') branches.
 */
export function findPathsToAncestor(
	pedigree: PedigreeResponse,
	targetKey: string
): { paternal: TracePathStep[][]; maternal: TracePathStep[][] } {
	const paternal: TracePathStep[][] = [];
	const maternal: TracePathStep[][] = [];

	const byPosition = indexAncestorsByPosition(pedigree.ancestors);
	const subjectStep: TracePathStep = {
		key: `caravan:${pedigree.animal.id}`,
		label: pedigree.animal.identification
			? `#${pedigree.animal.identification}`
			: pedigree.animal.label,
		roleLabel: 'Animal evaluado',
	};

	const matchingNodes = pedigree.ancestors.filter((node) => getAncestorKey(node) === targetKey);

	matchingNodes.forEach((match) => {
		const chain: PedigreeAncestorNode[] = [];
		let cursor: PedigreeAncestorNode | undefined = match;
		const guard = new Set<string>();

		while (cursor && !guard.has(cursor.position)) {
			guard.add(cursor.position);
			chain.unshift(cursor);
			cursor = cursor.parent_position ? byPosition.get(cursor.parent_position) : undefined;
		}

		const steps: TracePathStep[] = [
			subjectStep,
			...chain.map((node, idx) => ({
				key: `${node.position}-${getAncestorKey(node) ?? idx}`,
				label: node.identification ? `#${node.identification}` : node.label || 'Desconocido',
				roleLabel: idx === chain.length - 1 ? 'Ancestro común' : positionToRoleLabel(node.position),
			})),
		];

		if (match.line === 'PATERNAL') {
			paternal.push(steps);
		} else {
			maternal.push(steps);
		}
	});

	return { paternal, maternal };
}

export function traceTargetFromAncestor(node: PedigreeAncestorNode): TraceTarget | null {
	const key = getAncestorKey(node);
	if (!key) return null;
	return {
		nodeKey: key,
		nodeType: node.node_type === 'SEMEN_SIRE' ? 'SEMEN_SIRE' : 'CARAVAN',
		id: node.id,
		label: node.identification ? `#${node.identification}` : node.label || 'Desconocido',
		category: node.category,
		breed: node.breed,
	};
}

export function traceTargetFromCommonAncestor(ca: CommonAncestor): TraceTarget | null {
	const key = getAncestorKey(ca);
	if (!key) return null;
	return {
		nodeKey: key,
		nodeType: ca.node_type,
		id: ca.id,
		label: ca.identification ? `#${ca.identification}` : ca.label,
		category: ca.node_type === 'SEMEN_SIRE' ? 'Toro de semen' : null,
		breed: null,
	};
}

export function formatSubjectTitle(animal: PedigreeAnimal): string {
	return animal.identification ? `#${animal.identification}` : animal.label;
}
