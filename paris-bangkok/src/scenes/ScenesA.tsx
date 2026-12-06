import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame, Easing} from 'remotion';
import {
	Bill,
	Buddy,
	C,
	Coin,
	FlagFR,
	FlagTH,
	fmt,
	FONT,
	HalfLabel,
	NightBg,
	OUTFIT,
	Photo,
	Pill,
	Pop,
	prog,
	SeriesTag,
	useSpring,
	Wallet,
} from '../components/kit';
import {BANGKOK, Globe, PARIS} from '../components/Globe';

export type SceneProps = {duration: number; v: number}; // v = frame où démarre la voix

const W = 1080;
const H = 1920;
const MID = 960;

/** Ligne lumineuse qui sépare l'écran en deux. */
export const SplitLine: React.FC<{p: number; y?: number}> = ({p, y = MID}) => (
	<div
		style={{
			position: 'absolute',
			top: y - 4,
			left: (W * (1 - p)) / 2,
			width: W * p,
			height: 8,
			borderRadius: 4,
			background: `linear-gradient(90deg, transparent, ${C.gold}, #fff, ${C.gold}, transparent)`,
			boxShadow: `0 0 30px 6px ${C.gold}88`,
		}}
	/>
);

/** Demi-écran avec photo réelle et voile coloré. */
const Half: React.FC<{top: boolean; src: string; tint: string; p: number; focus?: string; pan?: [number, number]}> = ({top, src, tint, p, focus, pan}) => {
	const h = MID * p;
	return (
		<div style={{position: 'absolute', left: 0, width: W, top: top ? MID - h : MID, height: h, overflow: 'hidden'}}>
			<div style={{position: 'absolute', left: 0, width: W, height: MID, top: top ? h - MID : 0}}>
				<Photo src={src} x={0} y={0} w={W} h={MID} radius={0} zoom={[1.25, 1.1]} pan={pan ?? [0, 0]} focus={focus} dur={120} />
				<div style={{position: 'absolute', inset: 0, background: `linear-gradient(${top ? '180deg' : '0deg'}, ${tint}00 30%, ${tint}CC 100%)`}} />
			</div>
		</div>
	);
};

