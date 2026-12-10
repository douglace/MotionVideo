import React from 'react';
import {AbsoluteFill, Audio, Sequence, interpolate, staticFile} from 'remotion';
import {FontFaces} from './kit';
import {OPEN_AT, S1Crowd, S2Duo, S3Fork, S4Path, S5Storm, S6Dusk, S7Door, S8Gold, S9End} from './scenes';

// Calé sur la musique ElevenLabs (music.mp3) : le beat entre à 7,4 s (f222), drop à 38,8 s (f1164).
export const FPS = 30;
export const SCENES: [React.FC, number, number][] = [
	[S1Crowd, 0, 222],
	[S2Duo, 222, 420],
	[S3Fork, 420, 600],
	[S4Path, 600, 750],
	[S5Storm, 750, 960],
	[S6Dusk, 960, 1125],
	[S7Door, 1125, 1350],
	[S8Gold, 1350, 1560],
	[S9End, 1560, 1650],
];
export const TOTAL = 1650;

export const RiskRoad: React.FC = () => (
	<AbsoluteFill style={{background: '#000'}}>
		<FontFaces />
		{SCENES.map(([Comp, from, to], i) => (
			<Sequence key={i} from={from} durationInFrames={to - from}>
				<Comp />
			</Sequence>
		))}
		<Audio src={staticFile('audio/music.mp3')} volume={(f) => interpolate(f, [1600, 1650], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})} />
		<Sequence from={750} durationInFrames={241}>
			<Audio src={staticFile('audio/sfx-storm.mp3')} volume={(f) => interpolate(f, [0, 180, 240], [0.75, 0.6, 0], {extrapolateRight: 'clamp'})} />
		</Sequence>
		<Sequence from={1125 + OPEN_AT - 6} durationInFrames={151}>
			<Audio src={staticFile('audio/sfx-door.mp3')} volume={0.7} />
		</Sequence>
	</AbsoluteFill>
);
