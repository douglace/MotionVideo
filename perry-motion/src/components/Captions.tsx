import React from 'react';
import {interpolate, useCurrentFrame} from 'remotion';
import {C, FONT} from './kit';
import {CaptionChunk} from '../timeline';

const render = (text: string) =>
	text.split(/(\*[^*]+\*)/).map((part, i) =>
		part.startsWith('*') ? (
			<span key={i} style={{color: C.gold}}>
				{part.slice(1, -1)}
			</span>
		) : (
			<span key={i}>{part}</span>
		),
	);

/** Sous-titres par petits groupes de mots, avec un léger "pop". */
export const Captions: React.FC<{chunks: CaptionChunk[]; top?: number}> = ({chunks, top = 1450}) => {
	const frame = useCurrentFrame();
	const cur = chunks.find((c) => frame >= c.from && frame < c.to);
	if (!cur) return null;
	const local = frame - cur.from;
	const s = interpolate(local, [0, 4], [0.86, 1], {extrapolateRight: 'clamp'});
	const o = interpolate(local, [0, 3], [0, 1], {extrapolateRight: 'clamp'});
	return (
		<div style={{position: 'absolute', top, left: 60, right: 60, display: 'flex', justifyContent: 'center'}}>
			<div
				style={{
					fontFamily: FONT,
					fontWeight: 900,
					fontSize: 74,
					lineHeight: 1.1,
					textAlign: 'center',
					color: C.white,
					background: 'rgba(23,22,26,0.82)',
					padding: '14px 34px 20px',
					borderRadius: 14,
					transform: `scale(${s})`,
					opacity: o,
				}}
			>
				{render(cur.text)}
			</div>
		</div>
	);
};
