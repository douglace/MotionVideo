// Chronologie : une scène = un clip de voix off (public/vo/sNN.wav, Gemini TTS « Charon »).
// Si tu régénères une voix, mets sa durée (s) dans `voice` : tout le reste se recale.

export const FPS = 30;
export const LEAD = 0.35; // silence avant la première phrase
export const GAP = 0.5; // respiration entre deux scènes
export const TAIL = 2.2; // tenue finale (logo)

export type SceneId = 's01' | 's02' | 's03' | 's04' | 's05' | 's06' | 's07' | 's08' | 's09' | 's10';

// Sous-titres : "/" = coupe entre deux sous-titres, "|" = pause audible,
// *mot* = chiffre ou mot important (jaune doré). Deux lignes maximum par sous-titre.
export const SCRIPT: {id: SceneId; voice: number; captions: string}[] = [
	{
		id: 's01',
		voice: 8.93,
		captions:
			'Imagine avoir / *un million de francs CFA* / chaque mois. | À *Paris,* ton budget / pourrait être *insuffisant.* / À *Bangkok,* il pourrait te permettre / de vivre *confortablement.*',
	},
	{
		id: 's02',
		voice: 6.11,
		captions: 'Direction *Paris,* / capitale française, / puis *Bangkok,* capitale de la Thaïlande, / en plein cœur / de l\'Asie du Sud-Est.',
	},
	{
		id: 's03',
		voice: 8.48,
		captions:
			'Commençons par le *logement.* / En centre-ville, un appartement / avec une chambre / coûte en moyenne près de / *950 000 francs CFA* à Paris, / contre environ *400 000* à Bangkok.',
	},
	{
		id: 's04',
		voice: 6.47,
		captions: 'Rien qu\'après le loyer, / il te resterait environ / *50 000 francs* à Paris, / contre *600 000* à Bangkok. / Et tu n\'as encore / *rien mangé.*',
	},
	{
		id: 's05',
		voice: 7.86,
		captions:
			'Côté alimentation, / Bangkok se distingue / par ses *marchés* / et sa *cuisine de rue.* / Un repas simple peut coûter / *beaucoup moins cher* qu\'à Paris, / surtout si tu *manges local.*',
	},
	{
		id: 's06',
		voice: 7.75,
		captions:
			'Pour te déplacer, | Paris dispose / d\'un vaste réseau de *métro.* / Bangkok possède aussi / des *trains urbains modernes,* / mais ses *embouteillages* / peuvent compliquer certains trajets.',
	},
	{
		id: 's07',
		voice: 9.49,
		captions:
			'Mais vivre ailleurs, | ce n\'est pas seulement / *dépenser moins.* / À Paris, tu découvres les *cafés,* / les *musées* et *quatre saisons.* / À Bangkok, les *temples,* / les *marchés nocturnes* / et un *climat tropical.*',
	},
	{
		id: 's08',
		voice: 9.05,
		captions:
			'En comptant le logement / et les dépenses courantes, / vivre seul en centre-ville / reviendrait à environ / *1,7 million de francs* par mois / à Paris, contre près de / *800 000* à Bangkok.',
	},
	{
		id: 's09',
		voice: 11.98,
		captions:
			'*Attention :* | les *salaires locaux,* | les *visas,* | l\'*assurance santé* / et la *langue* / peuvent complètement / changer l\'équation. | Un pays *moins cher* / n\'est pas forcément / *plus facile à vivre.*',
	},
	{
		id: 's10',
		voice: 7.3,
		captions:
			'Alors, avec *un million de francs CFA* / chaque mois, / tu choisirais *Paris*… / ou *Bangkok* ? | Et si tu vivais *ailleurs* ?',
	},
];

export type SceneTiming = {id: SceneId; from: number; duration: number; voiceFrom: number; voice: number};

export const TIMINGS: SceneTiming[] = (() => {
	const out: SceneTiming[] = [];
	let t = 0;
	SCRIPT.forEach((s, i) => {
		const start = t;
		const voiceStart = start + (i === 0 ? LEAD : GAP / 2);
		const end = voiceStart + s.voice + (i === SCRIPT.length - 1 ? TAIL : GAP / 2);
		out.push({
			id: s.id,
			from: Math.round(start * FPS),
			duration: Math.round(end * FPS) - Math.round(start * FPS),
			voiceFrom: Math.round((voiceStart - start) * FPS),
			voice: s.voice,
		});
		t = end;
	});
	return out;
})();

export const TOTAL_FRAMES = TIMINGS.reduce((a, s) => a + s.duration, 0);

export type CaptionChunk = {text: string; from: number; to: number};

// Découpe un texte de sous-titres en morceaux minutés, au prorata des lettres
// (une pause "|" compte pour ~0,35 s). Frames relatives au début de la scène.
export const chunkCaptions = (captions: string, voice: number, voiceFrom: number): CaptionChunk[] => {
	const tokens = captions.split(/\s*(\/|\|)\s*/).filter((x) => x && x !== '/');
	const PAUSE_W = 7;
	const weights = tokens.map((tk) => (tk === '|' ? PAUSE_W : tk.replace(/[*\s]/g, '').length + 2));
	const total = weights.reduce((a, b) => a + b, 0);
	const speech = voice - 0.4;
	const out: CaptionChunk[] = [];
	let acc = 0.1;
	tokens.forEach((tk, i) => {
		const d = (weights[i] / total) * speech;
		if (tk !== '|') {
			out.push({text: tk, from: voiceFrom + Math.round(acc * FPS), to: voiceFrom + Math.round((acc + d) * FPS)});
		}
		acc += d;
	});
	for (let i = 0; i < out.length - 1; i++) out[i].to = out[i + 1].from;
	if (out.length) out[out.length - 1].to += 6;
	return out;
};
