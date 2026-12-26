import type { Cact01Metadata, Cact01Row } from '@/core/work-templates/domain/entities/Cact01Sheet';
import type { Dest01Metadata, Dest01Row } from '@/core/work-templates/domain/entities/Dest01Sheet';
import type { SheetError, SheetHeaderError } from '@/core/work-templates/domain/entities/SheetRefusal';

export type * from '@/core/work-templates/domain/entities/Cact01Sheet';
export type * from '@/core/work-templates/domain/entities/Dest01Sheet';
export type { Lser01Metadata, Tor01Metadata, WorkTemplateScanRow } from '@/core/work-templates/domain/entities/TroopSheet';

export interface Dest01Page {
  key: string;
  fileName: string;
  previewUrl: string | null;
  hojaNumero: number | null;
  hojaTotal: number | null;
  metadata: Dest01Metadata;
  rows: Dest01Row[];
}

export interface Cact01Page {
  key: string;
  fileName: string;
  previewUrl: string | null;
  hojaNumero: number | null;
  hojaTotal: number | null;
  metadata: Cact01Metadata;
  rows: Cact01Row[];
}

export type Lser01Error = SheetError;
export type Lser01HeaderError = SheetHeaderError;
export type Dest01Error = SheetError;
export type Dest01HeaderError = SheetHeaderError;
export type Cact01Error = SheetError;
export type Cact01HeaderError = SheetHeaderError;