// ─────────────────────────────────────────────────────────────
// 01 — L'argent n'a pas la même valeur partout
export const S01: React.FC<SceneProps> = ({v, duration}) => {
	const frame = useCurrentFrame();
	const count = interpolate(frame, [v + 4, v + 52], [0, 1_000_000], {
		extrapolateLeft: 'clamp',
		extrapolateRight: 'clamp',
		easing: Easing.out(Easing.cubic),
	});
	const amountS = useSpring(v + 2, 10);
	const squash = Math.sin(frame / 3) * Math.exp(-Math.max(0, frame - v) / 18) * 1.2;
	const splitAt = v + 88; // « À Paris… »
	const split = prog(frame, splitAt, splitAt + 22, Easing.inOut(Easing.cubic));
	const line = prog(frame, splitAt - 8, splitAt + 6);
	const single = 1 - prog(frame, splitAt - 4, splitAt + 8);
	const dup = prog(frame, splitAt + 10, splitAt + 30);
	const bills = Array.from({length: 9});
	return (
		<AbsoluteFill>
			<NightBg />
			{/* deux destinations */}
			<Half top src="paris_eiffel" tint={C.frBlueDark} p={split} focus="50% 40%" />
			<Half top={false} src="bkk_aerial" tint={C.thBordeaux} p={split} focus="50% 50%" />
			<svg width={W} height={H} style={{position: 'absolute'}}>
				{/* personnage central + billets en orbite */}
				<g opacity={single}>
					{bills.map((_, i) => {
						const a = (i / bills.length) * Math.PI * 2 + frame / 22;
						const rr = 230 + Math.sin(frame / 15 + i) * 20;
						const out = prog(frame, v + 2 + i * 2, v + 22 + i * 2);
						return (
							<Bill
								key={i}
								x={540 + Math.cos(a) * rr * out}
								y={1000 + Math.sin(a) * rr * 0.55 * out - 40}
								r={(a * 180) / Math.PI + 90}
								s={0.65 * out}
								color={i % 2 ? '#4CC38A' : '#3BAF7B'}
							/>
						);
					})}
					<Buddy x={540} y={1260} s={1.05} mood="happy" pose="hold" look={0}>
						<Wallet x={0} y={10} s={0.55} squash={squash} open={1} />
					</Buddy>
				</g>
				{/* dédoublement : tenue Paris en haut, tenue Bangkok en bas */}
				<g opacity={dup}>
					<Buddy x={800} y={900 + (1 - dup) * 60} s={0.78} outfit={OUTFIT.paris} mood="worried" look={-1} seed={1} />
					<Buddy x={280} y={1380 + (1 - dup) * 60} s={0.78} outfit={OUTFIT.bangkok} mood="happy" look={1} seed={2} />
				</g>
			</svg>
			<SplitLine p={line} />
			{/* montant */}
			<div
				style={{
					position: 'absolute',
					top: 330 - split * 120,
					width: '100%',
					textAlign: 'center',
					fontFamily: FONT,
					opacity: amountS * (1 - split * 0.0),
					transform: `scale(${(0.6 + 0.4 * amountS) * (1 - split * 0.35)})`,
				}}
			>
				<div style={{fontSize: 150, fontWeight: 900, color: C.gold, letterSpacing: -4, lineHeight: 1, textShadow: '0 8px 30px rgba(0,0,0,0.5)'}}>
					{fmt(count)}
				</div>
				<div style={{fontSize: 62, fontWeight: 900, color: C.white, marginTop: 10, letterSpacing: 2}}>FCFA / MOIS</div>
			</div>
			{split > 0.5 ? (
				<>
					<HalfLabel text="PARIS" y={560} color={C.frBlue} delay={splitAt + 12} flag="fr" />
					<HalfLabel text="BANGKOK" y={1030} color={C.thRed} delay={splitAt + 18} flag="th" />
				</>
			) : null}
			<div style={{position: 'absolute', top: 930, width: '100%'}}>
				{frame > splitAt + 40 ? (
					<Pill delay={splitAt + 40} x={540} y={30} bg={C.gold} color={C.ink} size={44}>
						MÊME ARGENT. DEUX VIES.
					</Pill>
				) : null}
			</div>
			<SeriesTag opacity={0.7 * (1 - prog(frame, duration - 20, duration))} />
		</AbsoluteFill>
	);
};

// ─────────────────────────────────────────────────────────────
// 02 — Deux capitales, deux univers
export const S02: React.FC<SceneProps> = ({v, duration}) => {
	const frame = useCurrentFrame();
	const appear = useSpring(0, 14);
	const turn = prog(frame, v + 52, v + 110, Easing.inOut(Easing.cubic));
	const lon = interpolate(turn, [0, 1], [PARIS[0] + 4, BANGKOK[0] - 2]) + Math.sin(frame / 50) * 1.5;
	const lat = interpolate(turn, [0, 1], [38, 18]);
	const fr = prog(frame, v + 6, v + 24);
	const th = prog(frame, v + 104, v + 122);
	const pulse = (frame % 40) / 40;
	const arc = prog(frame, v + 50, v + 118, Easing.inOut(Easing.quad));
	const parisCard = useSpring(v + 26, 12);
	const bkkCard = useSpring(v + 120, 12);
	const parX = Math.sin(frame / 30) * 10;
	return (
		<AbsoluteFill>
			<NightBg />
			{/* étoiles */}
			<svg width={W} height={H} style={{position: 'absolute'}}>
				{Array.from({length: 60}).map((_, i) => (
					<circle key={i} cx={(i * 337) % W} cy={(i * 571) % 1300} r={1 + (i % 3)} fill="#fff" opacity={0.15 + 0.25 * Math.abs(Math.sin(frame / 20 + i))} />
				))}
				<g transform={`translate(540 760) scale(${0.7 + 0.3 * appear}) rotate(${(1 - appear) * -20}) translate(-540 -760)`} opacity={appear}>
					<Globe
						cx={540}
						cy={760}
						r={400}
						lon={lon}
						lat={lat}
						arc={arc}
						highlight={{'250': {color: C.frBlue, amount: fr}, '764': {color: C.thRed, amount: th}}}
						markers={[
							{at: PARIS, color: C.frBlue, amount: fr, pulse},
							{at: BANGKOK, color: C.thRed, amount: th, pulse},
						]}
					/>
				</g>
			</svg>
			{/* photos authentiques */}
			<div style={{opacity: parisCard, transform: `translate(${parX}px, ${(1 - parisCard) * 80}px)`}}>
				<Photo src="paris_champ" x={60} y={1080} w={450} h={290} delay={v + 26} border={C.frBlue} rotate={-3} from="up" />
				<div style={{position: 'absolute', left: 80, top: 1050, transform: `scale(${parisCard})`}}>
					<FlagFR w={90} />
				</div>
			</div>
			<div style={{opacity: bkkCard, transform: `translate(${-parX}px, ${(1 - bkkCard) * 80}px)`}}>
				<Photo src="bkk_towers" x={570} y={1080} w={450} h={290} delay={v + 120} border={C.thRed} rotate={3} from="up" />
				<div style={{position: 'absolute', left: 900, top: 1050, transform: `scale(${bkkCard})`}}>
					<FlagTH w={90} />
				</div>
			</div>
			{frame > v + 20 ? (
				<Pill delay={v + 22} x={540} y={250} bg={C.frBlue} color={C.white} size={46}>
					PARIS — FRANCE
				</Pill>
			) : null}
			{frame > v + 112 ? (
				<Pill delay={v + 112} x={540} y={330} bg={C.thRed} color={C.white} size={46}>
					BANGKOK — THAÏLANDE
				</Pill>
			) : null}
			<SeriesTag opacity={0.5 * (1 - prog(frame, duration - 20, duration))} />
		</AbsoluteFill>
	);
};

