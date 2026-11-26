import React from 'react';
import { Box, Typography } from '@mui/material';
import type { Ing02Destination } from './ing02SheetModel';

/**
 * Where the troop goes, on a sheet printed from an order: a black-and-white badge (filled when the
 * destination is decided) and the rules in plain words, the same as the ING-03 prints them. A blank
 * sheet does not carry it: the destination is chosen when the scanned purchase is reviewed.
 */
export const Ing02DestinationBand: React.FC<{ destination: Ing02Destination }> = ({ destination }) => (
	<table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: '10px', border: '2px solid #000', color: '#000' }}>
		<tbody>
			<tr>
				<td style={{ width: '14%', backgroundColor: '#000', padding: '4px 8px', verticalAlign: 'middle' }}>
					<Typography sx={{ color: '#fff', fontWeight: 900, fontSize: '0.62rem', textTransform: 'uppercase', lineHeight: 1.2 }}>
						Destino
						<br />
						<span style={{ fontSize: '0.5rem', fontWeight: 600 }}>de la tropa</span>
					</Typography>
				</td>
				<td style={{ padding: '5px 10px', verticalAlign: 'middle' }}>
					<Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1 }}>
						<Box
							component="span"
							sx={{
								flexShrink: 0,
								border: '1.5px solid #000',
								px: 0.75,
								py: '1px',
								fontSize: '0.56rem',
								fontWeight: 900,
								letterSpacing: '0.4px',
								bgcolor: destination.decided ? '#000' : '#fff',
								color: destination.decided ? '#fff' : '#000'
							}}
						>
							{destination.tag}
						</Box>
						<Box>
							{destination.rules.map((rule) => (
								<Typography key={rule} sx={{ fontSize: '0.7rem', fontWeight: 700, color: '#000', lineHeight: 1.35 }}>
									{rule}
								</Typography>
							))}
							{destination.note && (
								<Typography sx={{ fontSize: '0.6rem', fontWeight: 500, color: '#333', mt: 0.25 }}>{destination.note}</Typography>
							)}
						</Box>
					</Box>
				</td>
			</tr>
		</tbody>
	</table>
);

export default Ing02DestinationBand;
