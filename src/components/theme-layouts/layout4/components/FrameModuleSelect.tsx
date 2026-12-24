import { useState } from 'react';
import { SETTINGS_MODULE } from '../hooks/moduleNavigation';
import useModules from '../hooks/useModules';
import FrameMenu from './FrameMenu';
import FrameMenuButton from './FrameMenuButton';

/** The module one is in, by its name, and the list of the others: the rail only shows icons. */
export default function FrameModuleSelect() {
	const { modules, activeModule } = useModules();
	const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);
	const name = activeModule?.title ?? 'Módulos';

	return (
		<>
			<FrameMenuButton
				id="module-selector-button"
				label={`Módulo: ${name}. Ir a otro módulo`}
				strong
				open={Boolean(anchorEl)}
				onClick={(event) => setAnchorEl(event.currentTarget)}
			>
				{name}
			</FrameMenuButton>
			<FrameMenu
				id="module-menu"
				labelledBy="module-selector-button"
				anchorEl={anchorEl}
				onClose={() => setAnchorEl(null)}
				options={[...modules, SETTINGS_MODULE].map((module) => ({
					id: module.id,
					label: module.title,
					selected: module.id === activeModule?.id,
					to: module.screens[0].url
				}))}
			/>
		</>
	);
}
