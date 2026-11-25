import React from 'react';
import type { Ing03Column } from './ing03Columns';
import { FREE_ROW_BG, markBox, tableSx } from './ing03Styles';

interface Ing03GridProps {
	columns: Ing03Column[];
	/** Line numbers of this page. */
	lines: number[];
	/** Lines up to this number are the head expected; the rest are free, for animals of more. */
	expected: number;
	landscape: boolean;
}

const th: React.CSSProperties = {
	border: '1px solid #000',
	padding: '2px 4px',
	background: '#e5e7eb',
	fontWeight: 900,
	textTransform: 'uppercase',
	fontSize: 8,
	lineHeight: 1.15,
	verticalAlign: 'middle'
};

const sub: React.CSSProperties = {
	display: 'block',
	fontSize: 6.9,
	fontWeight: 700,
	textTransform: 'none',
	color: '#374151',
	marginTop: 1
};

/** Ten soft ticks along the bottom of the caravan cell: one per digit, never boxes that hide a stroke. */
const DigitTicks: React.FC = () => (
	<div
		style={{
			position: 'absolute',
			left: 3,
			right: 3,
			bottom: 0,
			height: 5,
			display: 'grid',
			gridTemplateColumns: 'repeat(10, 1fr)',
			pointerEvents: 'none'
		}}
	>
		{Array.from({ length: 10 }, (_, i) => (
			<span
				key={i}
				style={{ borderRight: i < 9 ? '1px solid #cbd5e1' : 'none', height: '100%' }}
			/>
		))}
	</div>
);

/**
 * The blank grid of an ING-03 page: one numbered line (~8 mm) per animal. The caravan has ten digit
 * guides; sex and the findings at arrival are boxes to mark with an X, each group under one heading;
 * the free lines after the head expected are shaded so the chute counts against the DTE at a glance.
 */
export const Ing03Grid: React.FC<Ing03GridProps> = ({ columns, lines, expected, landscape }) => {
	const sexColumns = columns.filter((c) => c.group === 'sex');
	const findings = columns.filter((c) => c.group === 'finding');
	const firstOf = (group: Ing03Column['group']) => columns.findIndex((c) => c.group === group);
	const groupLabel = { sex: 'Sexo (X)', finding: 'Lesión al arribo (X)' } as const;
	const td: React.CSSProperties = {
		border: '1px solid #000',
		padding: '2px 4px',
		fontSize: 9.8,
		height: landscape ? 23.5 : 28,
		verticalAlign: 'middle',
		overflow: 'hidden',
		boxSizing: 'border-box'
	};

	return (
		<table style={{ ...tableSx, border: '1.5px solid #000' }}>
			<colgroup>
				{columns.map((column) => (
					<col
						key={column.key}
						style={{ width: `${column.width.toFixed(2)}%` }}
					/>
				))}
			</colgroup>
			<thead>
				<tr>
					{columns.map((column, index) => {
						if (column.group) {
							const group = column.group === 'sex' ? sexColumns : findings;

							return index === firstOf(column.group) ? (
								<th
									key={column.group}
									colSpan={group.length}
									style={{ ...th, textAlign: 'center', padding: '2px 3px' }}
								>
									{groupLabel[column.group]}
								</th>
							) : null;
						}

						return (
							<th
								key={column.key}
								rowSpan={2}
								style={{
									...th,
									textAlign: column.center || column.key === 'caravana' ? 'center' : 'left',
									...(column.key === 'lote'
										? { background: '#d1d5db', borderBottom: '2px solid #000' }
										: {})
								}}
							>
								{column.label}
								{column.sub && <span style={sub}>{column.sub}</span>}
							</th>
						);
					})}
				</tr>
				<tr>
					{[...sexColumns, ...findings].map((column) => (
						<th
							key={column.key}
							style={{ ...th, textAlign: 'center', fontSize: 7.5, padding: '1px 2px' }}
						>
							{column.label}
						</th>
					))}
				</tr>
			</thead>
			<tbody>
				{lines.map((n) => (
					<tr
						key={n}
						style={n > expected ? { background: FREE_ROW_BG } : undefined}
					>
						{columns.map((column) => {
							if (column.key === 'n') {
								return (
									<td
										key={column.key}
										style={{ ...td, textAlign: 'center', fontWeight: 800, color: '#374151' }}
									>
										{n}
									</td>
								);
							}

							return (
								<td
									key={column.key}
									style={{ ...td, ...(column.key === 'caravana' ? { position: 'relative' } : {}) }}
								>
									{column.box && <div style={markBox} />}
									{column.key === 'caravana' && <DigitTicks />}
								</td>
							);
						})}
					</tr>
				))}
			</tbody>
		</table>
	);
};

export default Ing03Grid;
