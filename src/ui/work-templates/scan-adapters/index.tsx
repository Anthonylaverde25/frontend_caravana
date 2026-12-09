import type { ComponentType } from 'react';
import { CACT01_CODE } from '../hooks/useCact01Pages';
import { DEST01_CODE } from '../hooks/useDest01Pages';
import { ING03_CODE } from '../hooks/useIng03Pages';
import { PAR01_CODE } from '../hooks/usePar01Pages';
import { Cact01ScanAdapter } from './cact01/Cact01ScanAdapter';
import { Dest01ScanAdapter } from './dest01/Dest01ScanAdapter';
import { Ing02ScanAdapter, Ing03ScanAdapter } from './entry/EntryScanAdapters';
import { Ing01ScanAdapter } from './ing01/Ing01ScanAdapter';
import { Lser01ScanAdapter } from './lser01/Lser01ScanAdapter';
import { Par01ScanAdapter } from './par01/Par01ScanAdapter';
import { ING02_CODE, LSER01_CODE, TOR01_CODE } from './shared';
import { Tor01ScanAdapter } from './tor01/Tor01ScanAdapter';
import type { ScanAdapterProps } from './types';

export type { ScanTemplateAdapter } from './types';

const ADAPTERS: Record<string, ComponentType<ScanAdapterProps>> = {
	[ING02_CODE]: Ing02ScanAdapter,
	[ING03_CODE]: Ing03ScanAdapter,
	[PAR01_CODE]: Par01ScanAdapter,
	[DEST01_CODE]: Dest01ScanAdapter,
	[CACT01_CODE]: Cact01ScanAdapter,
	[LSER01_CODE]: Lser01ScanAdapter,
	[TOR01_CODE]: Tor01ScanAdapter
};

/**
 * The review of the template `code`. Sheets without a review of their own (REP-01, MON-01, OP-*)
 * fall to ING-01's generic table. Only the active template is mounted.
 */
export function ScanTemplateAdapterFor(props: ScanAdapterProps) {
	const Adapter = ADAPTERS[props.code] ?? Ing01ScanAdapter;

	return <Adapter {...props} />;
}
