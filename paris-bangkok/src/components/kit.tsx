import React from 'react';
import {AbsoluteFill, Easing, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';

// Identité de la série « Et si tu vivais ailleurs ? »
export const C = {
	night: '#0B1433',
	night2: '#14214D',
	nightSoft: '#1E2C5E',
	gold: '#FFC94A',
	white: '#FFFFFF',
	cream: '#FFF4E0',
	ink: '#0A0F24',
	// France
	frBlue: '#2F5BEA',
	frBlueDark: '#1D3C9E',
	frRed: '#EF4444',
	// Thaïlande
	thRed: '#C8193C',
	thBordeaux: '#8C1D3A',
	thNavy: '#25295E',
	green: '#3DDC84',
	skin: '#8A5537',
	skinShade: '#74452B',
	hair: '#1A1330',
};

export const FONT = 'InterDisplay, Inter, "Helvetica Neue", Arial, sans-serif';

export const FontFaces: React.FC = () => (
	<style>{`
@font-face { font-family: 'InterDisplay'; font-weight: 500; src: url('${staticFile('fonts/InterDisplay-Medium.otf')}'); }
@font-face { font-family: 'InterDisplay'; font-weight: 700; src: url('${staticFile('fonts/InterDisplay-Bold.otf')}'); }
@font-face { font-family: 'InterDisplay'; font-weight: 900; src: url('${staticFile('fonts/InterDisplay-Black.otf')}'); }
`}</style>
);

export const ease = Easing.bezier(0.22, 1, 0.36, 1);
export const easeInOut = Easing.bezier(0.65, 0, 0.35, 1);

/** 0 -> 1 entre deux frames. */
export const prog = (frame: number, a: number, b: number, e = ease) =>
	interpolate(frame, [a, b], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: e});

export const useSpring = (delay: number, damping = 12, mass = 0.8) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	return spring({frame: frame - delay, fps, config: {damping, mass}});
};

/** Formate 1000000 -> "1 000 000" avec espaces insécables. */
export const fmt = (n: number) =>
	Math.round(n)
		.toString()
		.replace(/\B(?=(\d{3})+(?!\d))/g, ' ');

/** Fond bleu nuit, halo doux et grain. */
export const NightBg: React.FC<{tint?: string; desat?: number}> = ({tint = C.night, desat = 0}) => {
	const frame = useCurrentFrame();
	const x = 50 + Math.sin(frame / 70) * 8;
	const y = 40 + Math.cos(frame / 90) * 6;
	return (
		<AbsoluteFill
			style={{
				background: `radial-gradient(circle at ${x}% ${y}%, ${C.nightSoft} 0%, ${tint} 55%, #060B1F 100%)`,
				filter: desat ? `saturate(${1 - desat})` : undefined,
			}}
		/>
	);
};

export const Grain: React.FC<{opacity?: number}> = ({opacity = 0.12}) => {
	const frame = useCurrentFrame();
	return (
		<AbsoluteFill style={{pointerEvents: 'none', mixBlendMode: 'overlay', opacity}}>
			<svg width="100%" height="100%">
				<filter id="grainf">
					<feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed={frame % 6} stitchTiles="stitch" />
					<feColorMatrix type="saturate" values="0" />
				</filter>
				<rect width="100%" height="100%" filter="url(#grainf)" />
			</svg>
		</AbsoluteFill>
	);
};

export const SceneFade: React.FC<{duration: number; children: React.ReactNode; inF?: number; outF?: number}> = ({
	duration,
	children,
	inF = 6,
	outF = 6,
}) => {
	const frame = useCurrentFrame();
	const o = interpolate(frame, [0, inF, duration - outF, duration], [0, 1, 1, 0], {
		extrapolateLeft: 'clamp',
		extrapolateRight: 'clamp',
	});
	return <AbsoluteFill style={{opacity: o}}>{children}</AbsoluteFill>;
};

