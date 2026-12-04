import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {BigText, Boat, C, Card, Crest, FONT, prog, Ship, Sun, TopLabel, useSpring, Waves} from '../components/kit';

export type SceneProps = {duration: number; v: number}; // v = frame où démarre la voix

const HORIZON = 900;

/** Décor commun : ciel papier, soleil, mer. */
const SeaDecor: React.FC<{sunY: number; sunR?: number; sky?: [string, string]; seaColor?: string; children?: React.ReactNode}> = ({
	sunY,
	sunR = 170,
	sky = [C.paper, C.paperDark],
	seaColor = C.sea,
	children,
}) => (
	<AbsoluteFill>
		<svg width={1080} height={1920}>
			<defs>
				<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
					<stop offset="0" stopColor={sky[0]} />
					<stop offset="1" stopColor={sky[1]} />
				</linearGradient>
			</defs>
			<rect width={1080} height={HORIZON} fill="url(#sky)" />
			<Sun x={540} y={sunY} r={sunR} />
			<rect y={HORIZON} width={1080} height={1920 - HORIZON} fill={seaColor} />
			<Waves y={HORIZON} color={C.paper} />
			{children}
		</svg>
	</AbsoluteFill>
);

// 1 — Le moment : vous êtes dans votre barque, 8 juillet 1853.
export const S1: React.FC<SceneProps> = ({v}) => {
	const frame = useCurrentFrame();
	const sunY = interpolate(frame, [0, 120], [HORIZON + 60, 560], {extrapolateRight: 'clamp'});
	const boatIn = prog(frame, 0, 40);
	return (
		<AbsoluteFill>
			<SeaDecor sunY={sunY}>
				<Boat x={420 - (1 - boatIn) * 400} y={1310} scale={1.25} />
			</SeaDecor>
			<TopLabel />
			<Card kicker="BAIE D'EDO" title="8 JUILLET 1853" delay={v + 2} top={230} big={96} />
		</AbsoluteFill>
	);
};

// 2 — Quatre navires noirs.
export const S2: React.FC<SceneProps> = ({v}) => {
	const frame = useCurrentFrame();
	const ships = [
		{x: 830, y: HORIZON + 25, s: 0.55, d: 0},
		{x: 560, y: HORIZON + 40, s: 0.7, d: 10},
		{x: 280, y: HORIZON + 60, s: 0.85, d: 20},
		{x: 760, y: HORIZON + 110, s: 1.05, d: 30},
	];
	const dim = prog(frame, 30, 120);
	const count = Math.min(4, Math.floor(interpolate(frame, [v + 10, v + 50], [0, 4.99], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})));
	return (
		<AbsoluteFill>
			<SeaDecor sunY={560} sky={[C.paper, C.paperDark]}>
				{ships.map((sh, i) => {
					const p = prog(frame, sh.d, sh.d + 70);
					return <Ship key={i} x={sh.x + (1 - p) * 900} y={sh.y} scale={sh.s} smokeSeed={i} />;
				})}
				<rect width={1080} height={HORIZON} fill={C.ink} opacity={dim * 0.25} />
				<Boat x={180} y={1420} scale={0.9} />
			</SeaDecor>
			<TopLabel />
			<Card kicker="KUROFUNE · 黒船" title={`${count} NAVIRES NOIRS`} delay={v + 6} top={230} big={84} />
		</AbsoluteFill>
	);
};

