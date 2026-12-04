import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Segment, SegmentedEdit, editFrames} from '../Edit';
import {C, FONT, prog} from '../brand';
import {useT} from '../primitives';
import {BrickWall, Gauge, KitFrame, VTimeline, focus, hookScene} from '../kit';
import {RSC2 as K} from './recovery-stories-common-v2.copy';

// v2 kit pilot of "What ALL CFS Recovery Stories Have In Common" (youtube.com/shorts/J4Q0JUHNHHA).
// Same source and rules as recovery-stories-common.tsx (audiogram layout, logo off, no promo or end card).
// v2 (Miguel, Oct 25): three long graphics instead of six short ones, each building one step at a time,
// covering 9.2s to the end. The promise line (48.2-54.6) now sits under the brick-wall graphic with no new label on it.
// Hook card (Oct 25): no TitleCover. The opening (0-9.2) shows the headline over his clip, cropped to the audiogram's
// video window (source rows 660-1255, clear of the burned-in title above and the progress bar and captions below);
// after 3.5 s the head line takes the headline's place.

type P = {from: number; to: number};
const SRC = 'recovery-stories-common/source.mp4';

// ---------- G1: a timeline that fills in step by step (small things, expand, rest, a bit more) ----------
const G1: React.FC<P> = ({from, to}) => {
	const t = useT(from);
	const c = K.g1;
	return (
		<KitFrame from={from} to={to} lead={c.lead} accent={c.accent}>
			{/* Safe zone (Oct 25): the timeline sits 40 px higher (was 560 to 1480), so its track and arrow end above y 1470
			    with the push-in; same spacing between milestones */}
			<VTimeline
				t={t}
				from={from}
				x={190}
				y0={520}
				y1={1440}
				items={[
					{at: 10.3, label: c.item1}, // "small things every single day"
					{at: 12.4, label: c.item2}, // "expand their baseline ... their activities"
					{at: 20.0, label: c.item3}, // "then they'd rest, let their body adapt"
					{at: 21.6, label: c.item4}, // "then they'd do a little bit more, then they'd rest"
				]}
			/>
		</KitFrame>
	);
};

// ---------- G2: a dial whose needle swings over and settles in the calm zone (only the calm state is named: FTC Oct 25) ----------
const G2: React.FC<P> = ({from, to}) => {
	const t = useT(from);
	const c = K.g2;
	return (
		<KitFrame from={from} to={to} lead={c.lead} accent={c.accent}>
			<Gauge
				t={t}
				from={from}
				cx={540}
				cy={1010}
				r={320}
				swingAt={26.0} // "starting small"
				calmLabel={c.calm}
				readouts={[
					{at: 28.1, label: c.r1}, // "you don't overwhelm yourself"
					{at: 32.9, label: c.r2}, // "you're not looking for a miracle change"
				]}
			/>
		</KitFrame>
	);
};

// ---------- G3: a wall that goes up brick by brick while he talks about the foundation (Miguel, Oct 25: no road) ----------
// Safe zone (Oct 25): the wall, its ground line and its caption sit 120 px higher (ground 1344, caption 1390), above y 1470
// with the push-in. The three lines stay where they were, so they're drawn here in the kit's BrickWall style and the
// wall gets none of its own; the gap between the lines and the wall closes from 256 to 136 px.
const blueGlow = (a: number, px: number) => `0 0 ${px}px rgba(0,162,254,${a})`;
const GROUND_TRIM = 'polygon(0 0, 1080px 0, 1080px 1440px, 962px 1440px, 962px 1490px, 1080px 1490px, 1080px 1920px, 0 1920px, 0 1490px, 118px 1490px, 118px 1440px, 0 1440px)';
const WallLines: React.FC<{t: number; from: number; lines: {at: number; label: string}[]}> = ({t, from, lines}) => (
	<AbsoluteFill style={{opacity: prog(t, from, 1.2)}}>
		{lines.map((l, i) => {
			const f = focus(t, l.at, lines[i + 1]?.at);
			const current = f.on > 0.5 && f.past < 0.5;
			return (
				<div
					key={i}
					style={{
						position: 'absolute',
						left: 80,
						right: 80,
						top: 560 + i * 82,
						textAlign: 'center',
						fontFamily: FONT,
						fontWeight: 800,
						fontSize: 50,
						color: current ? C.blue : C.white,
						textShadow: current ? blueGlow(0.45 * (1 - f.past), 22) : 'none',
						opacity: f.opacity,
						filter: `blur(${f.blur}px)`,
					}}
				>
					{l.label}
				</div>
			);
		})}
	</AbsoluteFill>
);

const G3: React.FC<P> = ({from, to}) => {
	const t = useT(from);
	const c = K.g3;
	return (
		<KitFrame from={from} to={to} lead={c.lead} accent={c.accent}>
			<WallLines
				t={t}
				from={from}
				lines={[
					{at: 41.1, label: c.sign2}, // "building a strong foundation"
					{at: 43.1, label: c.sign1}, // "the things you do now"
					{at: 46.4, label: c.sign3}, // "a week from now ... a month from now" (no timeline on screen)
				]}
			/>
			{/* The clip trims only the two ends of the ground line (kit y 1464, x 90 to 990) to x 118 to 962: lifted to 1344,
			    its full width would reach x 1006 with the push-in, into the button strip. Bricks and caption are untouched. */}
			<AbsoluteFill style={{transform: 'translateY(-120px)', clipPath: GROUND_TRIM}}>
				<BrickWall
					t={t}
					from={from}
					layFrom={40.3}
					layTo={56.6}
					lines={[]}
					caption={{at: 55.6, text: c.caption}} // "if you start small, it'll keep you from overdoing it"
				/>
			</AbsoluteFill>
		</KitFrame>
	);
};

// Rows 660-1255: the video window (656-1259), 22 rows under the burned-in title; checked every 0.25 s from 0 to 10.0.
const Hook = hookScene({src: SRC, rows: [660, 1255], ...K.headline, after: K.head});

export const RSC2_SEGMENTS: Segment[] = [
	{src: [0, 9.2], scene: Hook}, //   hook card: headline, then the head line
	{src: [9.2, 25.0], scene: G1}, //   small things, expand, rest, a bit more
	{src: [25.0, 39.1], scene: G2}, //  why start small: the dial settles
	{src: [39.1, 58.42], scene: G3}, // the wall goes up brick by brick, to the end
];
export const rsc2Frames = (fps: number) => editFrames(RSC2_SEGMENTS, fps);
export const RecoveryStoriesCommonV2: React.FC = () => <SegmentedEdit src={SRC} segments={RSC2_SEGMENTS} />;

export const composition = {id: 'RecoveryStoriesCommonV2', component: RecoveryStoriesCommonV2, frames: rsc2Frames};
