import { Fragment } from 'react';
import { TableBody, TableCell, TableHead, TableRow, Tooltip } from '@mui/material';
import { SheetGrid } from 'src/components/sheet-grid/SheetGrid';
import { SheetGridGroupRow } from 'src/components/sheet-grid/SheetGridGroupRow';
import { useGridCellStyles } from 'src/components/sheet-grid/useGridCellStyles';
import type { AccessCatalog, PermissionGrant } from '@/features/members/types';
import { formatDay } from './memberFormat';

interface PermissionsMatrixProps {
	catalog: AccessCatalog;
	/** Codes the member holds through their role (any action already implies seeing its submodule). */
	fromRole: Set<string>;
	grants: PermissionGrant[];
	/** Codes the viewer may grant: an empty cell among them can be picked to grant it. */
	grantable: Set<string>;
	onPick: (code: string) => void;
}

const ACTIONS: { action: string; label: string }[] = [
	{ action: 'view', label: 'Ver' },
	{ action: 'write', label: 'Operar' },
	{ action: 'void', label: 'Anular' },
	{ action: 'execute', label: 'Ejecutar' },
	{ action: 'manage', label: 'Administrar' }
];

/**
 * What the member can do, module by module: "Rol" when it comes with their role, "Suelto" when it
 * was granted on top, a dash when they cannot. A cell that does not exist for the submodule stays
 * grey; an empty grantable one is a shortcut to grant it.
 */
export default function PermissionsMatrix({ catalog, fromRole, grants, grantable, onPick }: PermissionsMatrixProps) {
	const { headSx, cellSx, textCellSx } = useGridCellStyles();
	const granted = new Map(grants.map((grant) => [grant.code, grant]));

	return (
		<SheetGrid
			minWidth={620}
			maxHeight={360}
		>
			<TableHead>
				<TableRow>
					<TableCell sx={headSx}>Submódulo</TableCell>
					{ACTIONS.map((a) => (
						<TableCell
							key={a.action}
							sx={{ ...headSx, width: 84 }}
							align="center"
						>
							{a.label}
						</TableCell>
					))}
				</TableRow>
			</TableHead>
			<TableBody>
				{catalog.modules.map((module) => (
					<Fragment key={module.code}>
						<SheetGridGroupRow
							colSpan={ACTIONS.length + 1}
							name={module.name}
						/>
						{module.submodules.map((submodule) => (
							<TableRow key={submodule.code}>
								<TableCell sx={textCellSx}>{submodule.name}</TableCell>
								{ACTIONS.map(({ action }) => {
									const code = `${submodule.code}.${action}`;
									const exists = submodule.permissions.some((p) => p.code === code);
									const grant = granted.get(code);
									const byRole = fromRole.has(code);
									const pickable = exists && !byRole && !grant && grantable.has(code);

									if (!exists) {
										return (
											<TableCell
												key={action}
												sx={{ ...cellSx, bgcolor: 'action.disabledBackground' }}
											/>
										);
									}

									return (
										<Tooltip
											key={action}
											title={
												grant
													? `Suelto${grant.expires_at ? ` hasta ${formatDay(grant.expires_at)}` : ''}${grant.reason ? ` · ${grant.reason}` : ''}`
													: pickable
														? 'Elegir para darlo como permiso suelto'
														: ''
											}
										>
											<TableCell
												align="center"
												onClick={pickable ? () => onPick(code) : undefined}
												sx={{
													...textCellSx,
													cursor: pickable ? 'pointer' : 'default',
													fontWeight: byRole || grant ? 700 : 400,
													color: byRole
														? 'success.main'
														: grant
															? 'primary.main'
															: 'text.disabled',
													'&:hover': pickable ? { bgcolor: 'action.hover' } : undefined
												}}
											>
												{byRole ? 'Rol' : grant ? 'Suelto' : '—'}
											</TableCell>
										</Tooltip>
									);
								})}
							</TableRow>
						))}
					</Fragment>
				))}
			</TableBody>
		</SheetGrid>
	);
}
