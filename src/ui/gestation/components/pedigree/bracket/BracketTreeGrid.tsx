import { Avatar, Box, Chip, Paper, Stack, Typography, useTheme } from '@mui/material';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import { formatInbreedingValue, type PedigreeResponse } from '@/core/genetics';
import { formatNodeTag, getRiskPalette } from '../pedigreeRiskTheme';
import BracketAnimalCard from './BracketAnimalCard';
import { indexAncestorsByPosition, type TraceTarget } from './bracketTreeModel';

interface BracketTreeGridProps {
	pedigree: PedigreeResponse;
	orientation: 'horizontal' | 'vertical';
	commonAncestorKeys: Set<string>;
	onSelectCaravan: (id: number) => void;
	onTraceAncestor: (target: TraceTarget) => void;
}

function ConnectorFork({ color, orientation }: { color: string; orientation: 'horizontal' | 'vertical' }) {
	if (orientation === 'horizontal') {
		return (
			<Box sx={{ width: 32, display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative', height: '100%', minHeight: 60 }}>
				<svg style={{ width: '100%', height: '100%', position: 'absolute', top: 0, left: 0, overflow: 'visible' }}>
					<line x1="0" y1="50%" x2="50%" y2="50%" stroke={color} strokeWidth="2.5" strokeLinecap="round" />
					<line x1="50%" y1="25%" x2="50%" y2="75%" stroke={color} strokeWidth="2.5" strokeLinecap="round" />
					<line x1="50%" y1="25%" x2="100%" y2="25%" stroke={color} strokeWidth="2.5" strokeLinecap="round" />
					<line x1="50%" y1="75%" x2="100%" y2="75%" stroke={color} strokeWidth="2.5" strokeLinecap="round" />
				</svg>
			</Box>
		);
	}
	return (
		<Box sx={{ height: 32, width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative' }}>
			<svg style={{ width: '100%', height: '100%', position: 'absolute', top: 0, left: 0, overflow: 'visible' }}>
				<line x1="50%" y1="0" x2="50%" y2="50%" stroke={color} strokeWidth="2.5" strokeLinecap="round" />
				<line x1="25%" y1="50%" x2="75%" y2="50%" stroke={color} strokeWidth="2.5" strokeLinecap="round" />
				<line x1="25%" y1="50%" x2="25%" y2="100%" stroke={color} strokeWidth="2.5" strokeLinecap="round" />
				<line x1="75%" y1="50%" x2="75%" y2="100%" stroke={color} strokeWidth="2.5" strokeLinecap="round" />
			</svg>
		</Box>
	);
}

export default function BracketTreeGrid({
	pedigree,
	orientation,
	commonAncestorKeys,
	onSelectCaravan,
	onTraceAncestor,
}: BracketTreeGridProps) {
	const theme = useTheme();
	const isDark = theme.palette.mode === 'dark';
	const { animal, ancestors, inbreeding, pending_paternity } = pedigree;
	const byPos = indexAncestorsByPosition(ancestors);
	const isMale = animal.sex === 'M';
	const subjectColor = isMale ? '#0284c7' : '#db2777';
	const riskPalette = getRiskPalette(inbreeding.risk, isDark);
	const fxDisplay = formatInbreedingValue(inbreeding.f, inbreeding.risk, pending_paternity?.f_min, pending_paternity?.f_max);

	const cardProps = { commonAncestorKeys, onSelectCaravan, onTraceAncestor };

	const subjectCard = (
		<Paper
			elevation={0}
			sx={{
				px: 1.5,
				py: 1.2,
				width: 'fit-content',
				minWidth: 210,
				borderRadius: '6px',
				bgcolor: isDark ? '#1e293b' : '#ffffff',
				border: '2px solid',
				borderColor: subjectColor,
				...(orientation === 'horizontal'
					? { borderLeft: '5px solid', borderLeftColor: subjectColor }
					: { borderTop: '5px solid', borderTopColor: subjectColor, textAlign: 'center' }),
				boxShadow: '0 4px 10px rgba(0,0,0,0.06)',
				boxSizing: 'border-box',
			}}
		>
			<Typography variant="caption" sx={{ fontWeight: 800, fontSize: '0.64rem', color: subjectColor, textTransform: 'uppercase', whiteSpace: 'nowrap' }}>
				Animal Evaluado
			</Typography>
			<Stack direction="row" spacing={1} alignItems="center" justifyContent={orientation === 'vertical' ? 'center' : 'flex-start'} sx={{ mt: 0.6 }}>
				<Avatar sx={{ width: 30, height: 30, bgcolor: subjectColor, color: '#ffffff', fontWeight: 900, fontSize: '0.85rem', borderRadius: '4px', flexShrink: 0 }}>
					{isMale ? '♂' : '♀'}
				</Avatar>
				<Box sx={{ minWidth: 0, textAlign: 'left' }}>
					<Typography sx={{ fontFamily: 'monospace', fontWeight: 900, fontSize: '0.95rem', lineHeight: 1.15, whiteSpace: 'nowrap' }}>
						{formatNodeTag(animal.identification, animal.label)}
					</Typography>
					<Typography variant="caption" sx={{ color: 'text.secondary', fontSize: '0.65rem', display: 'block', whiteSpace: 'nowrap' }}>
						{animal.category || 'Bovino'} • {animal.breed || 'Sin raza'}
					</Typography>
				</Box>
			</Stack>
			<Chip
				size="small"
				label={`Fx: ${fxDisplay}`}
				sx={{ mt: 1, width: '100%', height: 20, fontSize: '0.62rem', fontWeight: 900, bgcolor: riskPalette.solidBg, color: '#ffffff' }}
			/>
		</Paper>
	);

	return (
		<Box sx={{ p: 1, mb: 3, overflowX: 'auto' }}>
			<Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 2.5 }} flexWrap="wrap" gap={1}>
				<Typography variant="subtitle2" sx={{ fontWeight: 800, color: 'text.secondary', textTransform: 'uppercase', fontSize: '0.72rem', letterSpacing: '0.5px', display: 'flex', alignItems: 'center', gap: 1 }}>
					<FuseSvgIcon size={18}>heroicons-outline:academic-cap</FuseSvgIcon>
					Árbol Genealógico 3G ({orientation === 'horizontal' ? 'Vista Horizontal' : 'Vista Vertical'})
				</Typography>

				<Stack direction="row" spacing={2} alignItems="center">
					<Stack direction="row" spacing={0.5} alignItems="center">
						<Box sx={{ width: 10, height: 3, bgcolor: '#0284c7', borderRadius: '1px' }} />
						<Typography variant="caption" sx={{ fontSize: '0.65rem', fontWeight: 700, color: '#0284c7' }}>Línea Paterna ♂</Typography>
					</Stack>
					<Stack direction="row" spacing={0.5} alignItems="center">
						<Box sx={{ width: 10, height: 3, bgcolor: '#db2777', borderRadius: '1px' }} />
						<Typography variant="caption" sx={{ fontSize: '0.65rem', fontWeight: 700, color: '#db2777' }}>Línea Materna ♀</Typography>
					</Stack>
					<Stack direction="row" spacing={0.5} alignItems="center">
						<Box sx={{ width: 10, height: 3, bgcolor: '#ea580c', borderRadius: '1px' }} />
						<Typography variant="caption" sx={{ fontSize: '0.65rem', fontWeight: 700, color: '#ea580c' }}>Ancestro Común</Typography>
					</Stack>
				</Stack>
			</Stack>

			{orientation === 'horizontal' ? (
				<Box sx={{ width: 'fit-content', minWidth: '100%' }}>
					<Box sx={{ display: 'grid', gridTemplateColumns: 'max-content 32px max-content 32px max-content 32px max-content', mb: 1.5, textAlign: 'center' }}>
						<Typography variant="caption" sx={{ fontWeight: 800, color: 'text.secondary', textTransform: 'uppercase', fontSize: '0.66rem' }}>Individuo Evaluado</Typography>
						<Box />
						<Typography variant="caption" sx={{ fontWeight: 800, color: 'text.secondary', textTransform: 'uppercase', fontSize: '0.66rem' }}>Padres (1ª Gen)</Typography>
						<Box />
						<Typography variant="caption" sx={{ fontWeight: 800, color: 'text.secondary', textTransform: 'uppercase', fontSize: '0.66rem' }}>4 Abuelos (2ª Gen)</Typography>
						<Box />
						<Typography variant="caption" sx={{ fontWeight: 800, color: 'text.secondary', textTransform: 'uppercase', fontSize: '0.66rem' }}>8 Bisabuelos (3ª Gen)</Typography>
					</Box>

					<Box sx={{ display: 'grid', gridTemplateColumns: 'max-content 32px max-content 32px max-content 32px max-content', alignItems: 'stretch', width: 'fit-content' }}>
						<Box sx={{ display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>{subjectCard}</Box>
						<ConnectorFork color={subjectColor} orientation="horizontal" />
						<Box sx={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 2.5 }}>
							<Box sx={{ flex: 1, display: 'flex', alignItems: 'center' }}><BracketAnimalCard node={byPos.get('S')} role="Padre (Toro ♂)" isMaleDefault {...cardProps} /></Box>
							<Box sx={{ flex: 1, display: 'flex', alignItems: 'center' }}><BracketAnimalCard node={byPos.get('D')} role="Madre (Vaca ♀)" isMaleDefault={false} {...cardProps} /></Box>
						</Box>
						<Box sx={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
							<ConnectorFork color="#0284c7" orientation="horizontal" />
							<ConnectorFork color="#db2777" orientation="horizontal" />
						</Box>
						<Box sx={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 1.5 }}>
							<BracketAnimalCard node={byPos.get('SS')} role="Abuelo Pat. (SS)" isMaleDefault {...cardProps} />
							<BracketAnimalCard node={byPos.get('SD')} role="Abuela Pat. (SD)" isMaleDefault={false} {...cardProps} />
							<BracketAnimalCard node={byPos.get('DS')} role="Abuelo Mat. (DS)" isMaleDefault {...cardProps} />
							<BracketAnimalCard node={byPos.get('DD')} role="Abuela Mat. (DD)" isMaleDefault={false} {...cardProps} />
						</Box>
						<Box sx={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
							<ConnectorFork color="#0284c7" orientation="horizontal" />
							<ConnectorFork color="#0284c7" orientation="horizontal" />
							<ConnectorFork color="#db2777" orientation="horizontal" />
							<ConnectorFork color="#db2777" orientation="horizontal" />
						</Box>
						<Box sx={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 0.8 }}>
							<BracketAnimalCard node={byPos.get('SSS')} role="Bisabuelo SSS" isMaleDefault {...cardProps} />
							<BracketAnimalCard node={byPos.get('SSD')} role="Bisabuela SSD" isMaleDefault={false} {...cardProps} />
							<BracketAnimalCard node={byPos.get('SDS')} role="Bisabuelo SDS" isMaleDefault {...cardProps} />
							<BracketAnimalCard node={byPos.get('SDD')} role="Bisabuela SDD" isMaleDefault={false} {...cardProps} />
							<BracketAnimalCard node={byPos.get('DSS')} role="Bisabuelo DSS" isMaleDefault {...cardProps} />
							<BracketAnimalCard node={byPos.get('DSD')} role="Bisabuela DSD" isMaleDefault={false} {...cardProps} />
							<BracketAnimalCard node={byPos.get('DDS')} role="Bisabuelo DDS" isMaleDefault {...cardProps} />
							<BracketAnimalCard node={byPos.get('DDD')} role="Bisabuela DDD" isMaleDefault={false} {...cardProps} />
						</Box>
					</Box>
				</Box>
			) : (
				<Box sx={{ width: 'fit-content', minWidth: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 1.5 }}>
					{subjectCard}
					<Box sx={{ width: 500 }}><ConnectorFork color={subjectColor} orientation="vertical" /></Box>
					<Stack direction="row" spacing={4} justifyContent="center">
						<BracketAnimalCard node={byPos.get('S')} role="Padre (Toro ♂)" isMaleDefault {...cardProps} />
						<BracketAnimalCard node={byPos.get('D')} role="Madre (Vaca ♀)" isMaleDefault={false} {...cardProps} />
					</Stack>
					<Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(2, max-content)', gap: 4, justifyContent: 'center' }}>
						<Box sx={{ width: 240 }}><ConnectorFork color="#0284c7" orientation="vertical" /></Box>
						<Box sx={{ width: 240 }}><ConnectorFork color="#db2777" orientation="vertical" /></Box>
					</Box>
					<Stack direction="row" spacing={2} justifyContent="center" flexWrap="wrap">
						<BracketAnimalCard node={byPos.get('SS')} role="Abuelo Pat. (SS)" isMaleDefault {...cardProps} />
						<BracketAnimalCard node={byPos.get('SD')} role="Abuela Pat. (SD)" isMaleDefault={false} {...cardProps} />
						<BracketAnimalCard node={byPos.get('DS')} role="Abuelo Mat. (DS)" isMaleDefault {...cardProps} />
						<BracketAnimalCard node={byPos.get('DD')} role="Abuela Mat. (DD)" isMaleDefault={false} {...cardProps} />
					</Stack>
					<Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(4, max-content)', gap: 2, justifyContent: 'center' }}>
						<Box sx={{ width: 200 }}><ConnectorFork color="#0284c7" orientation="vertical" /></Box>
						<Box sx={{ width: 200 }}><ConnectorFork color="#0284c7" orientation="vertical" /></Box>
						<Box sx={{ width: 200 }}><ConnectorFork color="#db2777" orientation="vertical" /></Box>
						<Box sx={{ width: 200 }}><ConnectorFork color="#db2777" orientation="vertical" /></Box>
					</Box>
					<Stack direction="row" spacing={1.5} justifyContent="center" flexWrap="wrap">
						<BracketAnimalCard node={byPos.get('SSS')} role="Bisabuelo SSS" isMaleDefault {...cardProps} />
						<BracketAnimalCard node={byPos.get('SSD')} role="Bisabuela SSD" isMaleDefault={false} {...cardProps} />
						<BracketAnimalCard node={byPos.get('SDS')} role="Bisabuelo SDS" isMaleDefault {...cardProps} />
						<BracketAnimalCard node={byPos.get('SDD')} role="Bisabuela SDD" isMaleDefault={false} {...cardProps} />
						<BracketAnimalCard node={byPos.get('DSS')} role="Bisabuelo DSS" isMaleDefault {...cardProps} />
						<BracketAnimalCard node={byPos.get('DSD')} role="Bisabuela DSD" isMaleDefault={false} {...cardProps} />
						<BracketAnimalCard node={byPos.get('DDS')} role="Bisabuelo DDS" isMaleDefault {...cardProps} />
						<BracketAnimalCard node={byPos.get('DDD')} role="Bisabuela DDD" isMaleDefault={false} {...cardProps} />
					</Stack>
				</Box>
			)}
		</Box>
	);
}
