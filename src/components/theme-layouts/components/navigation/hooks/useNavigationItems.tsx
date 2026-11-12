import { useMemo } from 'react';
import i18n from '@i18n';
import useUser from '@auth/useUser';
import useI18n from '@i18n/useI18n';
import FuseUtils from '@fuse/utils';
import FuseNavigationHelper from '@fuse/utils/FuseNavigationHelper';
import { FuseNavItemType } from '@fuse/core/FuseNavigation/types/FuseNavItemType';
import { useNavigationContext } from '../contexts/useNavigationContext';
import { useGrantedPermissions } from '@/features/access/useCan';
import { satisfies } from '@/core/access/permissions';

function useNavigationItems() {
	const { navigationItems: navigationData } = useNavigationContext();

	const { data: user } = useUser();
	const userRole = user?.role;
	const { languageId } = useI18n();
	const granted = useGrantedPermissions();

	const data = useMemo(() => {
		const _navigation = FuseNavigationHelper.unflattenNavigation(navigationData);

		function setAdditionalData(data: FuseNavItemType[]): FuseNavItemType[] {
			return data?.map((item) => {
				const children = item?.children ? setAdditionalData(item.children) : undefined;
				const allowed =
					Boolean(FuseUtils.hasPermission(item?.auth, userRole)) &&
					satisfies(granted, item?.permission);
				// A group or collapse whose entries are all closed disappears too.
				const hasVisibleChild = !children || children.length === 0 || children.some((child) => child.hasPermission);

				return {
					...item,
					hasPermission: allowed && hasVisibleChild,
					...(item?.translate && item?.title ? { title: i18n.t(`navigation:${item?.translate}`) } : {}),
					...(children ? { children } : {})
				};
			});
		}

		const translatedValues = setAdditionalData(_navigation);

		return translatedValues;
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [navigationData, userRole, languageId, granted]);

	const flattenData = useMemo(() => {
		return FuseNavigationHelper.flattenNavigation(data);
	}, [data]);

	return { data, flattenData };
}

export default useNavigationItems;