// ─────────────────────────────────────────────────────────────
// 03 — Le logement : appartements illustrés (pas d'annonces réelles)

/** Appartement en coupe, construit pièce par pièce. */
const Apartment: React.FC<{x: number; y: number; kind: 'paris' | 'bangkok'; start: number}> = ({x, y, kind, start}) => {
	const frame = useCurrentFrame();
	const st = (i: number) => prog(frame, start + i * 5, start + i * 5 + 14, Easing.out(Easing.back(1.8)));
	const paris = kind === 'paris';
	const wall = paris ? '#F6E7C8' : '#EDF1F5';
	const floor = paris ? '#B9773E' : '#CFC6BA';
	const W2 = 640;
	const H2 = 330;
	return (
		<g transform={`translate(${x} ${y})`}>
			{/* coque de l'appartement (coupe) */}
			<g transform={`scale(1 ${st(0)})`} style={{transformOrigin: `0px ${H2}px`}}>
				<rect x={0} y={0} width={W2} height={H2} rx={34} fill={wall} />
				<rect x={0} y={H2 - 46} width={W2} height={46} rx={0} fill={floor} />
				{paris
					? Array.from({length: 12}).map((_, i) => <rect key={i} x={i * 54} y={H2 - 46} width={3} height={46} fill="#8E5A2C" opacity={0.5} />)
					: null}
				<rect x={0} y={0} width={W2} height={H2} rx={34} fill="none" stroke={paris ? C.frBlue : C.thRed} strokeWidth={8} />
			</g>
			{/* fenêtre / baie vitrée et vue */}
			<g opacity={st(1)} transform={`translate(0 ${(1 - st(1)) * 20})`}>
				{paris ? (
					<g>
						<rect x={250} y={40} width={150} height={170} rx={18} fill="#9CC8F0" />
						{/* toits de Paris */}
						<path d="M 250 170 L 280 140 L 310 170 L 330 150 L 360 170 L 400 140 L 400 210 L 250 210 Z" fill="#6E7EA0" />
						<rect x={285} y={120} width={8} height={20} fill="#6E7EA0" />
						<rect x={322} y={40} width={6} height={170} fill="#fff" />
						<rect x={250} y={120} width={150} height={6} fill="#fff" />
						<rect x={250} y={40} width={150} height={170} rx={18} fill="none" stroke="#fff" strokeWidth={8} />
					</g>
				) : (
					<g>
						<rect x={210} y={30} width={300} height={200} rx={20} fill="#BFE3FF" />
						{[0, 1, 2, 3, 4, 5].map((i) => (
							<rect key={i} x={225 + i * 47} y={90 - (i % 3) * 30} width={34} height={150 + (i % 3) * 30} rx={6} fill={i % 2 ? '#7E93B8' : '#95A9CC'} />
						))}
						<rect x={210} y={30} width={300} height={200} rx={20} fill="none" stroke="#fff" strokeWidth={8} />
						<rect x={357} y={30} width={6} height={200} fill="#fff" />
					</g>
				)}
			</g>
			{/* cuisine / climatisation */}
			<g opacity={st(2)} transform={`translate(0 ${(1 - st(2)) * -30})`}>
				{paris ? (
					<g>
						<rect x={30} y={170} width={150} height={114} rx={14} fill="#FFFFFF" />
						<rect x={30} y={160} width={150} height={18} rx={9} fill="#C9C1B4" />
						<circle cx={70} cy={168} r={10} fill="#555" />
						<circle cx={110} cy={168} r={10} fill="#555" />
						<rect x={40} y={70} width={120} height={50} rx={10} fill="#fff" />
					</g>
				) : (
					<g>
						<rect x={40} y={50} width={140} height={46} rx={20} fill="#fff" stroke="#C9CED6" strokeWidth={3} />
						{[0, 1, 2].map((i) => {
							const t = ((frame + i * 10) % 30) / 30;
							return <path key={i} d={`M ${70 + i * 35} ${104 + t * 40} q 8 10 0 20`} stroke="#9ED8FF" strokeWidth={5} fill="none" opacity={1 - t} />;
						})}
						<rect x={30} y={200} width={120} height={84} rx={16} fill="#3E4A6E" />
					</g>
				)}
			</g>
			{/* canapé */}
			<g transform={`translate(${paris ? 460 : 470} 284) scale(${st(3)})`}>
				<rect x={-90} y={-70} width={180} height={70} rx={paris ? 18 : 35} fill={paris ? C.frBlue : '#F2B33D'} />
				<rect x={-110} y={-44} width={40} height={44} rx={18} fill={paris ? C.frBlueDark : '#D9952A'} />
				<rect x={70} y={-44} width={40} height={44} rx={18} fill={paris ? C.frBlueDark : '#D9952A'} />
			</g>
			{/* plante */}
			<g transform={`translate(${paris ? 600 : 590} 284) scale(${st(4)}) rotate(${Math.sin(frame / 18) * 3})`}>
				<rect x={-16} y={-30} width={32} height={30} rx={8} fill={paris ? '#E86A50' : '#fff'} />
				<circle cx={-10} cy={-48} r={16} fill="#3DAA6D" />
				<circle cx={10} cy={-58} r={18} fill="#2E9460" />
				<circle cx={0} cy={-80} r={14} fill="#3DAA6D" />
			</g>
		</g>
	);
};

