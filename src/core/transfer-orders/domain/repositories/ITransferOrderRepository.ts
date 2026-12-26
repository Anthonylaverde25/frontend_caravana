import type { WeaningType } from '@/core/weaning-orders/domain/entities/WeaningType';
import type {
	EmitTransferOrderPayload,
	RegisterTransferPayload,
	RegisterTransferResult,
	TransferOrder
} from '../entities/TransferOrder';

export interface ITransferOrderRepository {
	/**
	 * Writes a movement that already happened: its order is born executed. Throws
	 * MotherCalfSeparationError when it needs the kind of weaning, TransferRejectedError when refused.
	 */
	register(movement: RegisterTransferPayload, weaningType?: WeaningType): Promise<RegisterTransferResult>;

	/** Creates every order or none. Throws TransferRejectedError. */
	createAll(orders: EmitTransferOrderPayload[]): Promise<TransferOrder[]>;
}
