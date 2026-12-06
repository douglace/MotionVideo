import React from 'react';
import {interpolate, useCurrentFrame} from 'remotion';
import {C, FONT} from './kit';
import {CaptionChunk} from '../timeline';

const nb = (t: string) => t.replace(/(\d) (\d)/g, '$1 $2');

const render = (text: string) =>
	nb(text)
		.split(/(\*[^*]+\*)/)
		.map((part, i) =>
			part.startsWith('*') ? (
				<span key={i} style={{color: C.gold}}>
					{part.slice(1, -1)}
				</span>
			) : (
				<span key={i}>{part}</span>
			),
		);

/** Sous-titres synchronisés, deux lignes max, chiffres et mots clés en jaune doré. */
export const Captions: React.FC<{chunks: CaptionChunk[]; top?: number}> = ({chunks, top = 1395}) => {
	const frame = useCurrentFrame();
	const cur = chunks.find((c) => frame >= c.from && frame < c.to);
	if (!cur) return null;
	const local = frame - cur.from;
	const s = interpolate(local, [0, 4], [0.9, 1], {extrapolateRight: 'clamp'});
	const o = interpolate(local, [0, 3], [0, 1], {extrapolateRight: 'clamp'});
	return (
		<div style={{position: 'absolute', top, left: 90, right: 130, display: 'flex', justifyContent: 'center'}}>
			<div
				style={{
					fontFamily: FONT,
					fontWeight: 900,
					fontSize: 58,
					lineHeight: 1.12,
					textAlign: 'center',
					color: C.white,
					background: 'rgba(8,12,34,0.78)',
					padding: '12px 30px 18px',
					borderRadius: 22,
					transform: `scale(${s})`,
					opacity: o,
					maxWidth: 860,
					boxShadow: '0 10px 30px rgba(0,0,0,0.3)',
				}}
			>
				{render(cur.text)}
			</div>
		</div>
	);
};
