import React from 'react';
import {Composition} from 'remotion';
import {ParisBangkok} from './Video';
import {FPS, TOTAL_FRAMES} from './timeline';

export const RemotionRoot: React.FC = () => (
	<Composition
		id="ParisBangkok"
		component={ParisBangkok}
		durationInFrames={TOTAL_FRAMES}
		fps={FPS}
		width={1080}
		height={1920}
		defaultProps={{withVoice: true, withMusic: true}}
	/>
);
