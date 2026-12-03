import React from 'react';
import {Segment, SegmentedEdit, editFrames} from './Edit';
import {G1Library, G2FlareUp, G3Climb, S1Stronger, S2Adjust, StormsEndCard} from './scenes-storms';

// "Build a library of survived storms" short (youtube.com/shorts/EohEdGjGUj0). Source seconds.
// Source stock clips: books 8.47-10.72, man rubbing his neck 21.98-24.32; promo overlay from 36.03; end card from 38.83.
export const LIBRARY_OF_STORMS: Segment[] = [
	{src: [0, 4.74]}, //                          hook on camera
	{src: [4.74, 14.15], scene: G1Library}, //    the library fills, fear shrinks
	{src: [14.15, 20.5], scene: S1Stronger}, //   split: stronger every time
	{src: [20.5, 27.65], scene: G2FlareUp}, //    flare-up: discomfort, little fear
	{src: [27.65, 31.7], scene: S2Adjust}, //     split: adjustment periods
	{src: [31.7, 38.83], scene: G3Climb}, //      dips and springboards to the next level + full-video card
	{src: [38.83, 43.86], scene: StormsEndCard}, // branded end card
];

export const libraryOfStormsFrames = (fps: number) => editFrames(LIBRARY_OF_STORMS, fps);

export const LibraryOfStorms: React.FC = () => <SegmentedEdit src="storms/source.mp4" segments={LIBRARY_OF_STORMS} />;
