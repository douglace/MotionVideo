import React from 'react';
import {AbsoluteFill, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig, Easing} from 'remotion';

export const C = {
	paper: '#F1E4CB',
	paperDark: '#E2CFAB',
	ink: '#17161A',
	inkSoft: '#2B2A30',
	red: '#C4372B',
	gold: '#E0A84A',
	sea: '#34505C',
	seaLight: '#5C7B86',
	white: '#FFF8EC',
};

export const FONT = 'InterDisplay, Inter, "Helvetica Neue", Arial, sans-serif';
export const JP = '"Hiragino Mincho ProN", "Yu Mincho", "Noto Serif JP", "IPAGothic", serif';

export const FontFaces: React.FC = () => (
	<style>{`
@font-face { font-family: 'InterDisplay'; font-weight: 500; src: url('${staticFile('fonts/InterDisplay-Medium.otf')}'); }
@font-face { font-family: 'InterDisplay'; font-weight: 700; src: url('${staticFile('fonts/InterDisplay-Bold.otf')}'); }
@font-face { font-family: 'InterDisplay'; font-weight: 900; src: url('${staticFile('fonts/InterDisplay-Black.otf')}'); }
`}</style>
);

export const ease = Easing.bezier(0.22, 1, 0.36, 1);

/** 0 -> 1 entre deux frames, avec easing doux. */
export const prog = (frame: number, a: number, b: number) =>
	interpolate(frame, [a, b], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease});

export const useSpring = (delay: number, damping = 14) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	return spring({frame: frame - delay, fps, config: {damping, mass: 0.8}});
};

/** Grain papier par-dessus tout. */
export const Grain: React.FC<{opacity?: number}> = ({opacity = 0.18}) => (
	<AbsoluteFill style={{pointerEvents: 'none', mixBlendMode: 'multiply', opacity}}>
		<svg width="100%" height="100%">
			<filter id="grain">
				<feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" stitchTiles="stitch" />
				<feColorMatrix type="saturate" values="0" />
			</filter>
			<rect width="100%" height="100%" filter="url(#grain)" />
		</svg>
	</AbsoluteFill>
);

/** Fondu d'entrée/sortie d'une scène. */
export const SceneFade: React.FC<{duration: number; children: React.ReactNode; inF?: number; outF?: number}> = ({
	duration,
	children,
	inF = 8,
	outF = 8,
}) => {
	const frame = useCurrentFrame();
	const o = interpolate(frame, [0, inF, duration - outF, duration], [0, 1, 1, 0], {
		extrapolateLeft: 'clamp',
		extrapolateRight: 'clamp',
	});
	return <AbsoluteFill style={{opacity: o}}>{children}</AbsoluteFill>;
};

/** Petit bandeau en haut, présent partout. */
export const TopLabel: React.FC<{dark?: boolean}> = ({dark}) => (
	<div
		style={{
			position: 'absolute',
			top: 90,
			width: '100%',
			textAlign: 'center',
			fontFamily: FONT,
			fontWeight: 700,
			fontSize: 26,
			letterSpacing: 8,
			color: dark ? C.paper : C.ink,
			opacity: 0.7,
		}}
	>
		JAPON · 1853 — 1868
	</div>
);

/** Carte date / titre qui tombe avec un rebond. */
export const Card: React.FC<{kicker: string; title: string; delay: number; top?: number; dark?: boolean; big?: number}> = ({
	kicker,
	title,
	delay,
	top = 300,
	dark = true,
	big = 120,
}) => {
	const frame = useCurrentFrame();
	const s = useSpring(delay, 12);
	const line = prog(frame, delay + 6, delay + 22);
	return (
		<div
			style={{
				position: 'absolute',
				top,
				left: 0,
				right: 0,
				display: 'flex',
				justifyContent: 'center',
				transform: `translateY(${(1 - s) * -80}px) scale(${0.85 + 0.15 * s})`,
				opacity: s,
			}}
		>
			<div
				style={{
					background: dark ? C.ink : C.paper,
					color: dark ? C.paper : C.ink,
					padding: '34px 60px 40px',
					borderRadius: 10,
					textAlign: 'center',
					fontFamily: FONT,
					boxShadow: '0 20px 60px rgba(0,0,0,0.25)',
				}}
			>
				<div style={{fontSize: 30, fontWeight: 700, letterSpacing: 6, color: C.gold}}>{kicker}</div>
				<div style={{height: 4, background: C.red, margin: '16px auto 10px', width: `${line * 100}%`}} />
				<div style={{fontSize: big, fontWeight: 900, letterSpacing: -2, lineHeight: 1}}>{title}</div>
			</div>
		</div>
	);
};

/** Soleil rouge. */
export const Sun: React.FC<{x: number; y: number; r: number; color?: string}> = ({x, y, r, color = C.red}) => (
	<circle cx={x} cy={y} r={r} fill={color} />
);