/** Bandeau de série en haut (hors zone d'interface). */
export const SeriesTag: React.FC<{opacity?: number}> = ({opacity = 0.75}) => (
	<div
		style={{
			position: 'absolute',
			top: 150,
			width: '100%',
			textAlign: 'center',
			fontFamily: FONT,
			fontWeight: 700,
			fontSize: 24,
			letterSpacing: 7,
			color: C.white,
			opacity,
			textShadow: '0 2px 10px rgba(0,0,0,0.5)',
		}}
	>
		ET SI TU VIVAIS AILLEURS ? · ÉP. 01
	</div>
);

/** Titre qui monte avec un ressort. */
export const Pop: React.FC<{
	children: React.ReactNode;
	delay: number;
	top: number;
	size?: number;
	color?: string;
	weight?: number;
	tracking?: number;
	left?: number;
	right?: number;
	align?: 'center' | 'left' | 'right';
	shadow?: boolean;
}> = ({children, delay, top, size = 90, color = C.white, weight = 900, tracking = -1, left = 70, right = 70, align = 'center', shadow = true}) => {
	const s = useSpring(delay, 11);
	return (
		<div
			style={{
				position: 'absolute',
				top,
				left,
				right,
				textAlign: align,
				fontFamily: FONT,
				fontWeight: weight,
				fontSize: size,
				letterSpacing: tracking,
				lineHeight: 1.02,
				color,
				opacity: Math.min(1, s * 1.4),
				transform: `translateY(${(1 - s) * 50}px) scale(${0.9 + 0.1 * s})`,
				textShadow: shadow ? '0 6px 24px rgba(0,0,0,0.45)' : undefined,
			}}
		>
			{children}
		</div>
	);
};

/** Étiquette arrondie (pastille). */
export const Pill: React.FC<{
	children: React.ReactNode;
	delay: number;
	x: number;
	y: number;
	bg?: string;
	color?: string;
	size?: number;
	anchor?: 'center' | 'left' | 'right';
}> = ({children, delay, x, y, bg = C.white, color = C.ink, size = 40, anchor = 'center'}) => {
	const s = useSpring(delay, 10);
	const tx = anchor === 'center' ? '-50%' : anchor === 'right' ? '-100%' : '0%';
	return (
		<div
			style={{
				position: 'absolute',
				left: x,
				top: y,
				transform: `translate(${tx}, -50%) scale(${s})`,
				background: bg,
				color,
				fontFamily: FONT,
				fontWeight: 900,
				fontSize: size,
				padding: `${size * 0.28}px ${size * 0.6}px ${size * 0.34}px`,
				borderRadius: 999,
				whiteSpace: 'nowrap',
				boxShadow: '0 10px 30px rgba(0,0,0,0.35)',
				letterSpacing: 0,
			}}
		>
			{children}
		</div>
	);
};

/** Photo réelle dans un cadre arrondi, avec léger mouvement (parallaxe / Ken Burns). */
export const Photo: React.FC<{
	src: string;
	x: number;
	y: number;
	w: number;
	h: number;
	delay?: number;
	radius?: number;
	border?: string;
	zoom?: [number, number];
	pan?: [number, number];
	rotate?: number;
	focus?: string;
	dur?: number;
	style?: React.CSSProperties;
	from?: 'up' | 'down' | 'left' | 'right' | 'scale';
}> = ({src, x, y, w, h, delay = 0, radius = 36, border, zoom = [1.08, 1.18], pan = [-20, 20], rotate = 0, focus = '50% 50%', dur = 240, style, from = 'scale'}) => {
	const frame = useCurrentFrame();
	const s = useSpring(delay, 13);
	const t = prog(frame, delay, delay + dur, Easing.linear);
	const z = zoom[0] + (zoom[1] - zoom[0]) * t;
	const px = pan[0] + (pan[1] - pan[0]) * t;
	const off = {
		up: `translateY(${(1 - s) * -160}px)`,
		down: `translateY(${(1 - s) * 160}px)`,
		left: `translateX(${(1 - s) * -260}px)`,
		right: `translateX(${(1 - s) * 260}px)`,
		scale: `scale(${0.6 + 0.4 * s})`,
	}[from];
	return (
		<div
			style={{
				position: 'absolute',
				left: x,
				top: y,
				width: w,
				height: h,
				borderRadius: radius,
				overflow: 'hidden',
				opacity: Math.min(1, s * 1.5),
				transform: `${off} rotate(${rotate}deg)`,
				boxShadow: '0 24px 60px rgba(0,0,0,0.45)',
				border: border ? `8px solid ${border}` : undefined,
				background: C.nightSoft,
				...style,
			}}
		>
			<Img
				src={staticFile(`img/${src}.jpg`)}
				style={{
					width: '100%',
					height: '100%',
					objectFit: 'cover',
					objectPosition: focus,
					transform: `scale(${z}) translateX(${px}px)`,
				}}
			/>
		</div>
	);
};

