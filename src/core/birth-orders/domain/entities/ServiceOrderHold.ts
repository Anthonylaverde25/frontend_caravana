/** The service order that keeps a pregnant female out of the calving season until it closes. */
export interface ServiceOrderHold {
	orderId: number;
	code: string;
}

/** The females an open service order keeps out of the calving season, by order. */
export interface ServiceHeldOrder extends ServiceOrderHold {
	count: number;
}
