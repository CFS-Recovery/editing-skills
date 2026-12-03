import React from 'react';
import {Composition} from 'remotion';
import {LibraryOfStorms, libraryOfStormsFrames} from './LibraryOfStorms';
import {ThoughtTrain, thoughtTrainFrames} from './ThoughtTrain';

const FPS = 30;

type ShortDef = {id: string; component: React.FC; frames: (fps: number) => number; defaultProps?: Record<string, unknown>};

// Every src/shorts/<slug>.tsx that exports `composition` registers itself here, so parallel sessions
// can each add their own short without editing a shared file. Copy files are .ts and are skipped.
const ctx = require.context('./shorts', false, /\.tsx$/);
const discovered: ShortDef[] = ctx
	.keys()
	.map((k) => ctx(k).composition as ShortDef | undefined)
	.filter((c): c is ShortDef => Boolean(c))
	.sort((a, b) => a.id.localeCompare(b.id));

const SHORTS: ShortDef[] = [
	{id: 'ThoughtTrain', component: ThoughtTrain, frames: thoughtTrainFrames},
	{id: 'LibraryOfStorms', component: LibraryOfStorms, frames: libraryOfStormsFrames},
	...discovered,
];

export const RemotionRoot: React.FC = () => (
	<>
		{SHORTS.map(({id, component, frames, defaultProps}) => (
			<Composition key={id} id={id} component={component} durationInFrames={frames(FPS)} fps={FPS} width={1080} height={1920} defaultProps={defaultProps} />
		))}
	</>
);