/** Drapeaux (SVG). */
export const FlagFR: React.FC<{w: number}> = ({w}) => (
	<svg width={w} height={(w * 2) / 3} viewBox="0 0 3 2" style={{borderRadius: w * 0.08, display: 'block'}}>
		<rect width="1" height="2" fill="#002395" />
		<rect x="1" width="1" height="2" fill="#FFFFFF" />
		<rect x="2" width="1" height="2" fill="#ED2939" />
	</svg>
);

export const FlagTH: React.FC<{w: number}> = ({w}) => (
	<svg width={w} height={(w * 2) / 3} viewBox="0 0 9 6" style={{borderRadius: w * 0.08, display: 'block'}}>
		<rect width="9" height="6" fill="#A51931" />
		<rect y="1" width="9" height="4" fill="#F4F5F8" />
		<rect y="2" width="9" height="2" fill="#2D2A4A" />
	</svg>
);

/** Billet stylisé. */
export const Bill: React.FC<{x: number; y: number; r: number; s?: number; color?: string}> = ({x, y, r, s = 1, color = '#4CC38A'}) => (
	<g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
		<rect x={-70} y={-36} width={140} height={72} rx={14} fill={color} />
		<rect x={-60} y={-27} width={120} height={54} rx={10} fill="none" stroke="#E9FFF2" strokeWidth={3} opacity={0.7} />
		<circle r={17} fill="#E9FFF2" opacity={0.85} />
		<text y={7} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={20} fill={color}>
			F
		</text>
	</g>
);

/** Pièce. */
export const Coin: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
	<g transform={`translate(${x} ${y}) scale(${s})`}>
		<circle r={22} fill="#E8A92B" />
		<circle r={16} fill={C.gold} />
		<rect x={-3} y={-9} width={6} height={18} rx={3} fill="#E8A92B" />
	</g>
);

/** Portefeuille arrondi. squash = déformation élastique. */
export const Wallet: React.FC<{x: number; y: number; s?: number; squash?: number; color?: string; open?: number}> = ({
	x,
	y,
	s = 1,
	squash = 0,
	color = '#7A4A2A',
	open = 0,
}) => (
	<g transform={`translate(${x} ${y}) scale(${s * (1 + squash * 0.12)} ${s * (1 - squash * 0.12)})`}>
		<rect x={-80} y={-52 - open * 10} width={150} height={40} rx={10} fill="#4CC38A" />
		<rect x={-90} y={-50} width={180} height={110} rx={28} fill={color} />
		<rect x={20} y={-14} width={80} height={44} rx={20} fill="#5E3820" />
		<circle cx={46} cy={8} r={9} fill={C.gold} />
	</g>
);

