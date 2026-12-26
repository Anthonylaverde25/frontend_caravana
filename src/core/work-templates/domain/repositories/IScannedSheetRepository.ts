import type { BirthOrder, BirthResult } from '@/core/birth-orders/domain/entities/BirthOrder';
import type { TransferOrder } from '@/core/transfer-orders/domain/entities/TransferOrder';
import type { WeaningResult } from '@/core/weaning-orders/domain/entities/WeaningOrder';
import type { WeaningType } from '@/core/weaning-orders/domain/entities/WeaningType';
import type { Cact01SourceResolution, Cact01SuccessResult } from '../entities/Cact01Sheet';
import type { SheetReading } from '../entities/SheetReading';
import type { Lser01SuccessResult } from '../entities/TroopSheet';
import type { Cact01Payload } from '../rules/cact01Sheet';
import type { toDest01Payload } from '../rules/dest01Sheet';
import type { toIng01Payload } from '../rules/ing01Sheet';
import type { toLser01Payload } from '../rules/lser01Sheet';
import type { toPar01Payload } from '../rules/par01Sheet';
import type { toTor01Payload } from '../rules/tor01Sheet';

/**
 * Reads the photo of a sheet and confirms the sheets reviewed on screen. Each one is saved all or
 * nothing; when it is not, every call that confirms or obtains throws SheetNotSavedError.
 */
export interface IScannedSheetRepository {
	/** The AI recognises the template and reads its cells. Throws SheetNotReadError. */
	read(photo: File): Promise<SheetReading>;
	/** Which batch the animals of a CACT-01 leave from, by the name written and by their tags. */
	resolveCact01Source(sheet: { lote_origen: string; caravanas: string[] }): Promise<Cact01SourceResolution>;
	/**
	 * Without `weaningType`, a sheet that parts mothers from their calves throws
	 * MotherCalfSeparationError, whose `refusal` is the SheetNotSavedError.
	 */
	confirmCact01(sheet: Cact01Payload, weaningType?: WeaningType): Promise<Cact01SuccessResult>;
	/** The order of the sheet, checked as confirming it would be. Moves nothing. */
	obtainCact01Order(sheet: Cact01Payload): Promise<TransferOrder>;
	/** The result is the same one executing a weaning order from the screen answers with. */
	confirmDest01(sheet: ReturnType<typeof toDest01Payload>): Promise<WeaningResult>;
	confirmPar01(sheet: ReturnType<typeof toPar01Payload>): Promise<BirthResult>;
	/** The order of the sheet's calving season, opened if needed. Registers nothing. */
	obtainPar01Order(sheet: ReturnType<typeof toPar01Payload>): Promise<BirthOrder>;
	confirmLser01(sheet: ReturnType<typeof toLser01Payload>): Promise<Lser01SuccessResult>;
	confirmIng01(sheet: ReturnType<typeof toIng01Payload>): Promise<unknown>;
	confirmTor01(sheet: ReturnType<typeof toTor01Payload>): Promise<unknown>;
}