// 3 — Le pays fermé depuis deux siècles.
export const S3: React.FC<SceneProps> = ({v}) => {
	const frame = useCurrentFrame();
	const years = Math.round(interpolate(frame, [v + 40, v + 110], [0, 200], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}));
	const close = prog(frame, v + 120, v + 175);
	const crestS = useSpring(v + 30, 15);
	const doorW = 540 * close;
	const tags = useSpring(v + 185, 14);
	return (
		<AbsoluteFill style={{background: C.ink}}>
			<TopLabel dark />
			<div style={{position: 'absolute', top: 330, width: '100%', display: 'flex', justifyContent: 'center', transform: `scale(${crestS}) rotate(${(1 - crestS) * -90}deg)`}}>
				<Crest size={520} />
			</div>
			<BigText delay={v + 40} top={940} size={150} color={C.paper}>
				{years}+ ANS
			</BigText>
			<BigText delay={v + 56} top={1100} size={46} color={C.gold} tracking={8} weight={700}>
				SHOGUNS TOKUGAWA
			</BigText>
			{/* les portes coulissantes se ferment */}
			{[-1, 1].map((side) => (
				<div
					key={side}
					style={{
						position: 'absolute',
						top: 0,
						bottom: 0,
						[side === -1 ? 'left' : 'right']: 0,
						width: doorW,
						background: C.paperDark,
						backgroundImage: `linear-gradient(90deg, ${C.inkSoft} 6px, transparent 6px), linear-gradient(0deg, ${C.inkSoft} 6px, transparent 6px)`,
						backgroundSize: '130px 170px',
						boxShadow: '0 0 40px rgba(0,0,0,0.5)',
					}}
				/>
			))}
			{/* portes fermées : seuls deux partenaires */}
			<div style={{position: 'absolute', top: 640, width: '100%', display: 'flex', justifyContent: 'center', opacity: tags, transform: `scale(${0.9 + 0.1 * tags})`}}>
				<div style={{background: C.ink, borderRadius: 12, padding: '30px 50px 40px', textAlign: 'center', fontFamily: FONT, boxShadow: '0 20px 60px rgba(0,0,0,0.35)'}}>
					<div style={{color: C.paper, fontWeight: 900, fontSize: 92, letterSpacing: -1}}>PAYS FERMÉ</div>
					<div style={{color: C.gold, fontWeight: 700, fontSize: 30, letterSpacing: 6, margin: '10px 0 26px'}}>SAUF POUR</div>
					{['HOLLANDAIS', 'CHINOIS'].map((t, i) => (
						<span key={t} style={{display: 'inline-block', margin: '0 10px', padding: '12px 24px', background: i === 0 ? C.red : C.gold, color: C.white, fontWeight: 900, fontSize: 44, borderRadius: 8}}>
							{t}
						</span>
					))}
				</div>
			</div>
		</AbsoluteFill>
	);
};

// 4 — Perry et la lettre de Fillmore.
export const S4: React.FC<SceneProps> = ({v, duration}) => {
	const frame = useCurrentFrame();
	const unroll = prog(frame, v + 50, v + 95);
	const seal = useSpring(v + 120, 9);
	const icons = useSpring(v + 200, 12);
	const icons2 = useSpring(Math.min(v + 280, duration - 40), 12);
	return (
		<AbsoluteFill style={{background: C.paper}}>
			<TopLabel />
			<BigText delay={v + 2} top={200} size={36} tracking={8} weight={700} color={C.red}>
				COMMODORE AMÉRICAIN
			</BigText>
			<BigText delay={v + 8} top={250} size={104}>
				Matthew Perry
			</BigText>
			{/* la lettre */}
			<div
				style={{
					position: 'absolute',
					left: 170,
					width: 740,
					top: 460,
					height: 620 * unroll,
					opacity: unroll > 0.01 ? 1 : 0,
					background: C.white,
					border: `6px solid ${C.ink}`,
					borderRadius: 6,
					overflow: 'hidden',
					boxShadow: '0 30px 60px rgba(0,0,0,0.2)',
				}}
			>
				<div style={{padding: 50, fontFamily: FONT}}>
					<div style={{fontSize: 30, fontWeight: 700, letterSpacing: 5, color: C.red}}>LETTRE DU PRÉSIDENT</div>
					<div style={{fontSize: 64, fontWeight: 900, color: C.ink, marginTop: 8}}>Millard Fillmore</div>
					{Array.from({length: 6}).map((_, i) => (
						<div
							key={i}
							style={{
								height: 14,
								marginTop: i === 0 ? 40 : 22,
								borderRadius: 7,
								background: C.ink,
								opacity: 0.18,
								width: `${prog(frame, v + 80 + i * 6, v + 110 + i * 6) * (i === 5 ? 55 : 92)}%`,
							}}
						/>
					))}
				</div>
			</div>
			<div
				style={{
					position: 'absolute',
					left: 720,
					top: 940,
					width: 150,
					height: 150,
					borderRadius: '50%',
					background: C.red,
					transform: `scale(${seal * 1})`,
					display: 'flex',
					alignItems: 'center',
					justifyContent: 'center',
					color: C.white,
					fontFamily: FONT,
					fontWeight: 900,
					fontSize: 44,
					boxShadow: '0 8px 20px rgba(0,0,0,0.3)',
				}}
			>
				USA
			</div>
			{/* ce que veut l'Amérique */}
			<div style={{position: 'absolute', top: 1160, width: '100%', display: 'flex', justifyContent: 'center', gap: 40, fontFamily: FONT}}>
				{[
					{t: 'PORTS', sub: 'ravitaillement', s: icons, c: C.sea},
					{t: 'COMMERCE', sub: 'échanges', s: icons2, c: C.gold},
				].map((it) => (
					<div
						key={it.t}
						style={{
							width: 380,
							padding: '28px 0',
							borderRadius: 12,
							background: it.c,
							color: C.white,
							textAlign: 'center',
							opacity: it.s,
							transform: `translateY(${(1 - it.s) * 80}px)`,
						}}
					>
						<div style={{fontSize: 58, fontWeight: 900}}>{it.t}</div>
						<div style={{fontSize: 30, fontWeight: 500, opacity: 0.85}}>{it.sub}</div>
					</div>
				))}
			</div>
		</AbsoluteFill>
	);
};

