import React from 'react';
import {AbsoluteFill, Audio, interpolate, Sequence, staticFile} from 'remotion';
import {Captions} from './components/Captions';
import {FontFaces, Grain, SceneFade} from './components/kit';
import {S01, S02, S03, S04, S05} from './scenes/ScenesA';
import {S06, S07, S08, S09, S10} from './scenes/ScenesB';
import {chunkCaptions, SceneId, SCRIPT, TIMINGS, TOTAL_FRAMES} from './timeline';
import type {SceneProps} from './scenes/ScenesA';

export type VideoProps = {withVoice: boolean; withMusic: boolean};

const SCENES: Record<SceneId, React.FC<SceneProps>> = {s01: S01, s02: S02, s03: S03, s04: S04, s05: S05, s06: S06, s07: S07, s08: S08, s09: S09, s10: S10};

// Sound design : [fichier, frame relative au début de la voix de la scène, volume]
const SFX: Record<SceneId, [string, number, number][]> = {
	s01: [['coins', 2, 0.55], ['counter', 4, 0.35], ['impact', 52, 0.7], ['whoosh', 80, 0.5], ['impact', 90, 0.45]],
	s02: [['whoosh', -6, 0.5], ['gps', 10, 0.4], ['pulse', 24, 0.35], ['whoosh', 52, 0.35], ['gps', 108, 0.4], ['pulse', 118, 0.35]],
	s03: [['keys', 10, 0.5], ['counter', 106, 0.35], ['register', 132, 0.4], ['keys', 170, 0.35], ['counter', 174, 0.35], ['register', 200, 0.4]],
	s04: [['counter', 30, 0.45], ['coins', 34, 0.4], ['register', 82, 0.45], ['impact', 150, 0.35]],
	s05: [['whoosh', -6, 0.45], ['sizzle', 40, 0.25], ['coins', 140, 0.45]],
	s06: [['bell', 10, 0.35], ['train', 20, 0.45], ['train', 120, 0.5], ['horns', 165, 0.3]],
	s07: [['whoosh', -6, 0.4], ['pulse', 20, 0.25], ['pulse', 90, 0.25], ['pulse', 160, 0.25]],
	s08: [['pulse', 10, 0.35], ['pulse', 60, 0.35], ['tick', 125, 0.4], ['counter', 125, 0.35], ['pulse', 165, 0.45], ['counter', 195, 0.35], ['pulse', 225, 0.45]],
	s09: [['pulse', 30, 0.3], ['pulse', 72, 0.3], ['pulse', 112, 0.3], ['pulse', 160, 0.3]],
	s10: [['whoosh', 18, 0.5], ['signature', 146, 0.75]],
};

// Volume de la musique : discrète sous la voix, atténuée sur l'avertissement (scène 9), montée finale.
const s09 = TIMINGS[8];
const s10 = TIMINGS[9];
const musicVolume = (f: number) => {
	const base = 0.16;
	const dip = interpolate(f, [s09.from, s09.from + 15, s10.from - 5, s10.from + 10], [1, 0.45, 0.45, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
	const rise = interpolate(f, [s10.from + 100, s10.from + 150], [1, 1.9], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
	const end = interpolate(f, [TOTAL_FRAMES - 40, TOTAL_FRAMES - 6], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
	return base * dip * rise * end;
};

export const ParisBangkok: React.FC<VideoProps> = ({withVoice, withMusic}) => (
	<AbsoluteFill style={{background: '#0B1433'}}>
		<FontFaces />
		{withMusic ? <Audio src={staticFile('music/bed.mp3')} volume={musicVolume} /> : null}
		{TIMINGS.map((t, i) => {
			const Scene = SCENES[t.id];
			const chunks = chunkCaptions(SCRIPT[i].captions, t.voice, t.voiceFrom);
			return (
				<Sequence key={t.id} from={t.from} durationInFrames={t.duration} name={t.id}>
					<SceneFade duration={t.duration} inF={i === 0 ? 1 : 6} outF={i === TIMINGS.length - 1 ? 1 : 6}>
						<Scene duration={t.duration} v={t.voiceFrom} />
						{withVoice ? <Captions chunks={chunks} /> : null}
					</SceneFade>
					{withVoice ? (
						<Sequence from={t.voiceFrom}>
							<Audio src={staticFile(`vo/${t.id}.wav`)} volume={1} />
						</Sequence>
					) : null}
					{SFX[t.id].map(([name, at, vol], k) => (
						<Sequence key={k} from={Math.max(0, t.voiceFrom + at)} durationInFrames={110}>
							<Audio src={staticFile(`sfx/${name}.wav`)} volume={vol} />
						</Sequence>
					))}
				</Sequence>
			);
		})}
		<Grain />
	</AbsoluteFill>
);
