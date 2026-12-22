export interface CaravanMovement {
  id: number;
  identification?: string;
  renspa: string;
  type: 'ORIGIN' | 'ENTRY' | 'EXIT' | 'TRANSFER' | 'TRANSFER_VOID' | 'SALE' | 'SALE_VOID' | 'DEATH';
  movementDate: string;
  observations?: string;
}
