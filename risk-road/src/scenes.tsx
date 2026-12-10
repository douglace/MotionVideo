import React from 'react';
import {AbsoluteFill, interpolate, random, useCurrentFrame, useVideoConfig, spring} from 'remotion';
import {C, Caption, FONT, Grain, Guy, Pote, Rain, Tag, Toi, Vignette, ease, easeInOut, lerp, mixColor, prog} from './kit';

const W = 1080;
const H = 1920;

/* ------------------------------------------------------------------ */
/* Route en perspective + foule grise                                  */
/* ------------------------------------------------------------------ */
const HORIZON = 780;
const proj = (lane: number, z: number) => ({
	x: W / 2 + (lane * 620) / z,
	y: HORIZON + 1250 / z,
	s: 1.55 / z,
});

const Road: React.FC<{speed?: number; crowd?: number; push?: number}> = ({speed = 0.012, crowd = 46, push = 0}) => {
	const frame = useCurrentFrame();
	const guys = Array.from({length: crowd}).map((_, i) => {
		const lane = (random(`l${i}`) - 0.5) * 1.5;
		const z0 = 1.6 + random(`z${i}`) * 11;
		const z = 1.4 + ((z0 - 1.4 + frame * speed * (0.9 + random(`v${i}`) * 0.2)) % 11.5) - push;
		return {i, lane, z};
	});
	guys.sort((a, b) => b.z - a.z);
	const lamps = Array.from({length: 7}).map((_, i) => {
		const z = 1.2 + ((i * 1.8 + frame * speed * 1.5) % 12.6);
		return z;
	});
	return (
		<AbsoluteFill>
			<AbsoluteFill style={{background: 'linear-gradient(180deg, #121826 0%, #2A3244 40%, #3A4458 41%, #262C38 100%)'}} />
			<svg width={W} height={H} style={{position: 'absolute'}}>
				<defs>
					<linearGradient id="roadg" x1="0" y1="0" x2="0" y2="1">
						<stop offset="0" stopColor="#3C4250" />
						<stop offset="1" stopColor="#23262E" />
					</linearGradient>
					<radialGradient id="lampg">
						<stop offset="0" stopColor="rgba(255,226,160,0.9)" />
						<stop offset="1" stopColor="rgba(255,226,160,0)" />
					</radialGradient>
				</defs>
				{/* collines lointaines */}
				<path d={`M0 ${HORIZON} Q 200 ${HORIZON - 70} 420 ${HORIZON - 20} T 820 ${HORIZON - 40} T 1080 ${HORIZON - 10} V ${HORIZON} Z`} fill="#20283A" />
				<rect x={0} y={HORIZON} width={W} height={H - HORIZON} fill="#2C3A33" />
				<path d={`M ${W / 2 - 30} ${HORIZON} L ${W / 2 + 30} ${HORIZON} L ${W + 420} ${H} L ${-420} ${H} Z`} fill="url(#roadg)" />
				{/* pointillés centraux */}
				{Array.from({length: 14}).map((_, i) => {
					const z = 1 + ((i * 0.9 - frame * speed * 1.5) % 12.6 + 12.6) % 12.6;
					const a = proj(0, z);
					const b = proj(0, z + 0.35);
					return <line key={i} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke="#C9CCD4" strokeWidth={Math.max(1, 14 / z)} opacity={0.6} />;
				})}
				{/* lampadaires */}
				{lamps.map((z, i) =>
					[-1, 1].map((side) => {
						const p = proj(side * 1.25, z);
						const h = 900 / z;
						return (
							<g key={`${i}${side}`}>
								<circle cx={p.x - side * 40 / z} cy={p.y - h} r={160 / z} fill="url(#lampg)" opacity={0.6} />
								<line x1={p.x} y1={p.y} x2={p.x} y2={p.y - h} stroke="#151820" strokeWidth={Math.max(1.5, 18 / z)} />
								<line x1={p.x} y1={p.y - h} x2={p.x - side * 50 / z} y2={p.y - h} stroke="#151820" strokeWidth={Math.max(1.5, 14 / z)} />
								<circle cx={p.x - side * 50 / z} cy={p.y - h + 6 / z} r={Math.max(2, 14 / z)} fill="#FFE6A8" />
							</g>
						);
					}),
				)}
				{guys.map(({i, lane, z}) => {
					if (z < 0.5) return null;
					const p = proj(lane, z);
					const fog = Math.min(1, Math.max(0, (z - 3) / 9));
					return (
						<Guy
							key={i}
							x={p.x}
							y={p.y}
							scale={p.s}
							view="back"
							walk={frame * 0.32 + i}
							body={mixColor(C.grey, '#2E3546', fog)}
							bodyDark={mixColor(C.greyDark, '#2A3040', fog)}
							head={mixColor(C.greyHead, '#3A4254', fog)}
						/>
					);
				})}
			</svg>
			<AbsoluteFill style={{background: `linear-gradient(180deg, rgba(20,26,38,0.0) 30%, rgba(60,70,90,0.35) 40%, rgba(20,26,38,0) 55%)`}} />
		</AbsoluteFill>
	);
};

