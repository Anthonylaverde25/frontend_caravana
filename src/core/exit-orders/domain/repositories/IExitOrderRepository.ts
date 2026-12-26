import type { ExitOrder, ExitSaleVoidPreview } from '../entities/ExitOrder';
import type {
	CloseExitOrderPayload,
	ExecuteExitOrderPayload,
	ExitDtePayload,
	ExitLineDeathPayload,
	IssueExitOrderPayload,
	RegisterExitPayload,
	VoidExitSalePayload
} from '../entities/ExitOrderPayloads';

/** Every call rejects with `ExitOrderRejectedError`. */
export interface IExitOrderRepository {
	/** Commits the animals to the buyer until the load. */
	issue(order: IssueExitOrderPayload): Promise<ExitOrder>;
	/** Replaces an issued order nothing left with yet. */
	update(orderId: number, order: IssueExitOrderPayload): Promise<ExitOrder>;
	/** One load of an issued order. */
	execute(orderId: number, load: ExecuteExitOrderPayload): Promise<ExitOrder>;
	/** A sale that already happened: the order is born executed. */
	register(sale: RegisterExitPayload): Promise<ExitOrder>;
	close(orderId: number, closing: CloseExitOrderPayload): Promise<ExitOrder>;
	assign(orderId: number, employeeId: number | null): Promise<ExitOrder>;
	recordWhatsAppNotice(orderId: number, employeeId: number): Promise<ExitOrder>;
	cancel(orderId: number, reason: string): Promise<ExitOrder>;
	/** What voiding the sale would undo. */
	voidPreview(orderId: number): Promise<ExitSaleVoidPreview>;
	/** The animals that left go back as if they had never left. */
	voidSale(orderId: number, voiding: VoidExitSalePayload): Promise<ExitOrder>;
	addDte(orderId: number, dte: ExitDtePayload): Promise<ExitOrder>;
	removeDte(orderId: number, dteId: number): Promise<void>;
	/** The death of an animal still pending: it leaves the roll and goes to the death batch. */
	registerDeath(orderId: number, caravanId: number, death: ExitLineDeathPayload): Promise<ExitOrder>;
}
