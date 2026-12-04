import {registerRoot} from 'remotion';
import {AdsRoot} from './Root';

// Separate entry for the 1x1 booked-call mechanism ads (src/Root.tsx renders every short at 1080x1920).
// Render: npx remotion render src/ads/index.ts <Id> out/<slug>-v1.mp4 --codec=h264 --crf=17 --audio-bitrate=192k
registerRoot(AdsRoot);