export const S1Crowd: React.FC = () => {
	const frame = useCurrentFrame();
	const z = interpolate(frame, [0, 225], [1.08, 1.0]);
	return (
		<AbsoluteFill>
			<AbsoluteFill style={{transform: `scale(${z})`}}>
				<Road />
			</AbsoluteFill>
			<Vignette strength={0.7} />
			<Caption text="Chaque matin, la même route." from={20} to={110} top={300} />
			<Caption text="Pour tout le monde." from={118} to={220} top={300} />
			<Grain />
		</AbsoluteFill>
	);
};

export const S2Duo: React.FC = () => {
	const frame = useCurrentFrame();
	const shake = frame < 8 ? (8 - frame) * 1.5 : 0;
	return (
		<AbsoluteFill style={{transform: `translate(${Math.sin(frame * 3) * shake}px, 0)`}}>
			<Road crowd={40} push={0.4} />
			<svg width={W} height={H} style={{position: 'absolute'}}>
				<Guy x={170} y={1590} scale={1.3} view="back" walk={frame * 0.32 + 1} body={C.grey} bodyDark={C.greyDark} head={C.greyHead} />
				<Guy x={930} y={1640} scale={1.35} view="back" walk={frame * 0.32 + 2} body={C.grey} bodyDark={C.greyDark} head={C.greyHead} />
				<Toi x={430} y={1560} scale={1.9} view="front" walk={frame * 0.3} look={frame > 110 ? 0.6 : 0} blink={frame % 70 < 3} />
				<Pote x={680} y={1575} scale={1.9} view="front" walk={frame * 0.3 + Math.PI} look={frame > 110 ? -0.6 : 0} blink={(frame + 30) % 80 < 3} />
			</svg>
			<Tag x={430} y={1100} text="TOI" color={C.toiDark} delay={10} />
			<Tag x={680} y={1110} text="TON POTE" color={C.poteDark} delay={18} />
			<Vignette />
			<Caption text="Tout le monde suit le mouvement." from={4} to={95} top={300} />
			<Caption text="Sauf vous deux." from={100} to={196} top={300} accent="deux" />
			<Grain />
		</AbsoluteFill>
	);
};

/* ------------------------------------------------------------------ */
/* Le carrefour : SÉCURITÉ ou RISQUE                                   */
/* ------------------------------------------------------------------ */
const Sign: React.FC<{frame: number}> = ({frame}) => {
	const {fps} = useVideoConfig();
	const a = spring({frame: frame - 8, fps, config: {damping: 9}});
	const b = spring({frame: frame - 20, fps, config: {damping: 9}});
	const wob = Math.sin(frame / 8) * 1.5;
	return (
		<g transform="translate(540 1180)">
			<rect x={-12} y={-560} width={24} height={600} rx={6} fill="#5A3B22" />
			<g transform={`translate(0 -500) rotate(${-4 + wob}) scale(${a})`}>
				<path d="M -20 -50 L -380 -50 L -440 0 L -380 50 L -20 50 Z" fill="#F1F2F4" stroke="#2A2D36" strokeWidth={6} />
				<text x={-215} y={18} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={54} fill="#2A2D36">
					SÉCURITÉ
				</text>
			</g>
			<g transform={`translate(0 -360) rotate(${5 - wob}) scale(${b})`}>
				<path d="M 20 -50 L 340 -50 L 400 0 L 340 50 L 20 50 Z" fill={C.red} stroke="#7A1214" strokeWidth={6} />
				<text x={195} y={18} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={56} fill="#fff">
					RISQUE
				</text>
			</g>
		</g>
	);
};

