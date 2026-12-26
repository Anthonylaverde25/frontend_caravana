import type { CalfDraft, WeaningDeclaration } from '../entities/WeaningDeclaration';
import type {
	EmitWeaningOrderPayload,
	ExecuteWeaningOrderBody,
	RegisterWeaningPayload,
	WeaningDestinationPayload
} from '../entities/WeaningOrder';
import { activeDestinations, destinationSignature } from './destinations';

export const emptyCalf = (): CalfDraft => ({
	destinationKey: null,
	category: null,
	weight: '',
	notWeighed: false,
	observations: ''
});

const destinationsOf = (declaration: WeaningDeclaration): WeaningDestinationPayload[] =>
	activeDestinations(declaration).map((d) => ({
		key: d.key,
		label: d.kind === 'new' ? d.name.trim() : '',
		target_batch_id: d.kind === 'existing' ? d.batchId : null,
		new_batch_name: d.kind === 'new' ? d.name.trim() : null,
		is_confined: d.kind === 'new' ? d.isConfined : null,
		stays_in_place: d.kind === 'stay'
	}));

const animalOf = (declaration: WeaningDeclaration, id: number): EmitWeaningOrderPayload['animals'][number] => {
	const calf = declaration.calves[id] ?? emptyCalf();
	const category = declaration.categoryMode === 'DECLARED' ? calf.category : null;

	return {
		caravan_id: id,
		destination_key:
			declaration.destinationMode === 'single'
				? (activeDestinations(declaration)[0]?.key ?? null)
				: calf.destinationKey,
		target_category_id: category?.categoryId ?? null,
		target_subcategory_id: category?.subcategoryId ?? null
	};
};

/** What the chute measured of one calf: a typed weight wins over "Se pesa después". */
const measuresOf = ({ weight, notWeighed, observations }: CalfDraft) => {
	const typed = weight.trim().replace(',', '.');

	return {
		weight: typed !== '' ? Number(typed) : null,
		not_weighed: typed === '' && notWeighed,
		observations: observations.trim() || null
	};
};

const planOf = (declaration: WeaningDeclaration): Omit<EmitWeaningOrderPayload, 'issue'> => {
	const { header } = declaration;

	return {
		destination_mode: declaration.destinationMode,
		category_mode: declaration.categoryMode,
		weaning_date: header.weaningDate,
		weaning_type: header.weaningType || null,
		employee_id: header.employeeId,
		responsable: header.employeeId != null ? null : header.responsable.trim() || null,
		observations: header.observations.trim() || null,
		destinations: destinationsOf(declaration),
		animals: declaration.calfIds.map((id) => animalOf(declaration, id))
	};
};

export const orderPayloadOf = (declaration: WeaningDeclaration, issue: boolean): EmitWeaningOrderPayload => ({
	...planOf(declaration),
	issue
});

export const registerPayloadOf = (declaration: WeaningDeclaration): RegisterWeaningPayload => ({
	...planOf(declaration),
	completed_by_employee_id: declaration.header.completedByEmployeeId,
	animals: declaration.calfIds.map((id) => ({
		...animalOf(declaration, id),
		...measuresOf(declaration.calves[id] ?? emptyCalf())
	})),
	weighing_incident: declaration.weighingIncident
});

/**
 * "Registrar destetadas": the execution of the source order with these calves. Where they went and
 * how travel only when they differ from the plan; the rest is what the order already says.
 */
export const executeBodyOf = (declaration: WeaningDeclaration): ExecuteWeaningOrderBody => {
	const { sourceOrder, header, destinationMode, calfIds } = declaration;
	const register = registerPayloadOf(declaration);
	const redeclared =
		sourceOrder !== null &&
		destinationSignature(destinationMode, activeDestinations(declaration)) !== sourceOrder.plannedDestinations;
	const typeChanged = sourceOrder !== null && header.weaningType !== sourceOrder.plannedType;

	return {
		weaning_date: header.weaningDate,
		completed_by_employee_id: header.completedByEmployeeId,
		caravan_ids: calfIds,
		...(typeChanged ? { weaning_type: header.weaningType || null } : {}),
		...(redeclared ? { destinations: register.destinations } : {}),
		animals: register.animals.map((animal) => ({
			caravan_id: animal.caravan_id,
			destination_key: redeclared ? animal.destination_key : null,
			weight: animal.weight,
			not_weighed: animal.not_weighed,
			observations: animal.observations,
			category_id: animal.target_category_id,
			subcategory_id: animal.target_subcategory_id
		})),
		weighing_incident: declaration.weighingIncident
	};
};
