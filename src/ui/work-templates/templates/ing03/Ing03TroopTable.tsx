import React from 'react';
import type { Ing03Category, Ing03SheetModel } from './ing03SheetModel';
import { actTag, cell, refCode, refQty, tableSx } from './ing03Styles';

interface Ing03TroopTableProps {
	model: Ing03SheetModel;
	landscape: boolean;
}

const stack: React.CSSProperties = { display: 'flex', flexDirection: 'column', gap: 2.5 };
const line: React.CSSProperties = { display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 4, lineHeight: 1.32 };
const fixedBg = '#f8fafc';
const transitPill: React.CSSProperties = {
	display: 'inline-flex',
	alignItems: 'center',
	gap: 4,
	background: '#e5e7eb',
	border: '1px dashed #000',
	padding: '0.5px 4px',
	fontWeight: 900
};

const titleOf = (model: Ing03SheetModel): string => {
	if (model.identifying)
		return `Identificación de ${model.toIdentify} cabezas ya ingresadas sin caravana — qué anotar en cada categoría`;

	const allFixed = !model.needsCategory && !model.mixed && !model.needsBreed;

	if (model.singleDestination)
		return `Tropa del DTE y destino único — ${allFixed ? 'todo predefinido (sólo anotar caravanas)' : 'qué anotar en cada categoría'}`;

	return model.categories.some((c) => c.destination.length > 0)
		? 'Tropa del DTE y destino automático — qué anotar en cada categoría'
		: 'Tropa del DTE y destino — qué anotar en cada categoría';
};

const CategoryCell: React.FC<{ category: Ing03Category; model: Ing03SheetModel }> = ({ category, model }) => (
	<div style={stack}>
		{!model.needsCategory && !category.mixed && (
			<div>
				<span style={actTag(false)}>FIJO</span>
			</div>
		)}
		<div style={line}>
			{model.needsCategory && !model.written && <span style={refCode}>{category.position}</span>}
			<strong>{category.name}</strong>
			{category.heads != null && <span style={refQty}>({category.heads} cab.{category.fixedSex ? ` ${category.fixedSex}` : ''})</span>}
		</div>
		{category.mixed && (
			<div style={line}>
				<span style={actTag(true)}>MARCAR M/H</span>
				{category.sexSplit && <span style={refQty}>({category.sexSplit})</span>}
			</div>
		)}
	</div>
);

const BreedCell: React.FC<{ category: Ing03Category; written: boolean }> = ({ category, written }) =>
	category.breeds.length <= 1 ? (
		<div style={stack}>
			<div>
				<span style={actTag(false)}>FIJO</span>
			</div>
			<div>
				<strong>{category.breeds[0]?.label ?? 'Sin declarar'}</strong> <span style={refQty}>(no anotar)</span>
			</div>
		</div>
	) : (
		<div style={stack}>
			<div>
				<span style={actTag(true)}>ANOTAR RAZA</span>
			</div>
			{category.breeds.map((breed) => (
				<div
					key={`${breed.letter}-${breed.label}`}
					style={line}
				>
					{!written && breed.letter && <span style={refCode}>{breed.letter}</span>}
					<span>{breed.label}</span>
					{breed.heads != null && <span style={refQty}>({breed.heads})</span>}
				</div>
			))}
		</div>
	);

/** Where the head go: the batches they are already in, the order's single batch, or none (transit). */
const SharedDestination: React.FC<{ model: Ing03SheetModel }> = ({ model }) => {
	if (model.lots.length > 0) {
		return (
			<div style={stack}>
				<div style={refQty}>Anotar en qué lote está cada una</div>
				{model.lots.map((lot) => (
					<div
						key={lot.code}
						style={line}
					>
						<span style={refCode}>{lot.code}</span>
						<strong>{lot.name}</strong>
						<span style={refQty}>({lot.heads} cab.)</span>
					</div>
				))}
			</div>
		);
	}

	if (model.singleDestination) {
		return (
			<div style={stack}>
				<div>
					<span style={actTag(false)}>{model.identifying ? 'FIJO · YA ESTÁN EN' : 'FIJO · LOTE ÚNICO'}</span>
				</div>
				<div>
					→ <strong>{model.singleDestination}</strong>
				</div>
			</div>
		);
	}

	return (
		<div style={stack}>
			<div style={refQty}>La orden no tiene destino</div>
			<div>
				<span style={transitPill}>→ {model.transit}</span>
			</div>
		</div>
	);
};