export const S3Fork: React.FC = () => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const bump = spring({frame: frame - 110, fps, config: {damping: 12}});
	const spark = prog(frame, 122, 140);
	return (
		<AbsoluteFill>
			<AbsoluteFill style={{background: 'linear-gradient(180deg, #151B29 0%, #2C3446 45%, #2A3330 46%, #1C211E 100%)'}} />
			<svg width={W} height={H} style={{position: 'absolute'}}>
				{/* route de gauche, propre et éclairée */}
				<path d="M 0 900 L 470 860 L 520 1920 L 0 1920 Z" fill="#4A505E" />
				{/* sentier de droite, boueux */}
				<path d="M 610 860 Q 760 880 1080 830 L 1080 1920 L 600 1920 Z" fill="#3B2A1E" />
				{Array.from({length: 5}).map((_, i) => (
					<path key={i} d={`M ${760 + i * 70} ${830 - i * 6} l ${-8} -90 l -30 -40 m 30 40 l 34 -50`} stroke="#141414" strokeWidth={6} fill="none" opacity={0.7} />
				))}
				{/* la foule part à gauche */}
				{Array.from({length: 16}).map((_, i) => {
					const t = (frame * 2.6 + i * 60) % 900;
					const x = 440 - t;
					const y = 980 + (i % 3) * 40;
					return <Guy key={i} x={x} y={y} scale={0.55} view="side" flip walk={frame * 0.35 + i} body={C.grey} bodyDark={C.greyDark} head={C.greyHead} />;
				})}
				<Sign frame={frame} />
				<Toi
					x={lerp(380, 460, bump)}
					y={1660}
					scale={2}
					view="front"
					look={frame < 55 ? 0 : frame < 105 ? 0.9 : 0.4}
					armR={frame > 105 ? lerp(0, 70, bump) : undefined}
					smile={frame > 125 ? 1 : 0}
				/>
				<Pote
					x={lerp(720, 640, bump)}
					y={1670}
					scale={2}
					view="front"
					look={frame < 55 ? 0 : frame < 105 ? -0.9 : -0.4}
					armL={frame > 105 ? lerp(0, 70, bump) : undefined}
					smile={frame > 125 ? 1 : 0}
				/>
				{spark > 0 && spark < 1 && (
					<g transform="translate(550 1395)" opacity={1 - spark}>
						{Array.from({length: 10}).map((_, i) => {
							const a = (i / 10) * Math.PI * 2;
							return (
								<line
									key={i}
									x1={Math.cos(a) * 30 * spark}
									y1={Math.sin(a) * 30 * spark}
									x2={Math.cos(a) * (40 + 120 * spark)}
									y2={Math.sin(a) * (40 + 120 * spark)}
									stroke={C.gold}
									strokeWidth={8}
									strokeLinecap="round"
								/>
							);
						})}
					</g>
				)}
			</svg>
			<Vignette />
			<Caption text="La sécurité…" from={10} to={70} top={260} />
			<Caption text="…ou le risque ?" from={74} to={175} top={260} accent="risque" />
			<Grain />
		</AbsoluteFill>
	);
};