/** Propriétaire (forme simple et arrondie). */
const Owner: React.FC<{x: number; y: number; s: number; color: string}> = ({x, y, s, color}) => {
	const frame = useCurrentFrame();
	return (
		<g transform={`translate(${x} ${y + Math.sin(frame / 16) * 2}) scale(${s})`}>
			<rect x={-60} y={-200} width={120} height={150} rx={50} fill={color} />
			<rect x={-40} y={-60} width={30} height={60} rx={15} fill="#333" />
			<rect x={10} y={-60} width={30} height={60} rx={15} fill="#333" />
			<circle cx={0} cy={-250} r={56} fill="#D8A27A" />
			<path d="M -56 -262 Q 0 -330 56 -262 Q 30 -284 0 -284 Q -30 -284 -56 -262 Z" fill="#BDBDBD" />
			<circle cx={-18} cy={-250} r={7} fill="#222" />
			<circle cx={18} cy={-250} r={7} fill="#222" />
			<path d="M -14 -224 Q 0 -214 14 -224" stroke="#222" strokeWidth={5} fill="none" strokeLinecap="round" />
		</g>
	);
};

const Envelope: React.FC<{s?: number}> = ({s = 1}) => (
	<g transform={`scale(${s})`}>
		<rect x={-40} y={-26} width={80} height={52} rx={8} fill="#fff" />
		<path d="M -40 -22 L 0 6 L 40 -22" stroke="#C9C1B4" strokeWidth={4} fill="none" />
	</g>
);

const RentTag: React.FC<{x: number; y: number; delay: number; value: number; color: string}> = ({x, y, delay, value, color}) => {
	const frame = useCurrentFrame();
	const n = interpolate(frame, [delay, delay + 26], [0, value], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)});
	if (frame < delay) return null;
	return (
		<Pill delay={delay} x={x} y={y} bg={color} color={C.white} size={54}>
			≈ <span style={{color: C.gold}}>{fmt(n)}</span> FCFA
		</Pill>
	);
};