// 5 — Il repart… et revient, plus nombreux.
export const S5: React.FC<SceneProps> = ({v, duration}) => {
	const frame = useCurrentFrame();
	const leave = prog(frame, 0, 45);
	const back = prog(frame, v + 55, v + 120);
	const fleet = Array.from({length: 8}).map((_, i) => ({
		x: 120 + (i % 4) * 260 + (i >= 4 ? 120 : 0),
		y: HORIZON + 20 + (i >= 4 ? 90 : 0),
		s: i >= 4 ? 0.75 : 0.5,
	}));
	return (
		<AbsoluteFill>
			<SeaDecor sunY={540}>
				{[0, 1, 2, 3].map((i) => (
					<Ship key={`a${i}`} x={300 + i * 180 - leave * 1400} y={HORIZON + 40} scale={0.55} smokeSeed={i} />
				))}
				{fleet.map((sh, i) => (
					<Ship key={`b${i}`} x={sh.x + (1 - back) * (1100 + i * 40)} y={sh.y} scale={sh.s} smokeSeed={i + 3} />
				))}
				<Boat x={300} y={1450} scale={0.9} />
			</SeaDecor>
			<TopLabel />
			<Card kicker="RETOUR DE PERRY" title="1854" delay={Math.min(v + 60, duration - 50)} top={260} big={150} />
		</AbsoluteFill>
	);
};

// 6 — Kanagawa, Shimoda, Hakodate, 1858.
export const S6: React.FC<SceneProps> = ({v, duration}) => {
	const frame = useCurrentFrame();
	const line = prog(frame, v, v + 60);
	const port1 = useSpring(v + 95, 11);
	const port2 = useSpring(v + 115, 11);
	const stamp = useSpring(Math.min(v + 215, duration - 60), 8);
	const first = useSpring(v + 4, 12);
	const nodes = [
		{y: 360, k: '31 MARS 1854', t: 'Traité de Kanagawa'},
		{y: 1090, k: '1858', t: 'Traités de commerce'},
	];
	return (
		<AbsoluteFill style={{background: C.paper}}>
			<TopLabel />
			<svg width={1080} height={1920} style={{position: 'absolute'}}>
				<line x1={140} y1={360} x2={140} y2={360 + line * 760} stroke={C.ink} strokeWidth={8} />
			</svg>
			{nodes.map((n, i) => {
				const s = i === 0 ? first : stamp;
				return (
					<div key={n.k} style={{position: 'absolute', top: n.y - 34, left: 106, display: 'flex', alignItems: 'center', gap: 36, opacity: s, transform: `translateX(${(1 - s) * -60}px)`}}>
						<div style={{width: 68, height: 68, borderRadius: '50%', background: i === 0 ? C.red : C.gold, border: `8px solid ${C.ink}`}} />
						<div style={{fontFamily: FONT}}>
							<div style={{fontSize: 36, fontWeight: 700, letterSpacing: 5, color: C.red}}>{n.k}</div>
							<div style={{fontSize: 74, fontWeight: 900, color: C.ink, letterSpacing: -1}}>{n.t}</div>
						</div>
					</div>
				);
			})}
			{/* deux ports qui s'ouvrent */}
			<div style={{position: 'absolute', top: 560, left: 250, right: 60, display: 'flex', gap: 30}}>
				{[
					{t: 'SHIMODA', s: port1},
					{t: 'HAKODATE', s: port2},
				].map((p) => (
					<div key={p.t} style={{flex: 1, height: 360, position: 'relative', borderRadius: 14, overflow: 'hidden', background: C.sea, opacity: Math.min(1, p.s * 1.5)}}>
						{/* portes qui s'écartent */}
						<div style={{position: 'absolute', top: 0, bottom: 0, left: 0, width: `${50 - p.s * 42}%`, background: C.ink}} />
						<div style={{position: 'absolute', top: 0, bottom: 0, right: 0, width: `${50 - p.s * 42}%`, background: C.ink}} />
						<svg width="100%" height="100%" viewBox="0 0 360 360" style={{position: 'absolute'}}>
							<g transform={`translate(${180 + (1 - p.s) * 200} 250) scale(0.35)`}>
								<Ship x={0} y={0} scale={1} color={C.paper} />
							</g>
						</svg>
						<div style={{position: 'absolute', bottom: 22, width: '100%', textAlign: 'center', fontFamily: FONT, fontWeight: 900, fontSize: 44, color: C.white, letterSpacing: 2}}>{p.t}</div>
					</div>
				))}
			</div>
			<BigText delay={v + 140} top={960} size={34} tracking={5} weight={700} color={C.sea}>
				OUVERTS AUX NAVIRES AMÉRICAINS
			</BigText>
		</AbsoluteFill>
	);
};