export type Outfit = {main: string; accent: string; accent2: string; legs: string};
export const OUTFIT = {
	base: {main: '#F2A93B', accent: '#FFFFFF', accent2: '#25295E', legs: '#25295E'} as Outfit,
	paris: {main: '#2F5BEA', accent: '#FFFFFF', accent2: '#EF4444', legs: '#1B2550'} as Outfit,
	bangkok: {main: '#8C1D3A', accent: '#25295E', accent2: '#FFFFFF', legs: '#25295E'} as Outfit,
	parisLight: {main: '#5B7FF0', accent: '#FFFFFF', accent2: '#EF4444', legs: '#C9B79C'} as Outfit,
};

export type Mood = 'happy' | 'neutral' | 'worried' | 'think' | 'wow';
export type Pose = 'idle' | 'hold' | 'chin' | 'wave' | 'give' | 'eat';

/**
 * Personnage principal : formes très arrondies, même visage dans tout l'épisode.
 * Origine = entre les pieds. Hauteur ~ 430 px à s = 1.
 */
export const Buddy: React.FC<{
	x: number;
	y: number;
	s?: number;
	outfit?: Outfit;
	mood?: Mood;
	pose?: Pose;
	look?: number; // -1 gauche, 1 droite
	flip?: boolean;
	seed?: number;
	jump?: number;
	lean?: number;
	children?: React.ReactNode; // objet tenu (dans le repère de la main droite)
	coat?: boolean;
}> = ({x, y, s = 1, outfit = OUTFIT.base, mood = 'neutral', pose = 'idle', look = 0, flip = false, seed = 0, jump = 0, lean = 0, children, coat = false}) => {
	const frame = useCurrentFrame();
	const f = frame + seed * 37;
	const breathe = Math.sin(f / 14) * 0.012;
	const blink = f % 110 > 104 ? 0.15 : 1;
	const sway = Math.sin(f / 20) * 3;
	const armL = pose === 'wave' ? -140 + Math.sin(f / 4) * 18 : pose === 'chin' ? -20 : 14 + sway;
	const armR =
		pose === 'hold' || pose === 'give'
			? -70
			: pose === 'chin'
				? 120
				: pose === 'eat'
					? -110 + Math.sin(f / 6) * 15
					: -14 - sway;
	const lx = look * 7;
	const brow = mood === 'worried' ? 1 : mood === 'think' ? 0.5 : mood === 'wow' ? -0.6 : 0;
	const mouth =
		mood === 'happy'
			? 'M -26 34 Q 0 62 26 34 Z'
			: mood === 'worried'
				? 'M -20 46 Q -10 36 0 44 Q 10 52 20 42'
				: mood === 'wow'
					? ''
					: mood === 'think'
						? 'M -6 44 Q 6 38 18 42'
						: 'M -18 40 Q 0 50 18 40';
	return (
		<g transform={`translate(${x} ${y - jump}) scale(${(flip ? -1 : 1) * s} ${s}) rotate(${lean})`}>
			{/* ombre */}
			<ellipse cx={0} cy={4} rx={95 - jump * 0.1} ry={16} fill="#000" opacity={0.22} />
			{/* jambes */}
			<rect x={-52} y={-110} width={42} height={112} rx={21} fill={outfit.legs} />
			<rect x={10} y={-110} width={42} height={112} rx={21} fill={outfit.legs} />
			<ellipse cx={-36} cy={-4} rx={34} ry={16} fill="#20172A" />
			<ellipse cx={36} cy={-4} rx={34} ry={16} fill="#20172A" />
			<g transform={`translate(0 -100) scale(${1 + breathe} ${1 - breathe}) translate(0 100)`}>
				{/* bras gauche (côté écran gauche) */}
				<g transform={`translate(-78 -250) rotate(${armL})`}>
					<rect x={-19} y={-6} width={38} height={120} rx={19} fill={outfit.main} />
					<circle cx={0} cy={118} r={22} fill={C.skin} />
				</g>
				{/* corps */}
				<rect x={-92} y={-290} width={184} height={200} rx={70} fill={outfit.main} />
				{coat ? <rect x={-92} y={-290} width={184} height={200} rx={70} fill="none" stroke={outfit.accent2} strokeWidth={10} opacity={0.6} /> : null}
				{/* col + touches de couleur */}
				<path d="M -42 -288 Q 0 -240 42 -288" stroke={outfit.accent} strokeWidth={14} fill="none" strokeLinecap="round" />
				<rect x={-92} y={-176} width={184} height={16} fill={outfit.accent} opacity={0.9} />
				<rect x={-92} y={-158} width={184} height={8} fill={outfit.accent2} opacity={0.9} />
				{/* tête */}
				<g transform={`translate(0 -372) rotate(${look * 4 + (pose === 'chin' ? 6 : 0)})`}>
					<circle r={84} fill={C.skin} />
					<circle cx={-82} cy={6} r={16} fill={C.skinShade} />
					<circle cx={82} cy={6} r={16} fill={C.skinShade} />
					{/* cheveux : calotte arrondie */}
					<path d="M -84 -6 Q -90 -96 0 -100 Q 90 -96 84 -6 Q 60 -54 0 -52 Q -60 -54 -84 -6 Z" fill={C.hair} />
					{/* sourcils */}
					<rect x={-46} y={-30 - brow * 4} width={30} height={8} rx={4} fill={C.hair} transform={`rotate(${brow * 14} -31 -26)`} />
					<rect x={16} y={-30 - brow * 4} width={30} height={8} rx={4} fill={C.hair} transform={`rotate(${-brow * 14} 31 -26)`} />
					{/* yeux */}
					<ellipse cx={-30 + lx} cy={0} rx={12} ry={15 * blink} fill="#120B1E" />
					<ellipse cx={30 + lx} cy={0} rx={12} ry={15 * blink} fill="#120B1E" />
					<circle cx={-26 + lx} cy={-5} r={4} fill="#fff" opacity={blink} />
					<circle cx={34 + lx} cy={-5} r={4} fill="#fff" opacity={blink} />
					{/* joues */}
					<circle cx={-52} cy={26} r={12} fill="#E0705A" opacity={0.35} />
					<circle cx={52} cy={26} r={12} fill="#E0705A" opacity={0.35} />
					{/* bouche */}
					{mood === 'wow' ? (
						<ellipse cx={0} cy={44} rx={12} ry={15} fill="#3A1020" />
					) : (
						<path
							d={mouth}
							fill={mood === 'happy' ? '#3A1020' : 'none'}
							stroke="#3A1020"
							strokeWidth={mood === 'happy' ? 0 : 7}
							strokeLinecap="round"
						/>
					)}
				</g>
				{/* bras droit + objet */}
				<g transform={`translate(78 -250) rotate(${armR})`}>
					<rect x={-19} y={-6} width={38} height={120} rx={19} fill={outfit.main} />
					<circle cx={0} cy={118} r={22} fill={C.skin} />
					<g transform={`translate(0 130) rotate(${-armR})`}>{children}</g>
				</g>
			</g>
		</g>
	);
};

/** Fond de demi-écran coloré (pour les comparaisons Paris / Bangkok). */
export const HalfLabel: React.FC<{text: string; y: number; color: string; delay: number; flag: 'fr' | 'th'}> = ({text, y, color, delay, flag}) => {
	const s = useSpring(delay, 12);
	return (
		<div
			style={{
				position: 'absolute',
				left: 60,
				top: y,
				display: 'flex',
				alignItems: 'center',
				gap: 18,
				transform: `translateX(${(1 - s) * -200}px)`,
				opacity: s,
			}}
		>
			{flag === 'fr' ? <FlagFR w={64} /> : <FlagTH w={64} />}
			<div
				style={{
					fontFamily: FONT,
					fontWeight: 900,
					fontSize: 46,
					color: C.white,
					background: color,
					padding: '6px 22px 10px',
					borderRadius: 16,
					letterSpacing: 1,
				}}
			>
				{text}
			</div>
		</div>
	);
};