export const S03: React.FC<SceneProps> = ({v, duration}) => {
	const frame = useCurrentFrame();
	const parisT = v + 132; // « … 950 000 francs CFA à Paris »
	const bkkT = v + 200; // « … 400 000 à Bangkok »
	const give = (t: number) => prog(frame, t - 30, t - 8);
	return (
		<AbsoluteFill>
			<AbsoluteFill style={{background: `linear-gradient(180deg, #16286B 0%, #1B3487 50%, #5E1730 50%, #7A1D3A 100%)`}} />
			<svg width={W} height={H} style={{position: 'absolute'}}>
				<Apartment x={60} y={470} kind="paris" start={6} />
				<Apartment x={380} y={1000} kind="bangkok" start={20} />
				{/* Paris : le personnage remet l'enveloppe */}
				<Buddy x={820} y={880} s={0.6} outfit={OUTFIT.paris} pose="give" mood="neutral" look={1} seed={3} lean={give(parisT) * 6}>
					<g opacity={1 - prog(frame, parisT - 8, parisT)} transform={`translate(${give(parisT) * 40} 0)`}>
						<Envelope s={1.2} />
					</g>
				</Buddy>
				<Owner x={985} y={880} s={0.55} color="#4B5563" />
				{/* Bangkok */}
				<Buddy x={240} y={1360} s={0.6} outfit={OUTFIT.bangkok} pose="give" mood="happy" look={-1} flip seed={4} lean={give(bkkT) * 6}>
					<g opacity={1 - prog(frame, bkkT - 8, bkkT)} transform={`translate(${give(bkkT) * 40} 0)`}>
						<Envelope s={1.2} />
					</g>
				</Buddy>
				<Owner x={85} y={1360} s={0.55} color="#6B4E3D" />
			</svg>
			<Pop delay={4} top={200} size={50} tracking={2}>
				LOYER MENSUEL — CENTRE-VILLE
			</Pop>
			<HalfLabel text="PARIS" y={300} color={C.frBlue} delay={10} flag="fr" />
			<HalfLabel text="BANGKOK" y={880 + 80 + 20} color={C.thRed} delay={22} flag="th" />
			<RentTag x={380} y={420} delay={parisT - 6} value={950_000} color={C.frBlueDark} />
			<RentTag x={700} y={1050} delay={bkkT - 6} value={400_000} color={C.thBordeaux} />
			<div style={{position: 'absolute', bottom: 340, right: 130, fontFamily: FONT, fontWeight: 500, fontSize: 22, color: '#fff', opacity: 0.6 * prog(frame, 30, 50) * (1 - prog(frame, duration - 10, duration))}}>
				Illustrations, pas des annonces réelles
			</div>
		</AbsoluteFill>
	);
};

// ─────────────────────────────────────────────────────────────
// 04 — Ce qu'il reste dans ton portefeuille
const Gauge: React.FC<{x: number; y: number; h: number; level: number; color: string}> = ({x, y, h, level, color}) => (
	<g transform={`translate(${x} ${y})`}>
		<rect x={-50} y={0} width={100} height={h} rx={50} fill="#ffffff22" stroke="#ffffff55" strokeWidth={4} />
		<clipPath id={`gclip${x}`}>
			<rect x={-42} y={8} width={84} height={h - 16} rx={42} />
		</clipPath>
		<g clipPath={`url(#gclip${x})`}>
			<rect x={-42} y={8 + (h - 16) * (1 - level)} width={84} height={(h - 16) * level} fill={color} />
			<rect x={-42} y={8 + (h - 16) * (1 - level)} width={84} height={10} fill="#fff" opacity={0.35} />
		</g>
	</g>
);

const mix = (a: string, b: string, t: number) => {
	const pa = a.match(/\w\w/g)!.map((x) => parseInt(x, 16));
	const pb = b.match(/\w\w/g)!.map((x) => parseInt(x, 16));
	return `rgb(${pa.map((v, i) => Math.round(v + (pb[i] - v) * t)).join(',')})`;
};

