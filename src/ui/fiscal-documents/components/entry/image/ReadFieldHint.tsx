import { Box, ButtonBase, Typography } from '@mui/material';
import { alpha } from '@mui/material/styles';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';

/** One source of a header field, as the hint shows it. */
export interface HintValue {
	value: string;
	/** What the person reads ("01/12/2026", "Remito"). */
	label: string;
}

export interface ReadFieldHintProps {
	origin: 'match' | 'qr' | 'printed';
	/** The paper and its QR disagree: both are offered and the user decides (AGENTS.md §5.D). */
	different: boolean;
	qr: HintValue | null;
	printed: HintValue | null;
	/** What the field holds now. */
	current: string;
	onPick: (value: string) => void;
}

const ORIGIN_TEXT = {
	match: 'Coincide con el QR',
	qr: 'Del QR de ARCA',
	printed: 'Leído por IA'
} as const;

const Option = ({
	caption,
	option,
	active,
	onPick
}: {
	caption: string;
	option: HintValue;
	active: boolean;
	onPick: (v: string) => void;
}) => (
	<ButtonBase
		onClick={() => onPick(option.value)}
		aria-pressed={active}
		sx={{
			px: 0.75,
			py: 0.25,
			borderRadius: '6px',
			border: 1,
			borderColor: active ? 'warning.main' : 'divider',
			bgcolor: active ? (theme) => alpha(theme.palette.warning.main, 0.16) : 'background.paper',
			fontSize: 'min',
			fontWeight: active ? 600 : 500,
			color: 'text.primary',
			whiteSpace: 'nowrap'
		}}
	>
		{caption}:{' '}
		<Box
			component="span"
			sx={{ fontVariantNumeric: 'tabular-nums', ml: 0.5 }}
		>
			{option.label}
		</Box>
	</ButtonBase>
);

/**
 * Under a header field read from the paper (Delivery H, D3): where its value came from or, when the
 * paper and its QR disagree, both values to choose from with one click. When the operator holds
 * another value, it says what the paper reads.
 */
export default function ReadFieldHint({ origin, different, qr, printed, current, onPick }: ReadFieldHintProps) {
	if (different && qr && printed) {
		return (
			<Box
				sx={{
					display: 'flex',
					flexWrap: 'wrap',
					alignItems: 'center',
					gap: 0.5,
					px: 0.75,
					py: 0.5,
					borderRadius: '6px',
					bgcolor: (theme) => alpha(theme.palette.warning.main, 0.08),
					border: 1,
					borderColor: (theme) => alpha(theme.palette.warning.main, 0.4)
				}}
			>
				<FuseSvgIcon
					size={14}
					sx={{ color: 'warning.dark' }}
				>
					heroicons-outline:exclamation-triangle
				</FuseSvgIcon>
				<Typography
					sx={{
						fontSize: 'min',
						fontWeight: 600,
						color: 'warning.dark',
						mr: 0.25
					}}
				>
					No coinciden:
				</Typography>
				<Option
					caption="Impreso"
					option={printed}
					active={current === printed.value}
					onPick={onPick}
				/>
				<Option
					caption="QR"
					option={qr}
					active={current === qr.value}
					onPick={onPick}
				/>
			</Box>
		);
	}

	const read = qr ?? printed;

	if (!read) return null;

	if (current !== read.value) {
		return (
			<Typography sx={{ fontSize: 'min', color: 'text.secondary', px: 0.5 }}>
				En el papel:{' '}
				<ButtonBase
					onClick={() => onPick(read.value)}
					sx={{
						fontSize: 'inherit',
						fontWeight: 600,
						color: 'primary.main',
						fontVariantNumeric: 'tabular-nums'
					}}
				>
					{read.label}
				</ButtonBase>
			</Typography>
		);
	}

	return (
		<Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, px: 0.5 }}>
			<FuseSvgIcon
				size={12}
				sx={{ color: origin === 'match' ? 'success.main' : 'text.secondary' }}
			>
				{origin === 'match'
					? 'heroicons-outline:check-circle'
					: origin === 'qr'
						? 'heroicons-outline:qr-code'
						: 'heroicons-outline:sparkles'}
			</FuseSvgIcon>
			<Typography
				sx={{
					fontSize: 'min',
					color: origin === 'match' ? 'success.dark' : 'text.secondary',
					fontWeight: 600
				}}
			>
				{ORIGIN_TEXT[origin]}
			</Typography>
		</Box>
	);
}
