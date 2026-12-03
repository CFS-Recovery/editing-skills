import React from 'react';
import {Segment, SegmentedEdit, editFrames} from '../Edit';
import {useT} from '../primitives';
import {Caption, FogLines, HubCalm, KitFrame, KitSplit, PeopleGrid, RingCallouts, hookScene} from '../kit';
import {VSF2 as K} from './visual-snow-forest-v2.copy';

// v2 kit pilot of "Does visual snow go away?" (forest, youtube.com/shorts/SA2xAzI_E3U).
// Same source map as visual-snow-forest.tsx: reply card up until the 6.2 jump cut, takes cut at 19.83, 28.97,
// 37.77, 41.13, 43.93; captions at y ~1410-1560; splits use shift 440. No logo, promo or end card.
// v2 (Miguel, Oct 25): four long scenes (two graphics, two splits) instead of six, each building step by step.
// Hook card (Oct 25): no TitleCover. The opening (0-6.2) shows the headline over his clip, cropped to source rows 655-1380
// (under the reply card, above the captions); after 3.5 s the card line takes the headline's place.

type P = {from: number; to: number};
const SRC = 'visual-snow-forest/source.mp4';
const SHIFT = 440;

// ---------- S1: one figure lights (him), then the rest light in a wave (so many others) ----------
const S1: React.FC<P> = ({from, to}) => {
	const t = useT(from);
	const c = K.s1;
	return (
		<KitSplit from={from} to={to} lead={c.lead} accent={c.accent} src={SRC} shift={SHIFT}>
			{/* Safe zone (Oct 25): grid y0 330 to 260 and labels 710 to 575 (panel coordinates), so the labels end above panel y 650 (frame 1470) */}
			<PeopleGrid t={t} from={from} cols={7} rows={3} x0={180} y0={260} gap={120} oneAt={6.8} manyAt={8.0} oneLabel={c.one} manyLabel={c.many} labelY={575} />
		</KitSplit>
	);
};

// ---------- G1: a ring that fills as each way it can look gets checked off ----------
const G1: React.FC<P> = ({from, to}) => {
	const t = useT(from);
	const c = K.g1;
	return (
		<KitFrame from={from} to={to} lead={c.lead} accent={c.accent} headingY={270}>
			<Caption t={t} at={13.6} text={c.sub} y={430} size={38} /> {/* "during adjustment periods" */}
			<RingCallouts
				t={t}
				from={from}
				cx={540}
				cy={1040}
				r={190}
				center={c.center}
				items={[
					{at: 22.1, label: c.item1, x: 70, y: 770, align: 'left'}, // "blurry vision"
					{at: 24.7, label: c.item2, x: 960, y: 770, align: 'right'}, // "zooming in"
					{at: 28.5, label: c.item3, x: 70, y: 1310, align: 'left'}, // "shaky"
					{at: 30.9, label: c.item4, x: 960, y: 1310, align: 'right'}, // "wavy"
				]}
			/>
		</KitFrame>
	);
};

// ---------- S2: words that come out of a haze (dream state, fog) ----------
const S2: React.FC<P> = ({from, to}) => {
	const t = useT(from);
	const c = K.s2;
	return (
		<KitSplit from={from} to={to} lead={c.lead} accent={c.accent} src={SRC} shift={SHIFT}>
			<FogLines t={t} from={from} y0={330} gap={170} lines={[{at: 33.7, text: c.line1}, {at: 35.6, text: c.line2}]} />
		</KitSplit>
	);
};

// ---------- G2: restless symptom dots around a dim core; the core lights and the dots settle (Miguel, Oct 25: no road) ----------
const G2: React.FC<P> = ({from, to}) => {
	const t = useT(from);
	const c = K.g2;
	return (
		<KitFrame from={from} to={to} lead={c.lead} accent={c.accent}>
			{/* Safe zone (Oct 25): hub cy 1010 to 930 so the label under the dots (cy + 460) ends above y 1470 with the push-in;
			    the caption moves up 15 px (455 to 440) to keep room above the top dots */}
			<Caption t={t} at={51.3} text={c.caption} y={440} /> {/* "focus on the main problem" */}
			<HubCalm
				t={t}
				from={from}
				cx={540}
				cy={930}
				hubAt={39.6} // "fixing the nervous system as a whole"
				easeAt={47.1} // "a lot of the other symptoms"
				center={c.sign1}
				easeLabel={c.sign2}
			/>
		</KitFrame>
	);
};

// Rows 655-1380: the reply card ends at row 633 (on until 6.2), the captions start at row 1403; checked every 0.25 s from 0 to 7.0.
const Hook = hookScene({src: SRC, rows: [655, 1380], ...K.headline, after: K.card});

export const VSF2_SEGMENTS: Segment[] = [
	{src: [0, 6.2], scene: Hook}, //     hook card: headline, then the card line
	{src: [6.2, 11.75], scene: S1}, //   split: me, and so many others
	{src: [11.75, 32.15], scene: G1}, // what it can look like: the ring fills
	{src: [32.15, 37.72], scene: S2}, // split: dream state, fog (inside the 28.97-37.77 take)
	{src: [37.72, 55.61], scene: G2}, // how I handled it: the core lights, the dots settle, to the end
];
export const vsf2Frames = (fps: number) => editFrames(VSF2_SEGMENTS, fps);
export const VisualSnowForestV2: React.FC = () => <SegmentedEdit src={SRC} segments={VSF2_SEGMENTS} />;

export const composition = {id: 'VisualSnowForestV2', component: VisualSnowForestV2, frames: vsf2Frames};
