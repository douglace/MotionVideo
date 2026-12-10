import React from 'react';
import {Composition} from 'remotion';
import {FPS, RiskRoad, TOTAL} from './Video';

export const RemotionRoot: React.FC = () => (
	<Composition id="RiskRoad" component={RiskRoad} durationInFrames={TOTAL} fps={FPS} width={1080} height={1920} />
);
