import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile} from 'remotion';
import {Captions} from './components/Captions';
import {FontFaces, Grain, SceneFade} from './components/kit';
import {SCENES} from './scenes/Scenes';
import {chunkCaptions, SCRIPT, TIMINGS, TOTAL_FRAMES} from './timeline';

export type VideoProps = {withVoice: boolean};

// Scènes où un impact sonore souligne l'arrivée d'une carte / d'un chiffre.
const HITS: Record<string, number> = {s1: 2, s2: 6, s5: 60, s6: 4, s7: 112};

export const PerryMotion: React.FC<VideoProps> = ({withVoice}) => (
	<AbsoluteFill style={{background: '#17161A'}}>
		<FontFaces />
		<Audio src={staticFile('sfx/sea.mp3')} volume={0.35} />
		{TIMINGS.map((t, i) => {
			const Scene = SCENES[t.id];
			const chunks = chunkCaptions(SCRIPT[i].captions, t.voice, t.voiceFrom);
			return (
				<Sequence key={t.id} from={t.from} durationInFrames={t.duration} name={t.id}>
					<SceneFade duration={t.duration} inF={i === 0 ? 1 : 8} outF={i === TIMINGS.length - 1 ? 20 : 8}>
						<Scene duration={t.duration} v={t.voiceFrom} />
						<Captions chunks={chunks} />
					</SceneFade>
					{withVoice ? (
						<Sequence from={t.voiceFrom}>
							<Audio src={staticFile(`vo/${t.id}.wav`)} />
						</Sequence>
					) : null}
					<Sequence from={0} durationInFrames={20}>
						<Audio src={staticFile('sfx/whoosh.mp3')} volume={0.5} />
					</Sequence>
					{HITS[t.id] !== undefined ? (
						<Sequence from={t.voiceFrom + HITS[t.id]} durationInFrames={45}>
							<Audio src={staticFile('sfx/hit.mp3')} volume={0.8} />
						</Sequence>
					) : null}
				</Sequence>
			);
		})}
		<Grain />
	</AbsoluteFill>
);

export {TOTAL_FRAMES};
