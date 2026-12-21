/** Hectares with two decimals, as the outline measures them. */
export const hectares = (value: number): string =>
	`${value.toLocaleString('es-AR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ha`;