export const S04: React.FC<SceneProps> = ({v}) => {
	const frame = useCurrentFrame();
	const sub = prog(frame, v + 30, v + 80, Easing.inOut(Easing.cubic));
	const parisLeft = 1_000_000 - 950_000 * sub;
	const bkkLeft = 1_000_000 - 400_000 * sub;
	const recoil = prog(frame, v + 70, v + 80) * (1 - prog(frame, v + 84, v + 100));
	const pause = prog(frame, v + 150, v + 165);
	const wA = useSpring(4, 11);
	return (
		<AbsoluteFill>
			<NightBg />
			<svg width={W} height={H} style={{position: 'absolute'}}>
				<g opacity={wA}>
					<Wallet x={220} y={420} s={1.1 * wA} squash={Math.sin(frame / 4) * (1 - sub) * 0.4} color={C.frBlueDark} />
					<Wallet x={860} y={420} s={1.1 * wA} squash={Math.sin(frame / 4 + 1) * (1 - sub) * 0.4} color={C.thBordeaux} />
					<Gauge x={220} y={530} h={430} level={parisLeft / 1_000_000} color={mix('3DDC84', 'EF4444', sub)} />
					<Gauge x={860} y={530} h={430} level={bkkLeft / 1_000_000} color={C.green} />
				</g>
				{Array.from({length: 8}).map((_, i) => {
					const t = prog(frame, v + 30 + i * 4, v + 60 + i * 4);
					if (t <= 0 || t >= 1) return null;
					return <Coin key={i} x={220 + Math.sin(i) * 60 + t * 80} y={420 - t * 120} s={1 - t * 0.6} />;
				})}
				<Buddy x={430} y={1000} s={0.55} outfit={OUTFIT.paris} mood={sub > 0.5 ? 'worried' : 'neutral'} pose="hold" look={-0.8} seed={5} lean={-recoil * 10} jump={recoil * 14} flip>
					<Wallet x={0} y={0} s={0.3} color={C.frBlueDark} />
				</Buddy>
				<Buddy x={650} y={1000} s={0.55} outfit={OUTFIT.bangkok} mood={sub > 0.5 ? 'happy' : 'neutral'} pose="hold" look={0.8} seed={6}>
					<Wallet x={0} y={0} s={0.3} color={C.thBordeaux} />
				</Buddy>
			</svg>
			<Pop delay={2} top={210} size={60} tracking={2}>
				APRÈS LE LOYER
			</Pop>
			<div style={{position: 'absolute', left: 20, top: 1000, width: 400, textAlign: 'center', fontFamily: FONT}}>
				<div style={{fontSize: 40, fontWeight: 900, color: '#fff'}}>PARIS</div>
				<div style={{fontSize: 64, fontWeight: 900, color: sub > 0.95 ? C.frRed : C.gold}}>{fmt(parisLeft)}</div>
				<div style={{fontSize: 30, fontWeight: 700, color: '#fff', opacity: 0.8}}>FCFA</div>
			</div>
			<div style={{position: 'absolute', left: 660, top: 1000, width: 400, textAlign: 'center', fontFamily: FONT}}>
				<div style={{fontSize: 40, fontWeight: 900, color: '#fff'}}>BANGKOK</div>
				<div style={{fontSize: 64, fontWeight: 900, color: C.gold}}>{fmt(bkkLeft)}</div>
				<div style={{fontSize: 30, fontWeight: 700, color: '#fff', opacity: 0.8}}>FCFA</div>
			</div>
			{/* « Et tu n'as encore rien mangé. » */}
			<div style={{position: 'absolute', inset: 0, background: '#000', opacity: pause * 0.35}} />
		</AbsoluteFill>
	);
};

// ─────────────────────────────────────────────────────────────
// 05 — Manger au quotidien
const Steam: React.FC<{x: number; y: number}> = ({x, y}) => {
	const frame = useCurrentFrame();
	return (
		<g>
			{[0, 1, 2].map((i) => {
				const t = ((frame + i * 14) % 42) / 42;
				return (
					<path
						key={i}
						d={`M ${x - 24 + i * 24} ${y - t * 70} q 12 -15 0 -30 q -12 -15 0 -30`}
						stroke="#fff"
						strokeWidth={6}
						fill="none"
						strokeLinecap="round"
						opacity={(1 - t) * 0.7}
					/>
				);
			})}
		</g>
	);
};

