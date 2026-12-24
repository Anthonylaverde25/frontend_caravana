/**
 * Layout 4: a rail with one icon per module, the header, and the screens of the module in a menu
 * fixed on top of the content sheet. Below `md` the rail and the menu become a side drawer.
 */
const Layout4Config = {
	title: 'Layout 4 - Módulos',
	defaults: {
		mode: 'container',
		containerWidth: 1120,
		navbar: {
			display: true,
			style: 'style-1',
			folded: false,
			position: 'left',
			open: true
		},
		toolbar: {
			display: true,
			style: 'fixed'
		},
		footer: {
			display: false,
			style: 'fixed'
		},
		leftSidePanel: {
			display: false
		},
		rightSidePanel: {
			display: true
		}
	},
	form: {}
};

export type Layout4ConfigDefaultsType = (typeof Layout4Config)['defaults'];

export default Layout4Config;
