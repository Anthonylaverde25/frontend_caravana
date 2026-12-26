import type { IScannedSheetRepository } from '@/core/work-templates/domain/repositories/IScannedSheetRepository';
import { ApiScannedSheetRepository } from '@/core/work-templates/infrastructure/repositories/ApiScannedSheetRepository';

export const scannedSheetRepository: IScannedSheetRepository = new ApiScannedSheetRepository();