const Table: React.FC<{x: number; y: number; color: string}> = ({x, y, color}) => (
	<g transform={`translate(${x} ${y})`}>
		<rect x={-10} y={0} width={20} height={90} fill="#3a2a1e" />
		<ellipse cx={0} cy={0} rx={130} ry={30} fill={color} />
		<ellipse cx={0} cy={-6} rx={130} ry={28} fill="#fff" opacity={0.9} />
		<ellipse cx={0} cy={-14} rx={54} ry={14} fill="#eee" stroke="#ccc" strokeWidth={3} />
	</g>
);

export const S05: React.FC<SceneProps> = ({v}) => {
	const frame = useCurrentFrame();
	// transition : une assiette circulaire qui remplit l'écran
	const plate = prog(frame, 0, 18, Easing.inOut(Easing.cubic));
	const plateR = interpolate(plate, [0, 1], [0, 1300]);
	const coinsAt = v + 140; // « beaucoup moins cher »
	return (
		<AbsoluteFill>
			<AbsoluteFill style={{background: `linear-gradient(180deg, #1D3C9E 0%, #2F5BEA 50%, #8C1D3A 50%, #C8193C 100%)`}} />
			{/* Paris : café, boulangerie, sandwich (photos réelles) */}
			<Photo src="paris_cafe" x={40} y={230} w={560} h={360} delay={10} border="#fff" from="left" pan={[-20, 10]} />
			<Photo src="fr_viennoiseries" x={620} y={220} w={420} h={250} delay={18} border="#fff" rotate={4} from="right" />
			<Photo src="fr_jambon" x={630} y={500} w={400} h={230} delay={26} border="#fff" rotate={-3} from="right" />
			{/* Bangkok : marché de rue, pad thaï, brochettes, riz sauté (photos réelles) */}
			<Photo src="bkk_streetfood" x={40} y={1000} w={540} h={330} delay={v + 30} border="#fff" from="left" pan={[10, -20]} />
			<Photo src="th_padthai" x={610} y={990} w={430} h={220} delay={v + 40} border="#fff" rotate={3} from="right" />
			<Photo src="th_satay" x={600} y={1225} w={230} h={150} delay={v + 50} border="#fff" rotate={-3} from="right" />
			<Photo src="th_khaopad" x={845} y={1230} w={200} h={140} delay={v + 60} border="#fff" rotate={4} from="right" />
			<svg width={W} height={H} style={{position: 'absolute'}}>
				<Table x={330} y={790} color={C.frBlueDark} />
				<Steam x={330} y={760} />
				<Buddy x={150} y={900} s={0.45} outfit={OUTFIT.paris} pose="eat" mood="neutral" look={1} seed={7} />
				<Table x={420} y={1300} color={C.thBordeaux} />
				<Steam x={420} y={1270} />
				<Buddy x={180} y={1390} s={0.42} outfit={OUTFIT.bangkok} pose="eat" mood="happy" look={1} seed={8} />
				{Array.from({length: 5}).map((_, i) => {
					const s = prog(frame, coinsAt + i * 4, coinsAt + i * 4 + 10, Easing.out(Easing.back(2)));
					return <Coin key={i} x={500 + i * 36} y={1270 - (i % 2) * 18} s={s} />;
				})}
				{Array.from({length: 2}).map((_, i) => {
					const s = prog(frame, coinsAt - 10 + i * 4, coinsAt + i * 4, Easing.out(Easing.back(2)));
					return <Coin key={i} x={430 + i * 36} y={760} s={s} />;
				})}
				{plate < 1 || frame < 22 ? (
					<g opacity={1 - prog(frame, 16, 24)}>
						<circle cx={540} cy={960} r={plateR} fill="#fff" />
						<circle cx={540} cy={960} r={plateR * 0.8} fill="none" stroke="#e6e6e6" strokeWidth={30} />
					</g>
				) : null}
			</svg>
			<div style={{position: 'absolute', top: 955, left: 0, right: 0}}>
				{frame < v + 150 ? (
					<Pill delay={v + 4} x={540} y={0} bg={C.white} color={C.ink} size={52}>
						MANGER LOCAL
					</Pill>
				) : (
					<Pill delay={v + 150} x={540} y={0} bg={C.gold} color={C.ink} size={42}>
						UNE AUTRE FAÇON DE DÉPENSER
					</Pill>
				)}
			</div>
			<HalfLabel text="PARIS" y={140} color={C.frBlueDark} delay={8} flag="fr" />
		</AbsoluteFill>
	);
};