/* ------------------------------------------------------------------ */
/* Le chemin du risque : défilement latéral                            */
/* ------------------------------------------------------------------ */
const Trees: React.FC<{offset: number; y: number; scale: number; color: string; seed: string}> = ({offset, y, scale, color, seed}) => (
	<g>
		{Array.from({length: 8}).map((_, i) => {
			const span = 1600;
			const x = ((i * 230 + random(`${seed}${i}`) * 120 - offset) % span + span) % span - 200;
			const h = (260 + random(`${seed}h${i}`) * 200) * scale;
			return (
				<g key={i} transform={`translate(${x} ${y})`} stroke={color} strokeLinecap="round" fill="none">
					<line x1={0} y1={0} x2={0} y2={-h} strokeWidth={22 * scale} />
					<line x1={0} y1={-h * 0.55} x2={-70 * scale} y2={-h * 0.85} strokeWidth={12 * scale} />
					<line x1={0} y1={-h * 0.7} x2={80 * scale} y2={-h * 1.02} strokeWidth={10 * scale} />
					<line x1={-40 * scale} y1={-h * 0.72} x2={-50 * scale} y2={-h * 0.95} strokeWidth={7 * scale} />
				</g>
			);
		})}
	</g>
);

type PathProps = {
	sky: [string, string];
	ground: string;
	trees: string;
	rain?: number;
	flash?: number;
	sun?: number;
	mountains?: string;
	children?: React.ReactNode;
	scroll: number;
};

const SidePath: React.FC<PathProps> = ({sky, ground, trees, rain = 0, flash = 0, sun = 0, mountains = '#1A1F2B', children, scroll}) => (
	<AbsoluteFill>
		<AbsoluteFill style={{background: `linear-gradient(180deg, ${sky[0]} 0%, ${sky[1]} 62%)`}} />
		{sun > 0 && (
			<AbsoluteFill
				style={{background: `radial-gradient(circle at 75% 60%, rgba(255,190,110,${0.9 * sun}) 0%, rgba(255,120,90,${0.35 * sun}) 18%, rgba(0,0,0,0) 45%)`}}
			/>
		)}
		<svg width={W} height={H} style={{position: 'absolute'}}>
			<path
				d={`M 0 1180 L 120 1040 L 260 1130 L 420 980 L 560 1100 L 700 1010 L 860 1120 L 1000 1030 L 1080 1090 L 1080 1300 L 0 1300 Z`}
				transform={`translate(${-(scroll * 0.1) % 200} 0)`}
				fill={mountains}
			/>
			<Trees offset={scroll * 0.35} y={1260} scale={0.8} color={mixColor(trees, sky[1], 0.45)} seed="far" />
			<rect x={0} y={1250} width={W} height={H - 1250} fill={ground} />
			<path d={`M 0 1420 Q 540 1380 1080 1420 L 1080 1500 Q 540 1460 0 1500 Z`} fill="rgba(0,0,0,0.18)" />
			{Array.from({length: 9}).map((_, i) => {
				const x = ((i * 160 - scroll) % 1440 + 1440) % 1440 - 180;
				return <ellipse key={i} cx={x} cy={1560 + (i % 3) * 60} rx={60} ry={10} fill="rgba(0,0,0,0.2)" />;
			})}
			<Trees offset={scroll * 1.6} y={2050} scale={1.5} color={trees} seed="near" />
			{children}
		</svg>
		<Rain intensity={rain} />
		{flash > 0 && <AbsoluteFill style={{background: `rgba(220,230,255,${flash})`}} />}
	</AbsoluteFill>
);

export const S4Path: React.FC = () => {
	const frame = useCurrentFrame();
	const t = prog(frame, 0, 150, easeInOut);
	return (
		<AbsoluteFill>
			<SidePath
				scroll={frame * 6}
				sky={[mixColor('#3A4458', '#10131C', t), mixColor('#6A7180', '#272C38', t)]}
				ground={mixColor('#4A3A2A', '#2B2119', t)}
				trees={'#161616'}
				mountains={mixColor('#2B3242', '#151922', t)}
				rain={interpolate(frame, [100, 150], [0, 0.35], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})}
			>
				<Pote x={420} y={1500} scale={1.9} view="side" walk={frame * 0.33} />
				<Toi x={640} y={1520} scale={1.9} view="side" walk={frame * 0.33 + 1.6} />
			</SidePath>
			<Vignette strength={0.7} />
			<Caption text="Le chemin que personne ne prend." from={8} to={145} top={300} />
			<Grain />
		</AbsoluteFill>
	);
};