// 7 — Le shogunat tombe.
export const S7: React.FC<SceneProps> = ({v}) => {
	const frame = useCurrentFrame();
	const split = prog(frame, v + 120, v + 160);
	const shake = frame > v + 110 && frame < v + 125 ? Math.sin(frame * 3) * 10 : 0;
	return (
		<AbsoluteFill style={{background: C.red}}>
			<TopLabel dark />
			<div style={{position: 'absolute', top: 360, width: '100%', display: 'flex', justifyContent: 'center', transform: `translateX(${shake}px)`}}>
				<Crest size={560} color={C.ink} split={split} />
			</div>
			<BigText delay={v + 112} top={1030} size={230} color={C.white}>
				1868
			</BigText>
			<BigText delay={v + 126} top={1260} size={48} tracking={8} weight={700} color={C.ink}>
				FIN DU SHOGUNAT
			</BigText>
		</AbsoluteFill>
	);
};

// 8 — Retour dans la barque, au crépuscule. La question.
export const S8: React.FC<SceneProps> = ({v, duration}) => {
	const frame = useCurrentFrame();
	const sunY = interpolate(frame, [0, duration], [560, HORIZON + 40]);
	const q = useSpring(v + 150, 14);
	return (
		<AbsoluteFill>
			<SeaDecor sunY={sunY} sky={['#E9B77A', '#B4553A']} seaColor="#26343B">
				{[0, 1, 2, 3, 4, 5].map((i) => (
					<Ship key={i} x={120 + i * 170} y={HORIZON + 8} scale={0.22} smokeSeed={i} />
				))}
				<Boat x={520} y={1330} scale={1.1} />
			</SeaDecor>
			<TopLabel />
			<div style={{position: 'absolute', top: 220, left: 80, right: 80, display: 'flex', justifyContent: 'center', opacity: q, transform: `translateY(${(1 - q) * 50}px)`}}>
				<div style={{background: C.ink, borderRadius: 14, padding: '34px 50px 44px', textAlign: 'center', fontFamily: FONT}}>
					<div style={{color: C.gold, fontWeight: 700, fontSize: 30, letterSpacing: 6}}>UNE OUVERTURE IMPOSÉE…</div>
					<div style={{height: 4, background: C.red, margin: '16px auto 16px', width: '60%'}} />
					<div style={{color: C.paper, fontWeight: 900, fontSize: 84, lineHeight: 1.04}}>Reprendre son destin en main ?</div>
				</div>
			</div>
		</AbsoluteFill>
	);
};

export const SCENES = {s1: S1, s2: S2, s3: S3, s4: S4, s5: S5, s6: S6, s7: S7, s8: S8};
