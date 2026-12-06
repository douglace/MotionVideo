import React, {useMemo} from 'react';
import {geoGraticule10, geoInterpolate, geoOrthographic, geoPath} from 'd3-geo';
import {feature} from 'topojson-client';
import world from 'world-atlas/countries-110m.json';
import {C} from './kit';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const countries = (feature(world as any, (world as any).objects.countries) as any).features as any[];

export const PARIS: [number, number] = [2.35, 48.86];
export const BANGKOK: [number, number] = [100.5, 13.75];

/**
 * Globe orthographique (effet 3D) : océan dégradé, continents texturés,
 * pays mis en avant, marqueurs et trajectoire lumineuse.
 */
export const Globe: React.FC<{
	cx: number;
	cy: number;
	r: number;
	lon: number;
	lat: number;
	highlight?: Record<string, {color: string; amount: number}>;
	markers?: {at: [number, number]; color: string; amount: number; pulse: number}[];
	arc?: number; // 0..1 progression de la trajectoire Paris -> Bangkok
	idPrefix?: string;
	simple?: boolean;
}> = ({cx, cy, r, lon, lat, highlight = {}, markers = [], arc = 0, idPrefix = 'g', simple = false}) => {
	const proj = useMemo(() => geoOrthographic().scale(r).translate([cx, cy]).clipAngle(90), [r, cx, cy]);
	proj.rotate([-lon, -lat]);
	const path = geoPath(proj);
	const grat = path(geoGraticule10()) ?? '';
	const interp = geoInterpolate(PARIS, BANGKOK);
	const N = 60;
	const pts = Array.from({length: Math.max(2, Math.round(N * arc))}, (_, i) => interp((i / N) * 1));
	const arcD = arc > 0.01 ? path({type: 'LineString', coordinates: pts}) ?? '' : '';
	const head = arc > 0.01 ? proj(pts[pts.length - 1]) : null;
	return (
		<g>
			<defs>
				<radialGradient id={`${idPrefix}-ocean`} cx="38%" cy="32%" r="75%">
					<stop offset="0" stopColor="#2D6FD6" />
					<stop offset="0.6" stopColor="#123A8C" />
					<stop offset="1" stopColor="#061A4A" />
				</radialGradient>
				<radialGradient id={`${idPrefix}-shade`} cx="35%" cy="30%" r="80%">
					<stop offset="0.55" stopColor="#000" stopOpacity="0" />
					<stop offset="1" stopColor="#000" stopOpacity="0.55" />
				</radialGradient>
				<pattern id={`${idPrefix}-tex`} width="10" height="10" patternUnits="userSpaceOnUse">
					<rect width="10" height="10" fill="#3E8E6A" />
					<circle cx="3" cy="3" r="1.4" fill="#4FA57C" />
					<circle cx="8" cy="7" r="1" fill="#357A5B" />
				</pattern>
				<filter id={`${idPrefix}-glow`} x="-50%" y="-50%" width="200%" height="200%">
					<feGaussianBlur stdDeviation="6" result="b" />
					<feMerge>
						<feMergeNode in="b" />
						<feMergeNode in="SourceGraphic" />
					</feMerge>
				</filter>
			</defs>
			<circle cx={cx} cy={cy} r={r * 1.08} fill="#3F7BFF" opacity={0.12} />
			<circle cx={cx} cy={cy} r={r} fill={`url(#${idPrefix}-ocean)`} />
			{simple ? null : <path d={grat} stroke="#9CC2FF" strokeOpacity={0.12} strokeWidth={1.5} fill="none" />}
			{countries.map((c) => {
				const h = highlight[String(c.id)];
				const d = path(c);
				if (!d) return null;
				return (
					<path
						key={c.id}
						d={d}
						fill={h && h.amount > 0 ? h.color : `url(#${idPrefix}-tex)`}
						fillOpacity={h ? 0.55 + 0.45 * h.amount : 1}
						stroke={h && h.amount > 0 ? '#FFFFFF' : '#2C6B50'}
						strokeWidth={h && h.amount > 0 ? 2.5 : 0.8}
						strokeOpacity={simple ? 0.4 : 0.7}
						filter={h && h.amount > 0.5 ? `url(#${idPrefix}-glow)` : undefined}
					/>
				);
			})}
			<circle cx={cx} cy={cy} r={r} fill={`url(#${idPrefix}-shade)`} />
			{arcD ? (
				<path d={arcD} stroke={C.gold} strokeWidth={7} fill="none" strokeLinecap="round" filter={`url(#${idPrefix}-glow)`} strokeDasharray="2 16" />
			) : null}
			{head ? <circle cx={head[0]} cy={head[1]} r={10} fill={C.gold} filter={`url(#${idPrefix}-glow)`} /> : null}
			{markers.map((m, i) => {
				const p = proj(m.at);
				const rot = proj.rotate();
				// visible seulement sur la face avant
				const dlon = ((m.at[0] + rot[0] + 540) % 360) - 180;
				if (!p || Math.abs(dlon) > 85 || m.amount <= 0) return null;
				return (
					<g key={i} transform={`translate(${p[0]} ${p[1]}) scale(${m.amount})`}>
						<circle r={18 + m.pulse * 40} fill="none" stroke={m.color} strokeWidth={4} opacity={1 - m.pulse} />
						<circle r={18} fill={m.color} stroke="#fff" strokeWidth={5} />
						<circle r={6} fill="#fff" />
					</g>
				);
			})}
			<circle cx={cx} cy={cy} r={r} fill="none" stroke="#9CC2FF" strokeOpacity={0.35} strokeWidth={3} />
		</g>
	);
};
