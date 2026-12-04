import React from 'react';
import {useVideoConfig} from 'remotion';
import {Scene, Segment, SegmentedEdit, editFrames} from './Edit';
import {EndCard, G1Momentum, G2Anxiety, G3Range, G4TurnAround, G5Earlier, S1Journey, S2Tiny} from './scenes';

const callback: Scene = (p) => <G2Anxiety {...p} callback />;

// "Catch thoughts before they gain momentum" short. Source seconds; no B-roll (Miguel, Oct 20).
// No holds: the edit keeps the source's exact length and audio (Miguel, Oct 20: never pause or slow the audio).
export const THOUGHT_TRAIN: Segment[] = [
	{src: [0, 3.8]}, //                                   hook on camera
	{src: [3.8, 10.9], scene: G1Momentum}, //  the spiral speeds up
	{src: [10.9, 17.8], scene: G2Anxiety}, //  anxiety bars
	{src: [17.8, 22.6], scene: S1Journey},  //            split: years ago to zero anxiety
	{src: [22.6, 26.5], scene: callback}, //   bars callback ("the middle of this")
	{src: [26.5, 32.85], scene: G3Range}, //   the calm zone
	{src: [32.85, 36.05], scene: S2Tiny}, //              split: it can be tiny (source leaves its stock clip at 32.83)
	{src: [36.05, 42.62], scene: G4TurnAround}, // breaths turn it around
	{src: [42.62, 47.38], scene: G5Earlier}, // earlier is smaller + full-video card
	{src: [47.38, 52.37], scene: EndCard}, //             branded end card
];

export const thoughtTrainFrames = (fps: number) => editFrames(THOUGHT_TRAIN, fps);

export const ThoughtTrain: React.FC = () => {
	useVideoConfig();
	return <SegmentedEdit src="source.mp4" segments={THOUGHT_TRAIN} />;
};
