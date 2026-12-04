import React from 'react';
import {Composition} from 'remotion';

const FPS = 30;

type AdDef = {id: string; component: React.FC; frames: (fps: number) => number};

// Every src/ads/<slug>.tsx that exports `composition` registers itself here, square (1080x1080).
// Ideas and sources for each ad: operations/grok-bots-oct2026/paid-ads-bot/BOOKED-CALL-MECHANISM-ADS.md
const ctx = require.context('./', false, /\.tsx$/);
const ADS: AdDef[] = ctx
	.keys()
	.map((k) => ctx(k).composition as AdDef | undefined)
	.filter((c): c is AdDef => Boolean(c))
	.sort((a, b) => a.id.localeCompare(b.id));

export const AdsRoot: React.FC = () => (
	<>
		{ADS.map(({id, component, frames}) => (
			<Composition key={id} id={id} component={component} durationInFrames={frames(FPS)} fps={FPS} width={1080} height={1080} />
		))}
	</>
);
