import React from 'react';
import {AbsoluteFill, Easing, interpolate, useCurrentFrame} from 'remotion';
import {Buddy, C, Coin, FlagFR, FlagTH, fmt, FONT, HalfLabel, NightBg, OUTFIT, Photo, Pill, Pop, prog, useSpring, Wallet} from '../components/kit';
import {Globe} from '../components/Globe';
import type {SceneProps} from './ScenesA';

const W = 1080;
const H = 1920;

// ─────────────────────────────────────────────────────────────
// 06 — Se déplacer dans la ville (miniatures urbaines)

const MetroTrain: React.FC<{x: number; y: number}> = ({x, y}) => (
	<g transform={`translate(${x} ${y})`}>
		{[0, 1, 2].map((i) => (
			<g key={i} transform={`translate(${i * 232} 0)`}>
				<rect x={0} y={-90} width={224} height={90} rx={30} fill="#F4F4F4" />
				<rect x={0} y={-36} width={224} height={14} fill={C.frBlue} />
				{[0, 1, 2].map((j) => (
					<rect key={j} x={20 + j * 68} y={-76} width={50} height={32} rx={10} fill="#2A3A66" />
				))}
				<circle cx={40} cy={4} r={12} fill="#333" />
				<circle cx={184} cy={4} r={12} fill="#333" />
			</g>
		))}
	</g>
);

const SkyTrain: React.FC<{x: number; y: number}> = ({x, y}) => (
	<g transform={`translate(${x} ${y})`}>
		{[0, 1, 2, 3].map((i) => (
			<g key={i} transform={`translate(${i * 232} 0)`}>
				<rect x={0} y={-96} width={224} height={96} rx={34} fill="#F2F5F9" />
				<rect x={0} y={-30} width={224} height={16} fill="#3BA55C" />
				<rect x={0} y={-14} width={224} height={8} fill={C.thNavy} />
				{[0, 1, 2].map((j) => (
					<rect key={j} x={20 + j * 68} y={-80} width={50} height={36} rx={10} fill="#1E2A4A" />
				))}
			</g>
		))}
	</g>
);

const Car: React.FC<{x: number; y: number; color: string; s?: number}> = ({x, y, color, s = 1}) => (
	<g transform={`translate(${x} ${y}) scale(${s})`}>
		<rect x={-50} y={-34} width={100} height={30} rx={14} fill={color} />
		<rect x={-30} y={-56} width={60} height={28} rx={12} fill={color} />
		<rect x={-22} y={-50} width={44} height={18} rx={6} fill="#CDE6FF" />
		<circle cx={-28} cy={-2} r={10} fill="#222" />
		<circle cx={28} cy={-2} r={10} fill="#222" />
	</g>
);

const TukTuk: React.FC<{x: number; y: number}> = ({x, y}) => (
	<g transform={`translate(${x} ${y})`}>
		<path d="M -60 -10 L -60 -70 Q -60 -90 -40 -90 L 40 -90 Q 60 -90 60 -70 L 60 -10 Z" fill="#2B9C5A" />
		<rect x={-64} y={-96} width={128} height={14} rx={7} fill="#F2B33D" />
		<rect x={-50} y={-70} width={50} height={40} rx={8} fill="#CDE6FF" />
		<circle cx={-40} cy={0} r={13} fill="#222" />
		<circle cx={40} cy={0} r={13} fill="#222" />
		<circle cx={66} cy={0} r={11} fill="#222" />
	</g>
);

const Bike: React.FC<{x: number; y: number}> = ({x, y}) => (
	<g transform={`translate(${x} ${y})`} stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round">
		<circle cx={-34} cy={0} r={24} />
		<circle cx={34} cy={0} r={24} />
		<path d="M -34 0 L -8 -36 L 24 -36 L 34 0 M -8 -36 L 0 0 L 24 -36 M 20 -48 L 30 -48" />
	</g>
);

