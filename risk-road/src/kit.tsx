import React from 'react';
import {AbsoluteFill, Easing, interpolate, random, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';

export const C = {
	toi: '#16C8A8',
	toiDark: '#0E8F78',
	pote: '#FF8A3D',
	poteDark: '#C9621F',
	grey: '#5E6472',
	greyDark: '#454A56',
	greyHead: '#9AA0AC',
	skin: '#F6E7D6',
	limb: '#2A2D36',
	ink: '#12141B',
	white: '#FFFFFF',
	gold: '#FFC94A',
	goldDeep: '#D99A1E',
	red: '#E5383B',
	night: '#0E1320',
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

export const prog = (frame: number, a: number, b: number, e = ease) =>
	interpolate(frame, [a, b], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: e});

export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

export const mixColor = (c1: string, c2: string, t: number) => {
	const p = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
	const a = p(c1);
	const b = p(c2);
	return `rgb(${a.map((v, i) => Math.round(lerp(v, b[i], t))).join(',')})`;
};

export type GuyProps = {
	x: number;
	y: number;
	scale?: number;
	body?: string;
	bodyDark?: string;
	head?: string;
	/** phase de marche en radians ; undefined = immobile */
	walk?: number;
	view?: 'front' | 'back' | 'side';
	/** regard horizontal -1..1 */
	look?: number;
	/** rotation du corps entier (chute) */
	rot?: number;
	bruise?: number;
	armL?: number; // angle bras gauche (deg) remplace le balancement
	armR?: number;
	flip?: boolean;
	blink?: boolean;
	smile?: number; // -1 triste, 0 neutre, 1 sourire
	opacity?: number;
};

/** Notre personnage : corps-capsule, tête ronde, membres arrondis. */
export const Guy: React.FC<GuyProps> = ({
	x,
	y,
	scale = 1,
	body = C.grey,
	bodyDark = C.greyDark,
	head = C.skin,
	walk,
	view = 'front',
	look = 0,
	rot = 0,
	bruise = 0,
	armL,
	armR,
	flip,
	blink,
	smile = 0,
	opacity = 1,
}) => {
	const sw = walk === undefined ? 0 : Math.sin(walk);
	const bob = walk === undefined ? 0 : Math.abs(Math.cos(walk)) * -5;
	const legA = sw * 24;
	const aL = armL ?? -sw * 26;
	const aR = armR ?? sw * 26;
	const leg = (hx: number, ang: number) => {
		const r = (ang * Math.PI) / 180;
		const fx = hx + Math.sin(r) * 72;
		const fy = -66 + Math.cos(r) * 66;
		return (
			<g>
				<line x1={hx} y1={-70} x2={fx} y2={fy} stroke={C.limb} strokeWidth={17} strokeLinecap="round" />
				<ellipse cx={fx + (view === 'side' ? 7 : 0)} cy={fy + 2} rx={view === 'side' ? 15 : 12} ry={8} fill={C.ink} />
			</g>
		);
	};
	const arm = (sx: number, ang: number) => {
		const r = (ang * Math.PI) / 180;
		const ex = sx + Math.sin(r) * 58 * Math.sign(sx || 1);
		const ey = -132 + Math.cos(r) * 58;
		return (
			<g>
				<line x1={sx} y1={-132} x2={ex} y2={ey} stroke={bodyDark} strokeWidth={15} strokeLinecap="round" />
				<circle cx={ex} cy={ey} r={9} fill={head} />
			</g>
		);
	};
	const legs =
		view === 'side' ? (
			<>
				{leg(-2, -legA)}
				{leg(2, legA)}
			</>
		) : (
			<>
				{leg(-15, walk === undefined ? 0 : legA * 0.25)}
				{leg(15, walk === undefined ? 0 : -legA * 0.25)}
			</>
		);
	const eyeY = -190;
	const eyeOpen = blink ? 0.15 : 1;
	return (
		<g transform={`translate(${x} ${y}) scale(${(flip ? -1 : 1) * scale} ${scale}) rotate(${rot} 0 -40)`} opacity={opacity}>
			<ellipse cx={0} cy={4} rx={44} ry={9} fill="rgba(0,0,0,0.25)" />
			<g transform={`translate(0 ${bob})`}>
				{view === 'side' && arm(0, -aL)}
				{legs}
				<rect x={view === 'side' ? -27 : -34} y={-155} width={view === 'side' ? 54 : 68} height={96} rx={28} fill={body} />
				{view !== 'back' && (
					<rect x={view === 'side' ? 4 : -10} y={-150} width={view === 'side' ? 12 : 20} height={60} rx={8} fill={bodyDark} opacity={0.35} />
				)}
				{bruise > 0 && (
					<g opacity={bruise}>
						<g transform="translate(-14 -112) rotate(25)">
							<rect x={-13} y={-5} width={26} height={10} rx={3} fill="#F3D9B1" />
							<rect x={-5} y={-5} width={10} height={10} fill="#E9C48E" />
						</g>
						<g transform="translate(16 -82) rotate(-30)">
							<rect x={-11} y={-4} width={22} height={8} rx={3} fill="#F3D9B1" />
						</g>
						<path d="M 6 -140 l 6 6 l -4 4 l 7 7" stroke="#2B1E1E" strokeWidth={3} fill="none" opacity={0.6} />
					</g>
				)}
				{view === 'side' ? arm(0, aR) : (
					<>
						{arm(-32, aL)}
						{arm(32, aR)}
					</>
				)}
				<circle cx={0} cy={-192} r={40} fill={head} />
				{view === 'back' && <path d="M -36 -205 Q 0 -240 36 -205" stroke={bodyDark} strokeWidth={0} fill="none" />}
				{view !== 'back' && (
					<g transform={`translate(${view === 'side' ? 16 : look * 12} 0)`}>
						{view === 'front' && (
							<ellipse cx={-14} cy={eyeY} rx={5.5} ry={7 * eyeOpen} fill={C.ink} />
						)}
						<ellipse cx={view === 'side' ? 6 : 14} cy={eyeY} rx={5.5} ry={7 * eyeOpen} fill={C.ink} />
						<path
							d={`M ${view === 'side' ? -4 : -10} -170 Q ${view === 'side' ? 4 : 0} ${-170 + smile * 8} ${view === 'side' ? 12 : 10} -170`}
							stroke={C.ink}
							strokeWidth={4}
							fill="none"
							strokeLinecap="round"
						/>
						{bruise > 0.3 && <circle cx={view === 'side' ? -10 : 22} cy={-206} r={6} fill="#B85C6B" opacity={0.6 * bruise} />}
					</g>
				)}
			</g>
		</g>
	);
};

export const Toi: React.FC<GuyProps> = (p) => <Guy body={C.toi} bodyDark={C.toiDark} {...p} />;
export const Pote: React.FC<GuyProps> = (p) => <Guy body={C.pote} bodyDark={C.poteDark} {...p} />;

/** Étiquette au-dessus d'un perso */
export const Tag: React.FC<{x: number; y: number; text: string; color: string; delay: number; size?: number}> = ({
	x,
	y,
	text,
	color,
	delay,
	size = 34,
}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const s = spring({frame: frame - delay, fps, config: {damping: 10, mass: 0.6}});
	return (
		<div
			style={{
				position: 'absolute',
				left: x,
				top: y,
				transform: `translate(-50%, -100%) scale(${s})`,
				transformOrigin: '50% 100%',
				background: C.white,
				color,
				fontFamily: FONT,
				fontWeight: 900,
				fontSize: size,
				letterSpacing: 2,
				padding: '8px 18px',
				borderRadius: 14,
				boxShadow: '0 6px 0 rgba(0,0,0,0.25)',
				whiteSpace: 'nowrap',
			}}
		>
			{text}
			<div
				style={{
					position: 'absolute',
					left: '50%',
					bottom: -12,
					marginLeft: -10,
					width: 0,
					height: 0,
					borderLeft: '10px solid transparent',
					borderRight: '10px solid transparent',
					borderTop: `12px solid ${C.white}`,
				}}
			/>
		</div>
	);
};

/** Gros texte de narration, mot par mot */
export const Caption: React.FC<{text: string; from: number; to: number; top?: number; size?: number; color?: string; accent?: string}> = ({
	text,
	from,
	to,
	top = 260,
	size = 86,
	color = C.white,
	accent,
}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	if (frame < from - 2 || frame > to + 2) return null;
	const out = prog(frame, to - 8, to, Easing.in(Easing.quad));
	const words = text.split(' ');
	return (
		<div
			style={{
				position: 'absolute',
				top,
				left: 60,
				right: 60,
				textAlign: 'center',
				fontFamily: FONT,
				fontWeight: 900,
				fontSize: size,
				lineHeight: 1.05,
				letterSpacing: -1,
				color,
				opacity: 1 - out,
				transform: `translateY(${-out * 30}px)`,
				textShadow: '0 6px 24px rgba(0,0,0,0.45)',
			}}
		>
			{words.map((w, i) => {
				const s = spring({frame: frame - from - i * 3, fps, config: {damping: 11, mass: 0.5}});
				const isAccent = accent && w.replace(/[.,!?…]/g, '').toUpperCase() === accent.toUpperCase();
				return (
					<span
						key={i}
						style={{
							display: 'inline-block',
							marginRight: '0.25em',
							opacity: Math.min(1, s * 1.5),
							transform: `translateY(${(1 - s) * 40}px) scale(${0.7 + 0.3 * s})`,
							color: isAccent ? C.gold : undefined,
						}}
					>
						{w}
					</span>
				);
			})}
		</div>
	);
};

/** Pluie en traits obliques */
export const Rain: React.FC<{intensity: number; seed?: string}> = ({intensity, seed = 'r'}) => {
	const frame = useCurrentFrame();
	if (intensity <= 0.01) return null;
	const n = Math.round(160 * intensity);
	return (
		<svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
			{Array.from({length: n}).map((_, i) => {
				const sx = random(`${seed}x${i}`) * 1300 - 100;
				const sp = 70 + random(`${seed}s${i}`) * 40;
				const y0 = random(`${seed}y${i}`) * 1920;
				const y = (y0 + frame * sp) % 2100 - 100;
				const x = sx - (y / 1920) * 260;
				return (
					<line
						key={i}
						x1={x}
						y1={y}
						x2={x - 14}
						y2={y + 70}
						stroke="rgba(200,215,240,0.55)"
						strokeWidth={2.5}
						strokeLinecap="round"
					/>
				);
			})}
		</svg>
	);
};

export const Grain: React.FC<{opacity?: number}> = ({opacity = 0.1}) => {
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

export const Vignette: React.FC<{strength?: number}> = ({strength = 0.55}) => (
	<AbsoluteFill
		style={{background: `radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 45%, rgba(0,0,0,${strength}) 100%)`, pointerEvents: 'none'}}
	/>
);