/* ------------------------------------------------------------------ */
/* La tempête : chute, puis la main tendue                             */
/* ------------------------------------------------------------------ */
export const S5Storm: React.FC = () => {
	const frame = useCurrentFrame();
	const flash =
		interpolate(frame, [0, 3, 10], [0, 0.95, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}) +
		interpolate(frame, [118, 121, 130], [0, 0.7, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
	const fall = prog(frame, 40, 52, (x) => x * x);
	const getUp = prog(frame, 140, 175, easeInOut);
	const down = fall * (1 - getUp);
	const walking = frame < 40 || frame > 178;
	const scroll = frame < 40 ? frame * 6 : frame > 178 ? 240 + (frame - 178) * 4 : 240;
	const reach = prog(frame, 95, 115);
	const shake = flash * 14;
	return (
		<AbsoluteFill style={{transform: `translate(${Math.sin(frame * 2.3) * shake}px, ${Math.cos(frame * 3.1) * shake}px)`}}>
			<SidePath scroll={scroll} sky={['#07090F', '#1A1E28']} ground="#211912" trees="#0A0A0A" mountains="#0F1219" rain={1} flash={flash}>
				{/* flaque */}
				<ellipse cx={660} cy={1530} rx={150} ry={18} fill="#3A4458" opacity={0.6} />
				<Pote
					x={walking ? 420 : 470}
					y={1500}
					scale={1.9}
					view="side"
					walk={walking ? frame * 0.3 : undefined}
					armR={frame > 95 && frame < 185 ? lerp(26, 95, reach) - getUp * 30 : undefined}
					smile={-0.3}
				/>
				<Toi
					x={640 + down * 40}
					y={1520 + down * 20}
					scale={1.9}
					view="side"
					rot={down * 82}
					walk={walking ? frame * 0.3 + 1.6 : undefined}
					armL={frame > 95 && frame < 185 ? lerp(0, -80, reach) : undefined}
					smile={-0.6}
					bruise={prog(frame, 52, 70)}
				/>
			</SidePath>
			<Vignette strength={0.75} />
			<Caption text="Tu tombes." from={55} to={120} top={300} />
			<Caption text="Il te tend la main." from={124} to={205} top={300} accent="main." />
			<Grain opacity={0.14} />
		</AbsoluteFill>
	);
};

/* ------------------------------------------------------------------ */
/* Après la pluie : blessés, mais ensemble                             */
/* ------------------------------------------------------------------ */
export const S6Dusk: React.FC = () => {
	const frame = useCurrentFrame();
	const t = prog(frame, 10, 150, easeInOut);
	return (
		<AbsoluteFill>
			<SidePath
				scroll={600 + frame * 3.2}
				sky={[mixColor('#0C0F18', '#2A1E46', t), mixColor('#1A1E28', '#F08A5D', t)]}
				ground={mixColor('#211912', '#3A2620', t)}
				trees={mixColor('#0A0A0A', '#1E1424', t)}
				mountains={mixColor('#0F1219', '#3B2647', t)}
				rain={interpolate(frame, [0, 70], [0.8, 0], {extrapolateRight: 'clamp'})}
				sun={t}
			>
				<Pote x={440} y={1500} scale={1.9} view="side" walk={frame * 0.22} bruise={1} />
				<Toi x={620} y={1520} scale={1.9} view="side" walk={frame * 0.22 + 1.6} bruise={1} />
			</SidePath>
			<Vignette strength={0.6} />
			<Caption text="Cabossés." from={10} to={70} top={300} />
			<Caption text="Mais toujours debout." from={76} to={160} top={300} accent="debout." />
			<Grain />
		</AbsoluteFill>
	);
};

/* ------------------------------------------------------------------ */
/* La porte                                                            */
/* ------------------------------------------------------------------ */
export const OPEN_AT = 39; // frame locale où la musique repart

export const S7Door: React.FC = () => {
	const frame = useCurrentFrame();
	const open = prog(frame, OPEN_AT, OPEN_AT + 40, easeInOut);
	const light = prog(frame, OPEN_AT, OPEN_AT + 30);
	const zoom = interpolate(frame, [0, OPEN_AT], [1.0, 1.08], {extrapolateRight: 'clamp'}) + prog(frame, OPEN_AT + 60, 225, (x) => x * x * x) * 2.2;
	const walkIn = prog(frame, OPEN_AT + 30, 210, (x) => x);
	const white = prog(frame, 190, 225);
	const dw = 640;
	const dh = 1000;
	const dx = (W - dw) / 2;
	const dy = 520;
	return (
		<AbsoluteFill>
			<AbsoluteFill style={{transform: `scale(${zoom})`, transformOrigin: '50% 55%'}}>
				<AbsoluteFill style={{background: 'linear-gradient(180deg, #3B2647 0%, #C9785A 45%, #D9B48A 46%, #8C6A4A 100%)'}} />
				<svg width={W} height={H} style={{position: 'absolute'}}>
					<defs>
						<radialGradient id="glow" cx="0.5" cy="0.5" r="0.5">
							<stop offset="0" stopColor="#FFFDF2" />
							<stop offset="0.5" stopColor="#FFE7A0" />
							<stop offset="1" stopColor="#FFC94A" />
						</radialGradient>
					</defs>
					{/* mur */}
					<rect x={0} y={380} width={W} height={1180} fill="#D8C2A0" />
					{Array.from({length: 14}).map((_, r) =>
						Array.from({length: 8}).map((__, c) => (
							<rect
								key={`${r}-${c}`}
								x={c * 150 - (r % 2) * 75}
								y={380 + r * 85}
								width={146}
								height={81}
								fill="none"
								stroke="#BFA47E"
								strokeWidth={3}
							/>
						)),
					)}
					{/* lumière derrière la porte */}
					<rect x={dx} y={dy} width={dw} height={dh} fill="url(#glow)" />
					{/* rayons */}
					{light > 0 && (
						<g transform={`translate(${W / 2} ${dy + dh / 2}) rotate(${frame * 0.6})`} opacity={light * 0.55}>
							{Array.from({length: 16}).map((_, i) => (
								<path key={i} d="M 0 0 L 1400 -90 L 1400 90 Z" fill="#FFF3C4" transform={`rotate(${i * 22.5})`} />
							))}
						</g>
					)}
					{/* battants */}
					{[0, 1].map((side) => {
						const sx = side === 0 ? dx : dx + dw;
						const leafW = (dw / 2) * (1 - open * 0.85);
						const dir = side === 0 ? 1 : -1;
						const skew = open * 120;
						const x2 = sx + dir * leafW;
						return (
							<g key={side}>
								<path
									d={`M ${sx} ${dy} L ${x2} ${dy - skew * 0.3} L ${x2} ${dy + dh + skew * 0.3} L ${sx} ${dy + dh} Z`}
									fill={side === 0 ? '#7A4A26' : '#6E4221'}
									stroke="#3D220F"
									strokeWidth={6}
								/>
								<path
									d={`M ${sx + dir * leafW * 0.15} ${dy + 70} L ${sx + dir * leafW * 0.85} ${dy + 70 - skew * 0.2} L ${sx + dir * leafW * 0.85} ${dy + dh * 0.45} L ${sx + dir * leafW * 0.15} ${dy + dh * 0.45} Z`}
									fill="none"
									stroke="#4F2E15"
									strokeWidth={6}
								/>
								<circle cx={sx + dir * leafW * 0.88} cy={dy + dh * 0.55} r={14} fill={C.gold} />
							</g>
						);
					})}
					{/* cadre doré + fronton */}
					<rect x={dx - 30} y={dy - 30} width={dw + 60} height={dh + 30} fill="none" stroke={C.goldDeep} strokeWidth={34} />
					<rect x={dx - 30} y={dy - 30} width={dw + 60} height={dh + 30} fill="none" stroke={C.gold} strokeWidth={14} />
					<rect x={dx + 60} y={dy - 150} width={dw - 120} height={100} rx={10} fill="#3D220F" stroke={C.gold} strokeWidth={8} />
					<text x={W / 2} y={dy - 80} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={66} letterSpacing={6} fill={C.gold}>
						RÉUSSITE
					</text>
					<rect x={0} y={1520} width={W} height={400} fill="#9C7A55" />
					{/* nos deux héros, de dos */}
					<Pote x={lerp(450, 505, walkIn)} y={lerp(1700, 1500, walkIn)} scale={lerp(1.7, 0.7, walkIn)} view="back" walk={frame > OPEN_AT + 30 ? frame * 0.3 : undefined} armL={frame < OPEN_AT + 10 ? -150 : undefined} bruise={1} />
					<Toi x={lerp(640, 575, walkIn)} y={lerp(1710, 1505, walkIn)} scale={lerp(1.7, 0.7, walkIn)} view="back" walk={frame > OPEN_AT + 30 ? frame * 0.3 + 1.6 : undefined} armR={frame < OPEN_AT + 10 ? 150 : undefined} bruise={1} />
				</svg>
			</AbsoluteFill>
			<Vignette strength={0.45} />
			<Caption text="Et puis, un jour…" from={2} to={OPEN_AT - 2} top={150} size={80} />
			<AbsoluteFill style={{background: '#FFF8E6', opacity: white + interpolate(frame, [OPEN_AT, OPEN_AT + 2, OPEN_AT + 12], [0, 0.85, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})}} />
			<Grain opacity={0.06} />
		</AbsoluteFill>
	);
};

/* ------------------------------------------------------------------ */
/* De l'autre côté                                                     */
/* ------------------------------------------------------------------ */
const Palm: React.FC<{x: number; y: number; s: number; t: number}> = ({x, y, s, t}) => (
	<g transform={`translate(${x} ${y}) scale(${s})`}>
		<path d="M 0 0 Q 20 -150 -10 -320" stroke="#8A5A32" strokeWidth={26} fill="none" strokeLinecap="round" />
		{Array.from({length: 6}).map((_, i) => (
			<path
				key={i}
				d="M -10 -320 Q 60 -370 150 -320"
				stroke="#2FA562"
				strokeWidth={22}
				fill="none"
				strokeLinecap="round"
				transform={`rotate(${i * 60 + Math.sin(t / 20 + i) * 5} -10 -320)`}
			/>
		))}
	</g>
);

export const S8Gold: React.FC = () => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const fromWhite = 1 - prog(frame, 0, 14);
	const pal = ['#16C8A8', '#FF8A3D', '#7C5CFF', '#FF4D8D', '#3DA5FF', '#FFC94A'];
	return (
		<AbsoluteFill>
			<AbsoluteFill style={{background: 'linear-gradient(180deg, #7EC8FF 0%, #CFEFFF 45%, #FFF1D6 46%, #F2DDB8 100%)'}} />
			<svg width={W} height={H} style={{position: 'absolute'}}>
				<circle cx={820} cy={300} r={110} fill="#FFF3B0" />
				<circle cx={820} cy={300} r={170} fill="#FFF3B0" opacity={0.3} />
				{/* tours dorées */}
				{[
					[40, 420, 160],
					[220, 300, 180],
					[420, 180, 220],
					[660, 330, 170],
					[850, 400, 190],
				].map(([x, top, w], i) => (
					<g key={i}>
						<rect x={x} y={top} width={w} height={880 - top} fill={i % 2 ? '#E8C27A' : '#F2D497'} />
						{Array.from({length: Math.floor((880 - top) / 70)}).map((_, r) =>
							[0, 1, 2].map((c) => (
								<rect key={`${r}${c}`} x={x + 18 + c * (w - 36) / 3} y={top + 24 + r * 70} width={(w - 36) / 3 - 14} height={40} fill="#FFF8E1" opacity={0.75} />
							)),
						)}
					</g>
				))}
				<rect x={0} y={880} width={W} height={1040} fill="#F5E6C8" />
				<rect x={0} y={880} width={W} height={18} fill={C.gold} />
				<Palm x={110} y={1010} s={1.2} t={frame} />
				<Palm x={980} y={1040} s={1.3} t={frame + 40} />
				{/* foule colorée qui fait la fête */}
				{Array.from({length: 12}).map((_, i) => {
					const x = 80 + i * 85 + (i % 2) * 20;
					const jump = Math.abs(Math.sin(frame * 0.22 + i)) * 22;
					const col = pal[i % pal.length];
					return <Guy key={i} x={x} y={1160 - jump + (i % 3) * 30} scale={0.75} view="front" body={col} bodyDark={mixColor(col, '#000000', 0.3)} armL={150} armR={150} smile={1} />;
				})}
				<Pote x={420} y={1680} scale={2.1} view="front" walk={frame * 0.25} bruise={1} smile={1} look={0.3} />
				<Toi x={660} y={1690} scale={2.1} view="front" walk={frame * 0.25 + Math.PI} bruise={1} smile={1} look={-0.3} />
			</svg>
			{/* confettis */}
			<svg width={W} height={H} style={{position: 'absolute'}}>
				{Array.from({length: 90}).map((_, i) => {
					const x = random(`cx${i}`) * W + Math.sin(frame / 12 + i) * 30;
					const y = ((random(`cy${i}`) * 2200 + frame * (6 + random(`cs${i}`) * 6)) % 2200) - 200;
					return (
						<rect
							key={i}
							x={x}
							y={y}
							width={14}
							height={24}
							fill={pal[i % pal.length]}
							transform={`rotate(${frame * 8 + i * 40} ${x + 7} ${y + 12})`}
						/>
					);
				})}
			</svg>
			<Caption text="Ce qui t'attendait de l'autre côté." from={10} to={110} top={520} size={72} color={C.ink} />
			<Caption text="Ça valait chaque chute." from={116} to={205} top={520} size={80} color={C.ink} accent="chute." />
			<AbsoluteFill style={{background: '#FFF8E6', opacity: fromWhite}} />
		</AbsoluteFill>
	);
};

/* ------------------------------------------------------------------ */
/* Fin : le check                                                      */
/* ------------------------------------------------------------------ */
export const S9End: React.FC = () => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const bump = spring({frame: frame - 6, fps, config: {damping: 13}});
	const spark = prog(frame, 14, 34);
	const pal = [C.gold, C.toi, C.pote, '#FFFFFF'];
	return (
		<AbsoluteFill>
			<AbsoluteFill style={{background: 'radial-gradient(circle at 50% 60%, #FFE7A0 0%, #F2B04A 50%, #C9762A 100%)'}} />
			<svg width={W} height={H} style={{position: 'absolute'}}>
				<g opacity={0.25} transform={`translate(540 1250) rotate(${frame * 0.5})`}>
					{Array.from({length: 12}).map((_, i) => (
						<path key={i} d="M 0 0 L 1400 -110 L 1400 110 Z" fill="#FFF6D8" transform={`rotate(${i * 30})`} />
					))}
				</g>
				<Pote x={lerp(250, 360, bump)} y={2000} scale={3.4} view="front" bruise={1} smile={1} look={0.8} armR={lerp(10, 62, bump)} />
				<Toi x={lerp(830, 720, bump)} y={2010} scale={3.4} view="front" bruise={1} smile={1} look={-0.8} armL={lerp(10, 62, bump)} />
				{spark > 0 && spark < 1 && (
					<g transform="translate(540 1500)" opacity={1 - spark}>
						{Array.from({length: 14}).map((_, i) => {
							const a = (i / 14) * Math.PI * 2;
							return (
								<line
									key={i}
									x1={Math.cos(a) * 40 * spark}
									y1={Math.sin(a) * 40 * spark}
									x2={Math.cos(a) * (60 + 200 * spark)}
									y2={Math.sin(a) * (60 + 200 * spark)}
									stroke={pal[i % 4]}
									strokeWidth={12}
									strokeLinecap="round"
								/>
							);
						})}
					</g>
				)}
			</svg>
			<Caption text="Prends le risque." from={4} to={200} top={330} size={96} accent="risque." />
			<Caption text="Mais jamais seul." from={22} to={200} top={450} size={96} />
			<Grain opacity={0.06} />
		</AbsoluteFill>
	);
};
