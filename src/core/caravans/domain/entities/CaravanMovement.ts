export interface CaravanMovement {
  id: number;
  identification?: string;
  renspa: string;
  type: 'ORIGIN' | 'ENTRY' | 'EXIT' | 'TRANSFER' | 'SALE' | 'SALE_VOID' | 'DEATH';
  movementDate: string;
  observations?: string;
}
