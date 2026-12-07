import { useCallback, useState } from 'react';

const SIDEBAR_STORAGE_KEY = 'assistant:workspace:sidebarOpen';

function readSidebarPreference(): boolean {
	try {
		const saved = localStorage.getItem(SIDEBAR_STORAGE_KEY);
		return saved !== null ? (JSON.parse(saved) as boolean) : true;
	} catch {
		return true;
	}
}

function saveSidebarPreference(open: boolean): void {
	try {
		localStorage.setItem(SIDEBAR_STORAGE_KEY, JSON.stringify(open));
	} catch {
		// storage error ignored
	}
}

/** Open/collapsed state of XIMON's chat column, remembered between visits. */
export function useSidebarPreference() {
	const [isOpen, setIsOpen] = useState<boolean>(readSidebarPreference);

	const toggle = useCallback(() => {
		setIsOpen((prev) => {
			saveSidebarPreference(!prev);
			return !prev;
		});
	}, []);

	const open = useCallback(() => {
		setIsOpen((prev) => {
			if (!prev) saveSidebarPreference(true);

			return true;
		});
	}, []);

	return { isOpen, toggle, open };
}
