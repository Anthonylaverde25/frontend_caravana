export interface BirthOrderHeader {
	periodStart: string;
	periodEnd: string;
	employeeId: number | null;
	responsable: string;
	observations: string;
}

/**
 * What was declared for an order before saving it: its females and its window. A draft being edited
 * carries its id and code. It travels from the start dialog to the confirmation and back.
 */
export interface BirthOrderStart {
	orderId: number | null;
	orderCode: string | null;
	motherIds: number[];
	header: BirthOrderHeader;
	/** Coming from Monitoreo Gestacional: the batch whose pregnant females start chosen. */
	batchId?: number | null;
}

export const emptyBirthHeader = (): BirthOrderHeader => ({
	periodStart: '',
	periodEnd: '',
	employeeId: null,
	responsable: '',
	observations: ''
});
