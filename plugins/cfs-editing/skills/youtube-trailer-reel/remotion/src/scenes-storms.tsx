import React from 'react';
import {interpolateColors} from 'remotion';
import {getLength} from '@remotion/paths';
import {C, M, prog, soft} from './brand';
import {LS} from './copy-storms';
import {BrandEndCard, FullVideoCard} from './shared';
import {Arrow, Bar, Box, Dot, GraphicFrame, Grid, Kicker, Label, SplitPanel, Svg, partial, pointAt, useT} from './primitives';

// "Build a library of survived storms" short. Cue times are seconds in public/storms/source.mp4 (Whisper word timings).
// Same pacing rules as Thought Train: v4 M timings, one move at a time, text never leaves mid-scene, no holds.

type SceneProps = {from: number; to: number};
const SRC = 'storms/source.mp4';
const glow = (color: string, px = 12) => ({filter: `drop-shadow(0 0 ${px}px ${color})`});

// ---------- G1: books fill the shelf while the fear bar shrinks away ----------

const BOOKS = [
	{x: 170, w: 78, h: 250},
	{x: 262, w: 70, h: 300},
	{x: 346, w: 84, h: 230},
	{x: 444, w: 74, h: 320},
	{x: 532, w: 80, h: 270},
	{x: 626, w: 72, h: 305},
	{x: 712, w: 86, h: 240},
	{x: 812, w: 76, h: 290},
];
const SHELF_Y = 1180;

const Book: React.FC<{t: number; at: number; x: number; w: number; h: number; blue: number}> = ({t, at, x, w, h, blue}) => {
	const p = prog(t, at - M.lead, M.pop + 0.2, soft);
	if (p <= 0) return null;
	const hh = h * p;
	const col = interpolateColors(blue, [0, 1], [C.lightGray, C.blue]);
	return (
		<g opacity={Math.min(1, p * 1.5)}>
			<rect x={x} y={SHELF_Y - hh} width={w} height={hh} rx={6} fill={C.boxFill} stroke={col} strokeWidth={4} />
			{hh > 60 ? (
				<line x1={x + 14} x2={x + w - 14} y1={SHELF_Y - hh + 34} y2={SHELF_Y - hh + 34} stroke={col} strokeWidth={3} opacity={0.6} />
			) : null}
		</g>
	);
};

export const G1Library: React.FC<SceneProps> = ({from, to}) => {
	const t = useT(from);
	const c = LS.g1;
	const fearIn = prog(t, 5.2 - M.lead, M.fade);
	const fearShrink = prog(t, 10.6, 3.0, soft);
	const blue = prog(t, 10.4, M.dim);
	return (
		<GraphicFrame from={from} to={to} heading={c.heading}>
			<Svg>
				{fearIn > 0 ? (
					<rect
						x={120}
						y={590}
						width={840 * (1 - 0.86 * fearShrink)} // shrinks to a small remnant, never zero (FTC, Oct 20)
						height={64}
						rx={8}
						fill={C.gray}
						opacity={fearIn * (0.85 - 0.5 * fearShrink)}
					/>
				) : null}
				<Arrow t={t} at={4.95} d={`M 110 ${SHELF_Y} L 970 ${SHELF_Y}`} color={C.lightGray} width={6} head={0} />
				{BOOKS.map((b, i) => (
					<Book key={i} t={t} at={6.0 + i * 0.6} x={b.x} w={b.w} h={b.h} blue={blue} />
				))}
			</Svg>
			<Label t={t} at={5.3} x={120} y={548} align="left" color={C.gray} size={26}>
				{c.fearLabel}
			</Label>
			<Label t={t} at={8.6} x={540} y={1232} size={30}>
				{c.shelfLabel}
			</Label>
			<Label t={t} at={12.6} x={540} y={622} size={32} color={C.blue}>
				{c.fearEnd}
			</Label>
			<Kicker t={t} at={10.6} text={c.kicker} />
		</GraphicFrame>
	);
};

// ---------- S1: split screen, a staircase of bars, stronger after every storm ----------

const STAIRS = [
	{x: 270, h: 120, at: 16.5},
	{x: 450, h: 200, at: 17.3},
	{x: 630, h: 280, at: 18.0},
	{x: 810, h: 360, at: 18.7},
];

export const S1Stronger: React.FC<SceneProps> = ({from, to}) => {
	const t = useT(from);
	const c = LS.s1;
	return (
		<SplitPanel from={from} to={to} heading={c.heading} src={SRC}>
			<Svg height={960}>
				<Arrow t={t} at={14.6} d="M 150 590 L 930 590" color={C.dim} width={3} head={0} />
				{STAIRS.map((s, i) => (
					<Bar
						key={i}
						t={t}
						at={s.at}
						x={s.x}
						baseY={590}
						w={130}
						h={s.h}
						dur={2.0}
						color={interpolateColors(i / 3, [0, 1], [C.lightGray, C.blue])}
					/>
				))}
			</Svg>
			<Label t={t} at={17.0} x={540} y={636} size={28} color={C.lightGray}>
				{c.barsLabel}
			</Label>
			<Label t={t} at={18.9} x={810} y={190} size={30} color={C.blue}>
				{c.topLabel}
			</Label>
		</SplitPanel>
	);
};