export const S06: React.FC<SceneProps> = ({v}) => {
	const frame = useCurrentFrame();
	const track = interpolate(frame, [0, 260], [0, -120]); // travelling latéral
	const metro = interpolate(frame, [v + 20, v + 110], [1100, -800], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
	const sky = interpolate(frame, [v + 120, v + 200], [1150, -1000], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
	const jam = prog(frame, v + 150, v + 225); // accumulation des voitures
	const lineP = prog(frame, v + 10, v + 60);
	const lineB = prog(frame, v + 100, v + 150);
	const carColors = ['#F2B33D', '#E85D75', '#4FB3E8', '#FFFFFF', '#8BD17C', '#F2B33D', '#C084FC', '#FF8A4C', '#4FB3E8', '#E85D75'];
	return (
		<AbsoluteFill>
			<AbsoluteFill style={{background: 'linear-gradient(180deg, #A9C9F5 0%, #DCE8FA 49%, #F8D9A0 51%, #F4B36B 100%)'}} />
			{/* PARIS : photos réelles + miniature */}
			<Photo src="paris_metro" x={60} y={230} w={440} h={300} delay={4} border="#fff" rotate={-3} from="left" />
			<Photo src="paris_metrotrain" x={560} y={250} w={460} h={290} delay={12} border="#fff" rotate={3} from="right" />
			{/* BANGKOK */}
			<svg width={W} height={H} style={{position: 'absolute'}}>
				{[0, 1, 2, 3, 4, 5, 6].map((i) => (
					<rect key={i} x={i * 160 + track * 0.5} y={1000 - (i % 3) * 40} width={120} height={300 + (i % 3) * 40} rx={16} fill={i % 2 ? '#7E93B8' : '#5E7298'} opacity={0.45} />
				))}
			</svg>
			<Photo src="bkk_bts" x={50} y={1000} w={450} h={220} delay={v + 96} border="#fff" rotate={-3} from="left" />
			<Photo src="bkk_traffic" x={570} y={1005} w={450} h={220} delay={v + 140} border="#fff" rotate={3} from="right" />
			<svg width={W} height={H} style={{position: 'absolute'}}>
				<g transform={`translate(${track} 0)`}>
					{/* immeubles haussmanniens */}
					{[0, 1, 2, 3, 4, 5].map((i) => (
						<g key={i} transform={`translate(${i * 220} 620)`}>
							<rect x={0} y={0} width={200} height={240} rx={14} fill="#F3E6CC" />
							<path d="M -6 0 Q 100 -60 206 0 Z" fill="#7686A8" />
							{[0, 1, 2].map((r) =>
								[0, 1, 2].map((c) => <rect key={`${r}${c}`} x={22 + c * 60} y={30 + r * 64} width={36} height={44} rx={8} fill="#8FB3E0" />),
							)}
							<rect x={0} y={96} width={200} height={6} fill="#2B2B2B" opacity={0.5} />
						</g>
					))}
					{/* entrée de métro + passage piéton */}
					<g transform="translate(560 850)">
						{Array.from({length: 7}).map((_, i) => (
							<rect key={i} x={-200 + i * 60} y={10} width={36} height={60} rx={6} fill="#fff" opacity={0.85} />
						))}
					</g>
				</g>
				{/* ligne de métro colorée */}
				<path d={`M 40 600 L ${40 + 1000 * lineP} 600`} stroke={C.gold} strokeWidth={10} strokeLinecap="round" />
				{[0, 1, 2, 3].map((i) => (lineP * 1000 > i * 300 ? <circle key={i} cx={60 + i * 300} cy={600} r={16} fill="#fff" stroke={C.gold} strokeWidth={8} /> : null))}
				<MetroTrain x={metro} y={905} />
				<Bike x={200 - track * 2 + (frame % 300) * 1.5} y={905} />
				<Buddy x={900} y={915} s={0.36} outfit={OUTFIT.paris} mood="happy" look={-1} seed={9} jump={Math.abs(Math.sin(frame / 6)) * 6} />

				{/* BANGKOK : gratte-ciel, viaduc, trafic */}
				<path d={`M 40 1240 L ${40 + 1000 * lineB} 1240`} stroke="#3BA55C" strokeWidth={10} strokeLinecap="round" />
				{/* trafic qui s'accumule (route sous le viaduc) */}
				<rect x={0} y={1290} width={W} height={100} fill="#5B5B66" />
				{carColors.map((col, i) => {
					const base = (i * 140 + frame * (3.5 - jam * 3.2)) % 1400 - 160;
					const packed = 60 + i * 105;
					const xx = interpolate(jam, [0, 1], [base, packed]);
					return i === 3 ? <TukTuk key={i} x={xx} y={1370} /> : <Car key={i} x={xx} y={1370} color={col} s={0.85} />;
				})}
				{/* viaduc du Skytrain au premier plan */}
				<rect x={0} y={1262} width={W} height={22} fill="#D9D9DE" />
				{[100, 420, 740, 1000].map((px) => (
					<rect key={px} x={px} y={1284} width={30} height={110} fill="#C9C9D0" />
				))}
				<SkyTrain x={sky} y={1262} />
				<Buddy x={1010} y={1390} s={0.3} outfit={OUTFIT.bangkok} mood={jam > 0.6 ? 'worried' : 'neutral'} look={1} seed={10} />
			</svg>
			<HalfLabel text="PARIS" y={140} color={C.frBlue} delay={2} flag="fr" />
			<div style={{position: 'absolute', top: 560, left: 0, right: 0}}>
				{frame > v + 30 ? (
					<Pill delay={v + 30} x={540} y={0} bg={C.frBlueDark} color="#fff" size={36}>
						PARIS : MÉTRO ET MOBILITÉ URBAINE
					</Pill>
				) : null}
			</div>
			<div style={{position: 'absolute', top: 962, left: 0, right: 0}}>
				{frame > v + 110 ? (
					<Pill delay={v + 110} x={540} y={0} bg={C.thBordeaux} color="#fff" size={36}>
						BANGKOK : SKYTRAIN ET TRAFIC ROUTIER
					</Pill>
				) : null}
			</div>
		</AbsoluteFill>
	);
};

// ─────────────────────────────────────────────────────────────
// 07 — Deux façons de vivre : panoramas qui défilent

const Leaves: React.FC<{y0: number; y1: number}> = ({y0, y1}) => {
	const frame = useCurrentFrame();
	return (
		<g>
			{Array.from({length: 14}).map((_, i) => {
				const t = ((frame * (0.8 + (i % 4) * 0.2) + i * 47) % (y1 - y0)) / (y1 - y0);
				const x = ((i * 173) % W) + Math.sin(frame / 15 + i) * 40;
				return (
					<ellipse
						key={i}
						cx={x}
						cy={y0 + t * (y1 - y0)}
						rx={14}
						ry={8}
						fill={['#E8892B', '#D9541E', '#F2B33D'][i % 3]}
						transform={`rotate(${frame * 3 + i * 40} ${x} ${y0 + t * (y1 - y0)})`}
						opacity={0.9}
					/>
				);
			})}
		</g>
	);
};

const Palm: React.FC<{x: number; y: number; s?: number; seed?: number}> = ({x, y, s = 1, seed = 0}) => {
	const frame = useCurrentFrame();
	const sw = Math.sin(frame / 22 + seed) * 6;
	return (
		<g transform={`translate(${x} ${y}) scale(${s})`}>
			<path d={`M 0 0 Q 10 -120 ${sw} -240`} stroke="#6B4A2B" strokeWidth={16} fill="none" strokeLinecap="round" />
			<g transform={`translate(${sw} -240) rotate(${sw})`}>
				{[-150, -110, -70, -30, 10, 50].map((a) => (
					<ellipse key={a} cx={60} cy={0} rx={70} ry={16} fill="#2E9460" transform={`rotate(${a})`} />
				))}
			</g>
		</g>
	);
};

export const S07: React.FC<SceneProps> = ({v, duration}) => {
	const frame = useCurrentFrame();
	const scrollA = interpolate(frame, [0, duration], [40, -760]);
	const scrollB = interpolate(frame, [0, duration], [-760, 40]);
	const night = prog(frame, v + 150, v + 250); // jour -> nuit à Bangkok
	const pTop = ['paris_terrasse', 'paris_louvre', 'paris_seine', 'paris_autumn'];
	const pBot = ['bkk_watarun', 'bkk_nightmarket', 'bkk_boats', 'bkk_yaowarat'];
	const lamps = Array.from({length: 12});
	return (
		<AbsoluteFill>
			<AbsoluteFill style={{background: 'linear-gradient(180deg, #F3D9B1 0%, #EDC08A 50%, #1B6B5A 50%, #0F3D3A 100%)'}} />
			<AbsoluteFill style={{background: `linear-gradient(180deg, transparent 50%, #0A0F24 50%)`, opacity: night * 0.75}} />
			{/* niveau 1 : photos authentiques */}
			<div style={{position: 'absolute', top: 0, left: scrollA, width: 2200, height: 960}}>
				{pTop.map((s, i) => (
					<Photo key={s} src={s} x={i * 460} y={300 + (i % 2) * 40} w={420} h={480} delay={2 + i * 6} border="#fff" radius={40} zoom={[1.05, 1.15]} dur={300} />
				))}
			</div>
			<div style={{position: 'absolute', top: 0, left: scrollB, width: 2200, height: 1920}}>
				{pBot.map((s, i) => (
					<Photo key={s} src={s} x={i * 460} y={1050 + (i % 2) * 30} w={420} h={300} delay={14 + i * 6} border="#fff" radius={40} zoom={[1.05, 1.15]} dur={300} />
				))}
			</div>
			<AbsoluteFill style={{background: 'linear-gradient(180deg, transparent 50%, #0A0F24 50%)', opacity: night * 0.35}} />
			<svg width={W} height={H} style={{position: 'absolute'}}>
				{/* niveau 2 : décor vectoriel */}
				<Leaves y0={200} y1={940} />
				<Palm x={60 + scrollB * 0.2} y={1400} s={0.8} />
				<Palm x={860 + scrollB * 0.2} y={1420} s={0.9} seed={2} />
				{/* lanternes / enseignes du marché qui s'allument */}
				{lamps.map((_, i) => {
					const on = prog(frame, v + 170 + i * 4, v + 176 + i * 4);
					const x = 40 + i * 90;
					return (
						<g key={i}>
							<line x1={x} y1={975} x2={x} y2={995} stroke="#333" strokeWidth={3} />
							<ellipse cx={x} cy={1010} rx={20} ry={24} fill={i % 2 ? '#E94B3C' : '#F2B33D'} opacity={0.35 + 0.65 * on} />
							<circle cx={x} cy={1010} r={34} fill="#FFD27A" opacity={on * 0.35} />
						</g>
					);
				})}
				{/* niveau 3 : personnages au premier plan */}
				<Buddy x={880} y={950} s={0.42} outfit={OUTFIT.parisLight} coat mood="happy" look={-1} seed={11} />
				<Buddy x={990} y={1385} s={0.34} outfit={OUTFIT.bangkok} mood="happy" look={-1} seed={12} pose="wave" flip />
			</svg>
			<HalfLabel text="PARIS" y={180} color={C.frBlue} delay={v + 40} flag="fr" />
			{/* DEUX CULTURES / DEUX CLIMATS / DEUX EXPÉRIENCES */}
			<div style={{position: 'absolute', top: 880, left: 0, right: 0}}>
				{['DEUX CULTURES', 'DEUX CLIMATS', 'DEUX EXPÉRIENCES'].map((t, i) => {
					const at = v + 20 + i * 70;
					const o = prog(frame, at, at + 8) * (i === 2 ? 1 : 1 - prog(frame, at + 62, at + 70));
					if (o <= 0) return null;
					return (
						<div key={t} style={{position: 'absolute', width: '100%', opacity: o}}>
							<Pill delay={at} x={540} y={0} bg={C.gold} color={C.ink} size={52}>
								{t}
							</Pill>
						</div>
					);
				})}
			</div>
		</AbsoluteFill>
	);
};

// ─────────────────────────────────────────────────────────────
// 08 — Le véritable coût de la vie (barres proportionnelles)

const Icon: React.FC<{kind: string; x: number; y: number; s: number}> = ({kind, x, y, s}) => {
	const paths: Record<string, React.ReactNode> = {
		maison: <path d="M -26 4 L 0 -22 L 26 4 L 26 26 L -26 26 Z" fill={C.night} />,
		alimentation: (
			<g fill={C.night}>
				<circle r={20} cy={8} />
				<rect x={-3} y={-28} width={6} height={20} rx={3} />
			</g>
		),
		transport: (
			<g fill={C.night}>
				<rect x={-24} y={-20} width={48} height={36} rx={10} />
				<circle cx={-14} cy={22} r={6} />
				<circle cx={14} cy={22} r={6} />
			</g>
		),
		electricite: <path d="M 4 -28 L -16 4 L 0 4 L -6 28 L 16 -6 L 0 -6 Z" fill={C.night} />,
		telephone: <rect x={-14} y={-26} width={28} height={52} rx={8} fill={C.night} />,
		loisirs: <path d="M 0 -24 L 7 -7 L 25 -7 L 11 4 L 16 22 L 0 11 L -16 22 L -11 4 L -25 -7 L -7 -7 Z" fill={C.night} />,
	};
	return (
		<g transform={`translate(${x} ${y}) scale(${s})`}>
			<circle r={40} fill={C.gold} />
			{paths[kind]}
		</g>
	);
};

export const S08: React.FC<SceneProps> = ({v}) => {
	const frame = useCurrentFrame();
	const BASE = 1300; // y du sol des barres
	const PX = 0.00045; // px par FCFA (1 720 000 -> ~894 px)
	const paris = 1_720_000;
	const bkk = 800_000;
	const parisRent = 950_000;
	const bkkRent = 400_000;
	const grow1 = prog(frame, v + 10, v + 60);
	const grow2 = prog(frame, v + 60, v + 110);
	const tParis = v + 165; // « 1,7 million… à Paris »
	const tBkk = v + 225; // « … 800 000 à Bangkok »
	const cP = interpolate(frame, [tParis - 40, tParis], [0, paris], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
	const cB = interpolate(frame, [tBkk - 30, tBkk], [0, bkk], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
	const lineP = prog(frame, v + 120, v + 150);
	const hP1 = parisRent * PX * grow1;
	const hP2 = (paris - parisRent) * PX * grow2;
	const hB1 = bkkRent * PX * grow1;
	const hB2 = (bkk - bkkRent) * PX * grow2;
	const icons = ['maison', 'alimentation', 'transport', 'electricite', 'telephone', 'loisirs'];
	const overshoot = frame > tParis ? Math.sin((frame - tParis) / 5) * Math.exp(-(frame - tParis) / 15) * 10 : 0;
	return (
		<AbsoluteFill>
			<NightBg />
			<Pop delay={2} top={210} size={54} tracking={2}>
				BUDGET MENSUEL ESTIMÉ
			</Pop>
			<svg width={W} height={H} style={{position: 'absolute'}}>
				{/* pictogrammes */}
				{icons.map((k, i) => (
					<Icon key={k} kind={k} x={190 + i * 140} y={330} s={prog(frame, 8 + i * 4, 18 + i * 4, Easing.out(Easing.back(2)))} />
				))}
				{/* barres */}
				<g>
					<rect x={330} y={BASE - hP1} width={160} height={hP1} fill={C.frBlue} />
					<rect x={330} y={BASE - hP1 - hP2 - overshoot} width={160} height={hP2 + overshoot} rx={0} fill="#7EA0FF" />
					<rect x={590} y={BASE - hB1} width={160} height={hB1} fill={C.thRed} />
					<rect x={590} y={BASE - hB1 - hB2} width={160} height={hB2} fill="#F07A93" />
					<rect x={300} y={BASE} width={480} height={8} rx={4} fill="#fff" opacity={0.7} />
				</g>
				{/* ligne du budget initial : 1 000 000 FCFA */}
				<line x1={60} x2={60 + 960 * lineP} y1={BASE - 1_000_000 * PX} y2={BASE - 1_000_000 * PX} stroke={C.gold} strokeWidth={6} strokeDasharray="20 12" />
				<Buddy x={160} y={1380} s={0.48} outfit={OUTFIT.paris} mood={frame > tParis ? 'wow' : 'neutral'} look={1} seed={13} />
				<Buddy x={920} y={1380} s={0.48} outfit={OUTFIT.bangkok} mood={frame > tBkk ? 'happy' : 'neutral'} look={-1} seed={14} flip />
			</svg>
			{/* légende des catégories */}
			<div style={{position: 'absolute', left: 0, right: 0, top: 1325, display: 'flex', justifyContent: 'center', gap: 30, fontFamily: FONT, fontWeight: 700, fontSize: 26, color: '#fff', opacity: grow2}}>
				<span>
					<span style={{display: 'inline-block', width: 22, height: 22, borderRadius: 6, background: C.frBlue, marginRight: 8, verticalAlign: -3}} />
					<span style={{display: 'inline-block', width: 22, height: 22, borderRadius: 6, background: C.thRed, marginRight: 8, verticalAlign: -3}} />
					Logement
				</span>
				<span>
					<span style={{display: 'inline-block', width: 22, height: 22, borderRadius: 6, background: '#7EA0FF', marginRight: 8, verticalAlign: -3}} />
					<span style={{display: 'inline-block', width: 22, height: 22, borderRadius: 6, background: '#F07A93', marginRight: 8, verticalAlign: -3}} />
					Autres dépenses courantes
				</span>
			</div>
			{/* compteurs */}
			{frame > tParis - 40 ? (
				<Pill delay={tParis - 40} x={410} y={BASE - paris * PX - 50} bg={C.frBlueDark} color="#fff" size={38}>
					PARIS : ≈ <span style={{color: C.gold}}>{fmt(cP)}</span>
				</Pill>
			) : null}
			{frame > tBkk - 30 ? (
				<Pill delay={tBkk - 30} x={690} y={BASE - bkk * PX - 50} bg={C.thBordeaux} color="#fff" size={38}>
					BANGKOK : ≈ <span style={{color: C.gold}}>{fmt(cB)}</span>
				</Pill>
			) : null}
			{lineP > 0.5 ? (
				<div style={{position: 'absolute', left: 790, top: BASE - 1_000_000 * PX - 100, fontFamily: FONT, fontWeight: 900, fontSize: 24, color: C.gold, textAlign: 'right', width: 240, opacity: lineP}}>
					BUDGET DISPONIBLE
					<br />
					{fmt(1_000_000)} FCFA
				</div>
			) : null}
			<div style={{position: 'absolute', left: 0, right: 0, top: 1630, textAlign: 'center', fontFamily: FONT, fontWeight: 500, fontSize: 24, color: '#fff', opacity: 0.6 * prog(frame, 20, 40)}}>
				Estimations 2026 · personne seule · logement en centre-ville
			</div>
		</AbsoluteFill>
	);
};

// ─────────────────────────────────────────────────────────────
// 09 — Attention avant de faire tes valises

const Suitcase: React.FC<{x: number; y: number}> = ({x, y}) => (
	<g transform={`translate(${x} ${y})`}>
		<rect x={-30} y={-210} width={60} height={30} rx={14} fill="none" stroke="#5A4632" strokeWidth={12} />
		<rect x={-80} y={-190} width={160} height={180} rx={30} fill="#D9822B" />
		<rect x={-80} y={-130} width={160} height={14} fill="#B56A1E" />
		<circle cx={-50} cy={0} r={12} fill="#333" />
		<circle cx={50} cy={0} r={12} fill="#333" />
	</g>
);

const BigIcon: React.FC<{kind: 'passport' | 'shield' | 'bubble' | 'wallet'; s: number}> = ({kind, s}) => (
	<g transform={`scale(${s})`}>
		<circle r={86} fill="#F3EFE6" />
		{kind === 'passport' ? (
			<g>
				<rect x={-38} y={-52} width={76} height={104} rx={12} fill="#2D3A6B" />
				<circle cx={0} cy={-8} r={20} fill="none" stroke={C.gold} strokeWidth={5} />
				<rect x={-20} y={28} width={40} height={6} rx={3} fill={C.gold} />
			</g>
		) : kind === 'shield' ? (
			<g>
				<path d="M 0 -56 L 46 -38 L 46 4 Q 46 40 0 58 Q -46 40 -46 4 L -46 -38 Z" fill="#3E9C7A" />
				<rect x={-8} y={-26} width={16} height={52} rx={4} fill="#fff" />
				<rect x={-26} y={-8} width={52} height={16} rx={4} fill="#fff" />
			</g>
		) : kind === 'bubble' ? (
			<g>
				<path d="M -52 -40 Q -52 -56 -36 -56 L 36 -56 Q 52 -56 52 -40 L 52 14 Q 52 30 36 30 L -6 30 L -30 52 L -24 30 L -36 30 Q -52 30 -52 14 Z" fill="#5B7FF0" />
				<circle cx={-20} cy={-12} r={7} fill="#fff" />
				<circle cx={0} cy={-12} r={7} fill="#fff" />
				<circle cx={20} cy={-12} r={7} fill="#fff" />
			</g>
		) : (
			<Wallet x={0} y={0} s={0.5} />
		)}
	</g>
);

export const S09: React.FC<SceneProps> = ({v, duration}) => {
	const frame = useCurrentFrame();
	const items: {k: 'passport' | 'shield' | 'bubble' | 'wallet'; label: string; at: number}[] = [
		{k: 'wallet', label: 'REVENUS LOCAUX', at: v + 30},
		{k: 'passport', label: 'CONDITIONS DE SÉJOUR', at: v + 72},
		{k: 'shield', label: 'ASSURANCE SANTÉ', at: v + 112},
		{k: 'bubble', label: 'LANGUE', at: v + 160},
	];
	const slow = interpolate(frame, [0, duration], [0, 1]);
	const rot = frame * 0.35 - slow * slow * 20; // rotation lente qui ralentit
	const zoom = interpolate(frame, [v + 220, duration], [1, 1.2], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.cubic)});
	const enter = useSpring(0, 13);
	return (
		<AbsoluteFill>
			<NightBg tint="#121A33" desat={0.4} />
			<AbsoluteFill style={{transform: `scale(${zoom})`, transformOrigin: '540px 640px'}}>
				<svg width={W} height={H} style={{position: 'absolute'}}>
					<g opacity={enter} transform={`translate(0 ${(1 - enter) * 120})`}>
						<Suitcase x={660} y={1130} />
						<Buddy x={480} y={1140} s={0.95} mood="think" pose="chin" look={0.3} seed={15} />
					</g>
					{items.map((it, i) => {
						const a = ((i / 4) * 360 + rot - 45) * (Math.PI / 180);
						const rx = 360;
						const ry = 300;
						const x = 540 + Math.cos(a) * rx;
						const y = 760 + Math.sin(a) * ry;
						const s = prog(frame, it.at, it.at + 14, Easing.out(Easing.back(2.2)));
						return (
							<g key={it.k} transform={`translate(${x} ${y}) rotate(${Math.sin(frame / 20 + i) * 6})`}>
								<BigIcon kind={it.k} s={s * 0.9} />
							</g>
						);
					})}
				</svg>
				{items.map((it, i) => {
					const a = ((i / 4) * 360 + rot - 45) * (Math.PI / 180);
					const x = 540 + Math.cos(a) * 360;
					const y = 760 + Math.sin(a) * 300 + 100;
					const s = prog(frame, it.at + 6, it.at + 18);
					return (
						<div
							key={it.k}
							style={{
								position: 'absolute',
								left: Math.max(290, Math.min(790, x)),
								top: y,
								transform: `translate(-50%, 0) scale(${s})`,
								fontFamily: FONT,
								fontWeight: 900,
								fontSize: 28,
								color: '#fff',
								background: 'rgba(255,255,255,0.12)',
								padding: '6px 16px',
								borderRadius: 999,
								whiteSpace: 'nowrap',
							}}
						>
							{it.label}
						</div>
					);
				})}
			</AbsoluteFill>
			<Pop delay={v + 250} top={230} size={70}>
				LE PRIX NE FAIT
				<br />
				<span style={{color: C.gold}}>PAS TOUT.</span>
			</Pop>
		</AbsoluteFill>
	);
};

// ─────────────────────────────────────────────────────────────
// 10 — Le choix final

const Door: React.FC<{x: number; side: 'fr' | 'th'; open: number; photo: string}> = ({x, side, open, photo}) => {
	const fr = side === 'fr';
	const frame = useCurrentFrame();
	const w = 400;
	const h = 640;
	const y = 420;
	return (
		<div style={{position: 'absolute', left: x, top: y, width: w, height: h, perspective: 1200}}>
			{/* ce qu'on voit derrière la porte : la vraie ville */}
			<div style={{position: 'absolute', inset: 0, borderRadius: '200px 200px 30px 30px', overflow: 'hidden', border: `12px solid ${fr ? C.frBlue : C.thRed}`, boxShadow: `0 0 ${40 + open * 60}px ${fr ? C.frBlue : C.thRed}AA`}}>
				<Photo src={photo} x={0} y={0} w={w} h={h} radius={0} zoom={[1.3, 1.1]} dur={150} />
			</div>
			{/* battant */}
			<div
				style={{
					position: 'absolute',
					inset: 12,
					borderRadius: '190px 190px 20px 20px',
					background: fr
						? 'linear-gradient(90deg, #1D3C9E 0 33%, #F5F5F5 33% 66%, #EF4444 66% 100%)'
						: 'linear-gradient(180deg, #A51931 0 16%, #F4F5F8 16% 33%, #2D2A4A 33% 66%, #F4F5F8 66% 83%, #A51931 83% 100%)',
					transformOrigin: fr ? 'left center' : 'right center',
					transform: `rotateY(${(fr ? -1 : 1) * open * 105}deg)`,
					boxShadow: 'inset 0 0 40px rgba(0,0,0,0.25)',
					opacity: open > 0.97 ? 0 : 1,
				}}
			>
				<div style={{position: 'absolute', top: '52%', [fr ? 'right' : 'left']: 30, width: 26, height: 26, borderRadius: 13, background: C.gold}} />
			</div>
			<div style={{position: 'absolute', top: -70, width: '100%', display: 'flex', justifyContent: 'center', transform: `translateY(${Math.sin(frame / 15) * 4}px)`}}>
				{fr ? <FlagFR w={90} /> : <FlagTH w={90} />}
			</div>
		</div>
	);
};

const LOGO_1 = 'ET SI TU VIVAIS';
const LOGO_2 = 'AILLEURS ?';

export const S10: React.FC<SceneProps> = ({v, duration}) => {
	const frame = useCurrentFrame();
	const open = prog(frame, v + 20, v + 50, Easing.inOut(Easing.cubic));
	const look = interpolate(frame, [v + 40, v + 60, v + 80, v + 100, v + 120], [0, -1, -1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
	const logoAt = v + 150; // « Et si tu vivais ailleurs ? »
	const push = prog(frame, v + 100, logoAt + 10, Easing.inOut(Easing.cubic));
	const doorsOut = prog(frame, logoAt - 6, logoAt + 12);
	const globeS = useSpring(logoAt, 14);
	const letter = (i: number, base: number) => {
		const s = prog(frame, base + i * 1.5, base + i * 1.5 + 10, Easing.out(Easing.back(2.5)));
		return {display: 'inline-block', transform: `translateY(${(1 - s) * 60}px) scale(${s})`, opacity: s} as React.CSSProperties;
	};
	return (
		<AbsoluteFill>
			<NightBg />
			<AbsoluteFill style={{transform: `scale(${1 + push * 0.5})`, transformOrigin: '540px 760px', opacity: 1 - doorsOut}}>
				<Door x={70} side="fr" open={open} photo="paris_night" />
				<Door x={610} side="th" open={open} photo="bkk_watarun" />
				<svg width={W} height={H} style={{position: 'absolute'}}>
					<Buddy x={540} y={1340} s={0.75} mood="happy" look={look} seed={16} />
				</svg>
			</AbsoluteFill>
			{frame > v + 40 && frame < logoAt - 4 ? (
				<Pop delay={v + 40} top={230} size={76}>
					<span style={{color: '#8FB0FF'}}>PARIS</span> OU <span style={{color: '#FF8AA0'}}>BANGKOK</span> ?
				</Pop>
			) : null}
			{/* logo de la série */}
			{frame >= logoAt - 6 ? (
				<AbsoluteFill>
					<svg width={W} height={H} style={{position: 'absolute'}}>
						<g opacity={globeS * 0.9} transform={`translate(540 800) scale(${globeS}) translate(-540 -800)`}>
							<Globe cx={540} cy={800} r={300} lon={frame * 1.2} lat={15} idPrefix="logo" simple />
						</g>
					</svg>
					<div style={{position: 'absolute', top: 640, width: '100%', textAlign: 'center', fontFamily: FONT, fontWeight: 900, color: '#fff', textShadow: '0 8px 30px rgba(0,0,0,0.6)'}}>
						<div style={{fontSize: 92, letterSpacing: -1}}>
							{LOGO_1.split('').map((ch, i) => (
								<span key={i} style={letter(i, logoAt)}>
									{ch === ' ' ? ' ' : ch}
								</span>
							))}
						</div>
						<div style={{fontSize: 150, letterSpacing: -3, color: C.gold, lineHeight: 1}}>
							{LOGO_2.split('').map((ch, i) => (
								<span key={i} style={letter(i, logoAt + 14)}>
									{ch === ' ' ? ' ' : ch}
								</span>
							))}
						</div>
					</div>
					<Pop delay={logoAt + 36} top={1040} size={38} weight={700} tracking={0}>
						Une planète. Des milliers de façons de vivre.
					</Pop>
					<Pop delay={logoAt + 30} top={560} size={30} weight={700} tracking={6} color="#ffffffcc">
						ÉPISODE 01 · PARIS VS BANGKOK
					</Pop>
				</AbsoluteFill>
			) : null}
			{/* fin nette */}
			<AbsoluteFill style={{background: '#000', opacity: prog(frame, duration - 8, duration)}} />
		</AbsoluteFill>
	);
};
