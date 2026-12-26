import type { BirthOrder, BirthResult } from '@/core/birth-orders/domain/entities/BirthOrder';
import type { WeaningResult } from '@/core/weaning-orders/domain/entities/WeaningOrder';
import type { Lser01SuccessResult } from '../entities/TroopSheet';
import type { toDest01Payload } from '../rules/dest01Sheet';
import type { toIng01Payload } from '../rules/ing01Sheet';
import type { toLser01Payload } from '../rules/lser01Sheet';
import type { toPar01Payload } from '../rules/par01Sheet';
import type { toTor01Payload } from '../rules/tor01Sheet';

/**
 * Confirms the sheets reviewed on screen. Each one is saved all or nothing; when it is not, every
 * call throws SheetNotSavedError.
 */
export interface IScannedSheetRepository {
	/** The result is the same one executing a weaning order from the screen answers with. */
	confirmDest01(sheet: ReturnType<typeof toDest01Payload>): Promise<WeaningResult>;
	confirmPar01(sheet: ReturnType<typeof toPar01Payload>): Promise<BirthResult>;
	/** The order of the sheet's calving season, opened if needed. Registers nothing. */
	obtainPar01Order(sheet: ReturnType<typeof toPar01Payload>): Promise<BirthOrder>;
	confirmLser01(sheet: ReturnType<typeof toLser01Payload>): Promise<Lser01SuccessResult>;
	confirmIng01(sheet: ReturnType<typeof toIng01Payload>): Promise<unknown>;
	confirmTor01(sheet: ReturnType<typeof toTor01Payload>): Promise<unknown>;
}