// ---------- G2: a flare-up brings discomfort, with very little fear ----------

export const G2FlareUp: React.FC<SceneProps> = ({from, to}) => {
	const t = useT(from);
	const c = LS.g2;
	return (
		<GraphicFrame from={from} to={to} heading={c.heading}>
			<Svg>
				<Grid t={t} at={20.6} x1={120} x2={960} ys={[1130, 1020, 910, 800]} />
				<Arrow t={t} at={21.0} d="M 120 1240 L 960 1240" color={C.dim} width={3} head={0} />
				<Bar t={t} at={23.2} x={330} baseY={1240} w={280} h={360} />
				<Bar t={t} at={24.6} x={750} baseY={1240} w={280} h={70} dur={2.0} color={C.blue} />
			</Svg>
			<Box t={t} at={21.6} cx={540} cy={560} w={520} h={110} size={36} label={c.box} />
			<Label t={t} at={23.3} x={330} y={1286} size={30}>
				{c.barA}
			</Label>
			<Label t={t} at={24.8} x={750} y={1286} size={30} color={C.blue}>
				{c.barB}
			</Label>
			<Label t={t} at={25.3} x={750} y={1124} size={32} color={C.blue}>
				{c.barBValue}
			</Label>
			<Kicker t={t} at={25.8} text={c.kicker} />
		</GraphicFrame>
	);
};

// ---------- S2: split screen, adjustment periods ----------

export const S2Adjust: React.FC<SceneProps> = ({from, to}) => {
	const t = useT(from);
	const c = LS.s2;
	return (
		<SplitPanel from={from} to={to} heading={c.heading} src={SRC}>
			<Box t={t} at={29.6} cx={540} cy={360} w={780} h={150} size={46} label={c.mainBox} color={C.blue} tint />
			<Label t={t} at={30.4} x={540} y={500} size={28} color={C.lightGray}>
				{c.subLabel}
			</Label>
		</SplitPanel>
	);
};

// ---------- G3: progress that dips, then springs higher, up to the next level ----------

const CLIMB = [
	'M 140 1000',
	'L 290 1000',
	'C 320 1000, 330 1056, 352 1056',
	'C 380 1056, 392 880, 430 880',
	'L 580 880',
	'C 610 880, 620 936, 642 936',
	'C 670 936, 682 720, 720 720',
	'L 930 720',
].join(' ');
const CLIMB_LEN = getLength(CLIMB);

export const G3Climb: React.FC<SceneProps> = ({from, to}) => {
	const t = useT(from);
	const c = LS.g3;
	const draw = prog(t, 31.9, 4.5, soft);
	const pd = partial(CLIMB, draw);
	const tip = pointAt(CLIMB, CLIMB_LEN * draw);
	return (
		<GraphicFrame from={from} to={to} heading={c.heading}>
			<Svg>
				<Grid t={t} at={31.8} x1={120} x2={960} ys={[1060, 940, 820, 700]} />
				{draw > 0 ? (
					<path
						d={CLIMB}
						fill="none"
						stroke={C.blue}
						strokeWidth={7}
						strokeLinecap="round"
						strokeLinejoin="round"
						strokeDasharray={pd.strokeDasharray}
						strokeDashoffset={pd.strokeDashoffset}
						style={glow(`${C.blue}99`, 10)}
					/>
				) : null}
				{draw > 0 && draw < 1 ? <circle cx={tip.x} cy={tip.y} r={9} fill={C.white} style={glow(C.blueLight)} /> : null}
				<Dot t={t} at={36.6} x={930} y={720} r={16} color={C.blue} glow />
			</Svg>
			<Label t={t} at={33.3} x={352} y={1104} size={26} color={C.lightGray}>
				{c.dipLabel}
			</Label>
			<Label t={t} at={34.6} x={452} y={960} align="left" size={26} color={C.blue}>
				{c.jumpLabel}
			</Label>
			<Label t={t} at={37.0} x={944} y={662} align="right" size={32} color={C.blue}>
				{c.topLabel}
			</Label>
			<Kicker t={t} at={34.4} y={1180} text={c.kicker} />
			<Label t={t} at={36.0} x={540} y={1286} size={28} weight={700}>
				{c.cardLabel}
			</Label>
			<FullVideoCard t={t} at={36.1} src="storms/full-video-thumb.png" />
		</GraphicFrame>
	);
};

// ---------- End card ----------

export const StormsEndCard: React.FC<SceneProps> = (p) => <BrandEndCard {...p} copy={LS.end} />;