/**
 * The TROPA table of the ING-03: one line per category of the DTE's order with what the chute writes
 * on each animal (FIJO / ANOTAR) and where it goes — by the order's rules, to one batch, or, when
 * the sheet identifies head already received, the batches they are in (L1, L2…).
 */
export const Ing03TroopTable: React.FC<Ing03TroopTableProps> = ({ model, landscape }) => {
	const perCategory =
		!model.identifying && !model.singleDestination && model.categories.some((c) => c.destination.length > 0);
	const td: React.CSSProperties = {
		...cell,
		padding: landscape ? '3.5px 6px' : '4.5px 7px',
		fontSize: landscape ? 8.6 : 8.9,
		lineHeight: 1.38
	};
	const th: React.CSSProperties = {
		...cell,
		background: '#e5e7eb',
		fontWeight: 900,
		fontSize: 7.6,
		textTransform: 'uppercase',
		textAlign: 'left',
		borderBottom: '1.5px solid #000'
	};
	const header =
		model.lots.length > 0 ? 'Lote donde está' : perCategory ? 'Destino automático (sin anotar lote)' : 'Destino';

	return (
		<table style={{ ...tableSx, border: '2px solid #000', marginBottom: landscape ? 6 : 7 }}>
			<thead>
				<tr>
					<td
						colSpan={3}
						style={{
							...cell,
							background: '#000',
							color: '#fff',
							fontWeight: 900,
							fontSize: 8,
							textTransform: 'uppercase',
							letterSpacing: 0.35,
							padding: '3px 8px'
						}}
					>
						{titleOf(model)}
					</td>
				</tr>
				<tr>
					<th style={{ ...th, width: landscape ? '22%' : '26%' }}>
						Categoría (cab.){' '}
						{model.needsCategory && <span style={{ ...actTag(true), marginLeft: 4 }}>ANOTAR</span>}
					</th>
					<th style={{ ...th, width: landscape ? '26%' : '29%' }}>Raza / pelaje</th>
					<th style={th}>
						{header}{' '}
						{model.lots.length > 0 && <span style={{ ...actTag(true), marginLeft: 4 }}>ANOTAR</span>}
					</th>
				</tr>
			</thead>
			<tbody>
				{model.categories.map((category, index) => (
					<tr key={category.position}>
						<td style={{ ...td, background: model.needsCategory || category.mixed ? '#fff' : fixedBg }}>
							<CategoryCell
								category={category}
								model={model}
							/>
						</td>
						<td style={{ ...td, background: category.breeds.length > 1 ? '#fff' : fixedBg }}>
							<BreedCell
								category={category}
								written={model.written}
							/>
						</td>
						{perCategory ? (
							<td style={{ ...td, background: fixedBg }}>
								<div style={stack}>
									{(category.destination.length > 0
										? category.destination
										: [`→ ${model.transit}`]
									).map((text) => (
										<div key={text}>{text}</div>
									))}
								</div>
							</td>
						) : (
							index === 0 && (
								<td
									rowSpan={model.categories.length}
									style={{ ...td, background: model.lots.length > 0 ? '#fff' : fixedBg }}
								>
									<SharedDestination model={model} />
								</td>
							)
						)}
					</tr>
				))}
				{perCategory && model.transit && (
					<tr>
						<td
							colSpan={3}
							style={{
								...td,
								background: '#f3f4f6',
								borderTop: '1.5px solid #000',
								fontSize: 8,
								fontWeight: 700
							}}
						>
							Sin regla para su raza o sexo → {model.transit}
						</td>
					</tr>
				)}
			</tbody>
		</table>
	);
};

export default Ing03TroopTable;
