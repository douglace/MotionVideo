// Chronologie de la vidéo : une scène = un clip de voix off.
// Les durées viennent des fichiers générés (public/vo/sN.wav). Si tu régénères
// la voix, mets à jour `voice` (en secondes) : tout le reste se recale.

export const FPS = 30;
export const LEAD = 0.3; // silence avant la première phrase
export const GAP = 0.45; // respiration entre deux scènes
export const TAIL = 1.8; // tenue finale

export type SceneId = 's1' | 's2' | 's3' | 's4' | 's5' | 's6' | 's7' | 's8';

// Sous-titres : "|" = pause marquée dans la voix, *mot* = mot mis en avant (or).
export const SCRIPT: {id: SceneId; voice: number; captions: string}[] = [
	{
		id: 's1',
		voice: 6.0,
		captions: '*8 juillet 1853.* | Vous remontez / vos filets, / dans la *baie d\'Edo.*',
	},
	{
		id: 's2',
		voice: 7.01,
		captions: 'Au large, / *quatre navires noirs* / avancent / contre le vent. | Ils crachent / une fumée noire.',
	},
	{
		id: 's3',
		voice: 10.26,
		captions:
			'Vous n\'avez / jamais vu ça. | Depuis plus / de *deux siècles,* / les shoguns *Tokugawa* / gardent le pays / presque fermé. / Seuls les *Hollandais* / et les *Chinois* / peuvent y commercer.',
	},
	{
		id: 's4',
		voice: 12.68,
		captions:
			'À leur bord, / le commodore américain / *Matthew Perry.* / Il apporte une lettre / du président / *Millard Fillmore.* / L\'Amérique veut des ports / pour ravitailler / ses navires. | Et du *commerce.*',
	},
	{
		id: 's5',
		voice: 5.35,
		captions: 'Il repart. | Et il revient / l\'année suivante, / avec *plus de navires.*',
	},
	{
		id: 's6',
		voice: 13.74,
		captions:
			'*31 mars 1854 :* / traité de *Kanagawa.* / *Shimoda* et *Hakodate* / s\'ouvrent / aux navires américains. / En *1858,* / les traités / de commerce suivent.',
	},
	{
		id: 's7',
		voice: 7.56,
		captions: 'Au Japon, / la colère gronde / contre le shogun. / En *1868,* / le shogunat *tombe.*',
	},
	{
		id: 's8',
		voice: 12.8,
		captions:
			'Ce jour-là, / dans votre barque, / vous avez vu passer / *la fin d\'un monde.* | Une ouverture imposée / par l\'étranger / peut-elle devenir / l\'occasion / de *reprendre son destin* / en main ?',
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
			duration: Math.round((end - start) * FPS),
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
// (une pause "|" compte pour ~0,3 s). Frames relatives au début de la scène.
export const chunkCaptions = (captions: string, voice: number, voiceFrom: number): CaptionChunk[] => {
	const tokens = captions.split(/\s*(\/|\|)\s*/).filter((x) => x && x !== '/');
	const PAUSE_W = 6;
	const weights = tokens.map((tk) => (tk === '|' ? PAUSE_W : tk.replace(/[*\s]/g, '').length + 2));
	const total = weights.reduce((a, b) => a + b, 0);
	const speech = voice - 0.35; // les clips TTS commencent/finissent par un court silence
	const out: CaptionChunk[] = [];
	let acc = 0.15;
	tokens.forEach((tk, i) => {
		const d = (weights[i] / total) * speech;
		if (tk !== '|') {
			out.push({text: tk, from: voiceFrom + Math.round(acc * FPS), to: voiceFrom + Math.round((acc + d) * FPS)});
		}
		acc += d;
	});
	// chaque morceau reste affiché jusqu'au suivant
	for (let i = 0; i < out.length - 1; i++) out[i].to = out[i + 1].from;
	return out;
};
