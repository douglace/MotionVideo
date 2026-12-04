import React from 'react';
import {Composition} from 'remotion';
import {PerryMotion} from './Video';
import {FPS, TOTAL_FRAMES} from './timeline';

export const RemotionRoot: React.FC = () => (
	<Composition
		id="PerryMotion"
		component={PerryMotion}
		durationInFrames={TOTAL_FRAMES}
		fps={FPS}
		width={1080}
		height={1920}
		defaultProps={{withVoice: true}}
	/>
);
