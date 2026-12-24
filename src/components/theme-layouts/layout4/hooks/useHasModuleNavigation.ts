import useFuseLayoutSettings from '@fuse/core/FuseLayout/useFuseLayoutSettings';

/** True when the frame already lists the screens of each module, so a screen does not repeat them. */
export default function useHasModuleNavigation(): boolean {
	return useFuseLayoutSettings().style === 'layout4';
}