/** Vagues : lignes sinusoïdales qui défilent. */
export const Waves: React.FC<{y: number; rows?: number; color?: string; speed?: number}> = ({
	y,
	rows = 9,
	color = C.ink,
	speed = 1,
}) => {
	const frame = useCurrentFrame();
	return (
		<g>
			{Array.from({length: rows}).map((_, i) => {
				const yy = y + 40 + i * (28 + i * 10);
				const amp = 4 + i * 2.2;
				const len = 90 + i * 30;
				const phase = (frame * speed * (1 + i * 0.25)) % len;
				let d = `M ${-len * 2 + phase} ${yy}`;
				for (let x = -len * 2 + phase; x < 1080 + len * 2; x += len / 2) {
					d += ` q ${len / 4} ${-amp} ${len / 2} 0`;
				}
				return <path key={i} d={d} stroke={color} strokeWidth={2 + i * 0.6} fill="none" opacity={0.25 + i * 0.06} />;
			})}
		</g>
	);
};

/** Navire noir à vapeur (silhouette) avec fumée. */
export const Ship: React.FC<{x: number; y: number; scale: number; smokeSeed?: number; color?: string}> = ({
	x,
	y,
	scale,
	smokeSeed = 0,
	color = C.ink,
}) => {
	const frame = useCurrentFrame();
	const bob = Math.sin((frame + smokeSeed * 20) / 18) * 3;
	return (
		<g transform={`translate(${x} ${y + bob}) scale(${scale})`}>
			{/* fumée */}
			{Array.from({length: 7}).map((_, i) => {
				const life = 70;
				const t = ((frame + i * 10 + smokeSeed * 13) % life) / life;
				return (
					<circle
						key={i}
						cx={10 + t * 90}
						cy={-150 - t * 170}
						r={14 + t * 46}
						fill={color}
						opacity={(1 - t) * 0.55}
					/>
				);
			})}
			{/* mâts */}
			<rect x={-110} y={-200} width={6} height={200} fill={color} />
			<rect x={90} y={-180} width={6} height={180} fill={color} />
			<rect x={-150} y={-160} width={86} height={4} fill={color} />
			<rect x={56} y={-145} width={74} height={4} fill={color} />
			{/* cheminée */}
			<rect x={-8} y={-150} width={34} height={110} fill={color} />
			{/* roue à aubes */}
			<path d="M -40 -40 a 40 40 0 0 1 80 0 z" fill={color} />
			{/* coque */}
			<path d="M -220 -40 L 230 -40 L 200 20 L -190 20 Z" fill={color} />
			<rect x={-200} y={-30} width={400} height={6} fill={C.paper} opacity={0.25} />
		</g>
	);
};

/** Barque du pêcheur, vue de près. */
export const Boat: React.FC<{x: number; y: number; scale?: number; color?: string}> = ({x, y, scale = 1, color = C.ink}) => {
	const frame = useCurrentFrame();
	const rot = Math.sin(frame / 22) * 2.5;
	const bob = Math.sin(frame / 15) * 6;
	return (
		<g transform={`translate(${x} ${y + bob}) rotate(${rot}) scale(${scale})`}>
			{/* filet */}
			<path d="M 120 -60 Q 260 40 300 120" stroke={color} strokeWidth={3} fill="none" strokeDasharray="10 8" />
			{/* pêcheur */}
			<circle cx={40} cy={-150} r={26} fill={color} />
			<path d="M 0 -128 L 80 -128 L 40 -168 Z" fill={color} />
			<path d="M 10 -120 L 80 -120 L 100 -40 L 0 -40 Z" fill={color} />
			<path d="M 70 -110 L 140 -70" stroke={color} strokeWidth={14} strokeLinecap="round" />
			{/* coque */}
			<path d="M -220 -40 L 260 -40 Q 230 30 160 40 L -150 40 Q -210 20 -220 -40 Z" fill={color} />
		</g>
	);
};

/** Emblème rond inspiré des blasons japonais (forme abstraite à trois feuilles). */
export const Crest: React.FC<{size: number; color?: string; split?: number}> = ({size, color = C.gold, split = 0}) => {
	const leaf = 'M 0 0 C -60 -40 -60 -120 0 -150 C 60 -120 60 -40 0 0 Z';
	const half = (side: -1 | 1) => (
		<g transform={`translate(${side * split * 140} ${split * 60}) rotate(${side * split * 12})`}>
			<clipPath id={`half${side}`}>
				<rect x={side === -1 ? -200 : 0} y={-200} width={200} height={400} />
			</clipPath>
			<g clipPath={`url(#half${side})`}>
				<circle r={180} fill="none" stroke={color} strokeWidth={18} />
				{[0, 120, 240].map((a) => (
					<path key={a} d={leaf} fill={color} transform={`rotate(${a})`} />
				))}
				<circle r={18} fill={color} />
			</g>
		</g>
	);
	return (
		<svg width={size} height={size} viewBox="-220 -220 440 440" style={{overflow: 'visible'}}>
			{half(-1)}
			{half(1)}
		</svg>
	);
};

export const BigText: React.FC<{
	children: React.ReactNode;
	delay: number;
	top: number;
	size?: number;
	color?: string;
	weight?: number;
	tracking?: number;
}> = ({children, delay, top, size = 120, color = C.ink, weight = 900, tracking = -2}) => {
	const s = useSpring(delay, 13);
	return (
		<div
			style={{
				position: 'absolute',
				top,
				width: '100%',
				textAlign: 'center',
				fontFamily: FONT,
				fontWeight: weight,
				fontSize: size,
				letterSpacing: tracking,
				lineHeight: 1.02,
				color,
				opacity: s,
				transform: `translateY(${(1 - s) * 60}px)`,
			}}
		>
			{children}
		</div>
	);
};
