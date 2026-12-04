import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C, FONT, M, prog, soft} from '../brand';
import {Segment, SegmentedEdit, editFrames} from '../Edit';
import {useT} from '../primitives';
import {BrandEndCard, FullVideoCard} from '../shared';
import {Caption, KitFrame, focus, hookScene} from '../kit';
import {BITS2 as K} from './bits-and-pieces-v2.copy';

// v2 of "Life comes back in bits and pieces" (youtube.com/shorts/_FWEEu5Jtgc). Same source as src/shorts/bits.tsx
// (public/bits/source.mp4, 53.5s). Cue times are seconds in the source, from copy/bits-whisper.json.
// Source map (v1): stock clips 20.85-25.86 and 29.24-31.49; promo overlay from 45.4; black end card from 48.42.
// Burned-in captions sit at y ~1000-1250; the "IT GOES, BOOM, AHA, I'M RECOVERED" captions (~11-14) stay covered
// (v1 hid them with a split). Burned-in crest at top centre: no longer redrawn over the graphics (Reels safe zone, Oct 25).
// v2 (Miguel, Oct 25): three long graphics instead of eight scenes, each building one step at a time.
// Opening (Miguel, Oct 25: no boxy titles, no blur): the kit's hook card. Headline over his clip framed to source rows 90-1005,
// between the crest (rows 35-70) and the burned-in title (box from row 1027) and the 3.9 s caption (box from 1077), checked every frame from 0 to 4.65 s.

type P = {from: number; to: number};
const SRC = 'bits/source.mp4';
const TRACK = '#2A3038';
const MUTED = '#5A6270';
const blueGlow = (a = 0.55, px = 28) => `0 0 ${px}px rgba(0,162,254,${a})`;
const enter = (t: number, from: number) => prog(t, from, 1.2);

// ---------- frame: KitFrame (the source's crest is no longer redrawn, Reels safe zone) ----------
// `overlay` sits outside KitFrame's slow push-in, so the full-video card stays at y 1158-1459 (the push would carry it to 1476).
const Frame: React.FC<{from: number; to: number; lead: string; accent: string; overlay?: React.ReactNode; children: React.ReactNode}> = ({children, overlay, ...p}) => (
	<AbsoluteFill>
		<KitFrame {...p}>{children}</KitFrame>
		{overlay}
	</AbsoluteFill>
);

// A line of text that sits blurred until its word, comes into focus, and quiets once the next one lands.
const FocusText: React.FC<{
	t: number;
	at: number;
	nextAt?: number;
	left: number;
	top: number;
	width: number;
	align?: 'left' | 'center' | 'right';
	size?: number;
	color?: string;
	glow?: boolean;
	children: React.ReactNode;
}> = ({t, at, nextAt, left, top, width, align = 'left', size = 46, color = C.white, glow = false, children}) => {
	const f = focus(t, at, nextAt);
	return (
		<div
			style={{
				position: 'absolute',
				left,
				top,
				width,
				transform: 'translateY(-50%)',
				textAlign: align,
				fontFamily: FONT,
				fontWeight: 700,
				fontSize: size,
				lineHeight: 1.15,
				textWrap: 'balance',
				color: color === C.white && f.past > 0.5 ? C.lightGray : color,
				textShadow: glow ? blueGlow(0.5 * f.on, 22) : 'none',
				opacity: f.opacity,
				filter: `blur(${f.blur}px)`,
			}}
		>
			{children}
		</div>
	);
};

// ---------- G1: a row of puzzle-piece slots runs to a flag; the pieces drop in the whole way through ----------
const PIECE = {x0: 150, y: 960, s: 106, n: 7};
const piecePath = (x: number, y: number, s: number) => {
	const r = 0.16 * s;
	return [
		`M ${x} ${y}`,
		`L ${x + s} ${y}`,
		`L ${x + s} ${y + s / 2 - r}`,
		`A ${r} ${r} 0 1 1 ${x + s} ${y + s / 2 + r}`, // knob out to the right
		`L ${x + s} ${y + s}`,
		`L ${x} ${y + s}`,
		`L ${x} ${y + s / 2 + r}`,
		`A ${r} ${r} 0 1 0 ${x} ${y + s / 2 - r}`, // socket on the left
		'Z',
	].join(' ');
};
const FLAG_X = 948;
const G1: React.FC<P> = ({from, to}) => {
	const t = useT(from);
	const c = K.g1;
	const base = enter(t, from);
	const line = prog(t, 4.16 - M.lead, M.arrow, soft); // "the life you're waiting for"
	const flag = focus(t, 7.4); // "the last day of recovery"
	const marks = focus(t, 9.72); // "it's not like you magically cross this finish line": the milestones along the way light instead
	const trackY = PIECE.y + PIECE.s + 22;
	const wave = Math.sin((t - from) * 1.4) * 5;
	return (
		<Frame from={from} to={to} lead={c.lead} accent={c.accent}>
			<AbsoluteFill style={{opacity: base}}>
				<svg width={1080} height={1920} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
					{/* the track the pieces sit on */}
					<line x1={130} x2={FLAG_X} y1={PIECE.y + PIECE.s + 22} y2={PIECE.y + PIECE.s + 22} stroke={TRACK} strokeWidth={5} strokeLinecap="round" />
					<line x1={130} x2={130 + (FLAG_X - 130) * line} y1={PIECE.y + PIECE.s + 22} y2={PIECE.y + PIECE.s + 22} stroke={C.lightGray} strokeWidth={5} strokeLinecap="round" opacity={line > 0 ? 1 : 0} />
					<circle cx={130} cy={PIECE.y + PIECE.s + 22} r={12} fill={C.white} opacity={line > 0 ? 1 : 0.4} />
					{/* empty slots, faint from the start */}
					{Array.from({length: PIECE.n}, (_, i) => (
						<path key={`s${i}`} d={piecePath(PIECE.x0 + i * PIECE.s, PIECE.y, PIECE.s)} fill="none" stroke={TRACK} strokeWidth={3} strokeDasharray="9 9" />
					))}
					{/* milestones along the way */}
					{Array.from({length: PIECE.n - 1}, (_, i) => {
						const x = PIECE.x0 + (i + 1) * PIECE.s;
						return (
							<path
								key={`m${i}`}
								d={`M ${x} ${trackY - 13} L ${x + 13} ${trackY} L ${x} ${trackY + 13} L ${x - 13} ${trackY} Z`}
								fill={marks.on > 0.05 ? C.blue : MUTED}
								opacity={marks.opacity}
								style={{filter: `blur(${marks.blur * 0.5}px)${marks.on > 0.05 ? ` drop-shadow(0 0 ${8 * marks.on}px ${C.blue})` : ''}`}}
							/>
						);
					})}
					{/* the flag at the far end */}
					<g opacity={flag.opacity} style={{filter: `blur(${flag.blur}px)`}}>
						<line x1={FLAG_X} x2={FLAG_X} y1={PIECE.y + PIECE.s + 22} y2={800} stroke={C.white} strokeWidth={5} strokeLinecap="round" />
						<path d={`M ${FLAG_X} 802 L ${FLAG_X - 92} ${828 + wave} L ${FLAG_X} 856 Z`} fill={`rgba(233,236,239,${0.25 + 0.5 * flag.on})`} stroke={C.white} strokeWidth={3} strokeLinejoin="round" />
					</g>
					{/* "it comes back in bits and pieces the whole way through" */}
					{Array.from({length: PIECE.n}, (_, i) => {
						const at = 15.9 + i * 0.42;
						const p = prog(t, at - M.lead, 1.6, soft);
						if (p <= 0) return null;
						const fresh = 1 - prog(t, at + 1.0, 2.4);
						return (
							<path
								key={i}
								d={piecePath(PIECE.x0 + i * PIECE.s, PIECE.y - (1 - p) * 70, PIECE.s)}
								fill={`rgba(0,162,254,${0.25 + 0.45 * fresh})`}
								stroke={C.blue}
								strokeWidth={4}
								strokeLinejoin="round"
								opacity={p}
								style={{filter: `drop-shadow(0 0 ${6 + 10 * fresh}px ${C.blue})`}}
							/>
						);
					})}
				</svg>
				<FocusText t={t} at={7.4} left={560} top={748} width={400} align="right">
					{c.flag}
				</FocusText>
				<FocusText t={t} at={9.72} left={90} top={1160} width={900} align="center" color={C.lightGray}>
					{c.marks}
				</FocusText>
				<FocusText t={t} at={16.58} left={90} top={1250} width={900} align="center" color={C.blue} glow>
					{c.pieces}
				</FocusText>
				<Caption t={t} at={18.54} text={c.caption} y={1330} /> {/* "the whole way through" */}
			</AbsoluteFill>
		</Frame>
	);
};

// ---------- G2: a sprout grows out of the ground one leaf at a time (life coming back) ----------
const STEM = {x: 520, ground: 1240};
const stemX = (y: number) => STEM.x + 16 * Math.sin((STEM.ground - y) / 95);
const LEAVES = [
	{at: 23.76, y: 1070, side: -1}, // "able to take a shower"
	{at: 26.06, y: 895, side: 1}, //  "when they shower"
	{at: 30.28, y: 720, side: -1}, // "walk outside"
];
const leafPath = (x: number, y: number, side: number) => {
	const tx = x + side * 170;
	const ty = y - 54;
	return `M ${x} ${y} Q ${x + side * 70} ${y - 78} ${tx} ${ty} Q ${x + side * 92} ${y + 14} ${x} ${y} Z`;
};
const G2: React.FC<P> = ({from, to}) => {
	const t = useT(from);
	const c = K.g2;
	const base = enter(t, from);
	const seed = focus(t, 21.54); // "completely bedridden"
	const h = 170 * prog(t, 21.9, 1.5, soft) + 175 * prog(t, 24.2, 1.4, soft) + 175 * prog(t, 28.3, 1.5, soft) + 80 * prog(t, 31.0, 1.6, soft);
	const stem = (top: number) => {
		const pts: string[] = [];
		for (let y = STEM.ground; y >= top; y -= 6) pts.push(`${pts.length ? 'L' : 'M'} ${stemX(y).toFixed(1)} ${y}`);
		return pts.join(' ');
	};
	const budY = STEM.ground - 600;
	const bud = prog(t, 32.4 - M.lead, M.pop, soft);
	return (
		<Frame from={from} to={to} lead={c.lead} accent={c.accent}>
			<AbsoluteFill style={{opacity: base}}>
				<svg width={1080} height={1920} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
					{/* faint preview of the whole plant */}
					<path d={stem(budY)} fill="none" stroke={TRACK} strokeWidth={4} strokeDasharray="8 10" />
					{LEAVES.map((l, i) => (
						<path key={`g${i}`} d={leafPath(stemX(l.y), l.y, l.side)} fill="none" stroke={TRACK} strokeWidth={3} strokeDasharray="8 10" />
					))}
					{/* ground and seed */}
					<line x1={STEM.x - 230} x2={STEM.x + 230} y1={STEM.ground} y2={STEM.ground} stroke={MUTED} strokeWidth={5} strokeLinecap="round" />
					<ellipse cx={STEM.x} cy={STEM.ground} rx={14 + 6 * seed.on} ry={9 + 4 * seed.on} fill={seed.on > 0.05 ? C.blue : MUTED} opacity={seed.opacity} style={{filter: `blur(${seed.blur * 0.5}px)`}} />
					{h > 2 ? <path d={stem(STEM.ground - h)} fill="none" stroke={C.blue} strokeWidth={7} strokeLinecap="round" style={{filter: `drop-shadow(0 0 10px ${C.blue})`}} /> : null}
					{LEAVES.map((l, i) => {
						const p = prog(t, l.at - M.lead, 1.8, soft);
						if (p <= 0) return null;
						const x = stemX(l.y);
						return (
							<path
								key={i}
								d={leafPath(x, l.y, l.side)}
								fill="rgba(0,162,254,0.35)"
								stroke={C.blue}
								strokeWidth={4}
								strokeLinejoin="round"
								transform={`translate(${x} ${l.y}) scale(${p}) translate(${-x} ${-l.y})`}
								style={{filter: `drop-shadow(0 0 ${10 * p}px ${C.blue})`}}
							/>
						);
					})}
					{bud > 0 ? (
						<g transform={`translate(${stemX(budY)} ${budY}) scale(${bud})`}>
							{[0, 1, 2, 3, 4].map((k) => (
								<ellipse key={k} cx={0} cy={-22} rx={13} ry={24} fill="rgba(4,190,250,0.55)" stroke={C.blueLight} strokeWidth={2} transform={`rotate(${k * 72})`} />
							))}
							<circle r={12} fill={C.white} style={{filter: `drop-shadow(0 0 12px ${C.blueLight})`}} />
						</g>
					) : null}
				</svg>
				<FocusText t={t} at={21.54} left={90} top={1300} width={900} align="center" color={C.lightGray}>
					{c.base}
				</FocusText>
				<FocusText t={t} at={23.76} nextAt={26.06} left={60} top={1010} width={270} align="right">
					{c.leaf1}
				</FocusText>
				<FocusText t={t} at={26.06} nextAt={30.28} left={720} top={835} width={240}>
					{c.leaf2}
				</FocusText>
				<FocusText t={t} at={30.28} left={60} top={660} width={270} align="right" color={C.blue} glow>
					{c.leaf3}
				</FocusText>
				<Caption t={t} at={27.62} text={c.caption} y={1390} /> {/* "that's life coming back" */}
			</AbsoluteFill>
		</Frame>
	);
};

// ---------- G3: the firsts across one day: the sun rises (calm morning), crosses (errand) and sets into the evening ----------
// Reels safe zone (Oct 25): the sky sits 160 px higher (horizon y 1060 to 900) so the label and full-video card fit below it.
const SKY = {cx: 540, cy: 900, r: 390};
const skyPt = (deg: number) => ({x: SKY.cx + SKY.r * Math.cos((deg * Math.PI) / 180), y: SKY.cy + SKY.r * Math.sin((deg * Math.PI) / 180)});
const STOPS = [
	{at: 38.26, deg: -158}, // "the first calm morning"
	{at: 42.58, deg: -90}, //  "the first errand without fear"
	{at: 45.8, deg: -22}, //   "the first evening where you forgot"
];
const arcPath = (d0: number, d1: number) => {
	const a = skyPt(d0);
	const b = skyPt(d1);
	return `M ${a.x} ${a.y} A ${SKY.r} ${SKY.r} 0 0 1 ${b.x} ${b.y}`;
};
const Sun: React.FC<{x: number; y: number; o: number}> = ({x, y, o}) => (
	<g opacity={o} style={{filter: `drop-shadow(0 0 14px ${C.blueLight})`}}>
		{Array.from({length: 8}, (_, k) => {
			const a = (k * Math.PI) / 4;
			return <line key={k} x1={x + 40 * Math.cos(a)} y1={y + 40 * Math.sin(a)} x2={x + 56 * Math.cos(a)} y2={y + 56 * Math.sin(a)} stroke={C.blueLight} strokeWidth={5} strokeLinecap="round" />;
		})}
		<circle cx={x} cy={y} r={30} fill={C.blueLight} />
	</g>
);
const Moon: React.FC<{x: number; y: number; o: number}> = ({x, y, o}) => (
	<g opacity={o} style={{filter: `drop-shadow(0 0 14px ${C.blueLight})`}}>
		<defs>
			<mask id="bits2-moon" maskUnits="userSpaceOnUse" x={x - 60} y={y - 60} width={120} height={120}>
				<rect x={x - 60} y={y - 60} width={120} height={120} fill="black" />
				<circle cx={x} cy={y} r={34} fill="white" />
				<circle cx={x + 18} cy={y - 10} r={30} fill="black" />
			</mask>
		</defs>
		<rect x={x - 40} y={y - 40} width={80} height={80} fill={C.lightGray} mask="url(#bits2-moon)" />
	</g>
);
const G3: React.FC<P> = ({from, to}) => {
	const t = useT(from);
	const c = K.g3;
	const base = enter(t, from);
	// the sun rises to the first stop, then travels on to the next as each first is said
	const deg = -180 + 22 * prog(t, 37.0, 1.8, soft) + 68 * prog(t, 40.6, 2.2, soft) + 68 * prog(t, 43.8, 2.2, soft);
	const sun = skyPt(deg);
	const rise = prog(t, 37.0, 1.4, soft);
	const night = prog(t, 45.4 - M.lead, M.fade, soft);
	return (
		<Frame
			from={from}
			to={to}
			lead={c.lead}
			accent={c.accent}
			overlay={
				<>
					{/* Reels safe zone (Oct 25): the label sits just above the card at y 1158 */}
					<Caption t={t} at={45.5} text={c.cardLabel} y={1096} size={34} color={C.white} />
					<FullVideoCard t={t} at={45.6} src="bits/full-video-thumb.png" y={1158} w={560} />
				</>
			}
		>
			<AbsoluteFill style={{opacity: base}}>
				<svg width={1080} height={1920} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
					<path d={arcPath(-180, 0)} fill="none" stroke={TRACK} strokeWidth={4} strokeDasharray="10 12" />
					{deg > -179.5 ? <path d={arcPath(-180, deg)} fill="none" stroke={C.blue} strokeWidth={5} strokeLinecap="round" style={{filter: `drop-shadow(0 0 8px ${C.blue})`}} /> : null}
					<line x1={100} x2={980} y1={SKY.cy} y2={SKY.cy} stroke={MUTED} strokeWidth={5} strokeLinecap="round" />
					{STOPS.map((s, i) => {
						const f = focus(t, s.at);
						const q = skyPt(s.deg);
						return (
							<g key={i}>
								{f.on > 0 ? <circle cx={q.x} cy={q.y} r={30 + 10 * f.on} fill="none" stroke={C.blue} strokeWidth={3} opacity={0.4 * f.on} /> : null}
								<circle cx={q.x} cy={q.y} r={16} fill={C.bg} stroke={f.on > 0.05 ? C.blue : MUTED} strokeWidth={4} />
								<circle cx={q.x} cy={q.y} r={10 * f.on} fill={C.blue} />
							</g>
						);
					})}
					<Sun x={sun.x} y={sun.y} o={rise * (1 - night)} />
					<Moon x={sun.x} y={sun.y} o={night} />
				</svg>
				{/* the firsts follow the sky: morning and evening under the horizon, the errand inside the arc under its noon stop */}
				<FocusText t={t} at={38.26} left={96} top={990} width={420}>
					{c.item1}
				</FocusText>
				<FocusText t={t} at={42.58} left={190} top={670} width={700} align="center">
					{c.item2}
				</FocusText>
				<FocusText t={t} at={45.8} left={560} top={990} width={400} align="right">
					{c.item3}
				</FocusText>
			</AbsoluteFill>
		</Frame>
	);
};

const END: React.FC<P> = (p) => <BrandEndCard {...p} copy={K.end} />;

export const BITS2_SEGMENTS: Segment[] = [
	{src: [0, 3.85], scene: hookScene({src: SRC, rows: [90, 1005], ...K.headline})}, // hook card: headline over his clip (rows 90-1005)
	{src: [3.85, 20.0], scene: G1}, //    the slots run to the flag; the pieces drop in the whole way through (covers the "boom, aha" captions)
	{src: [20.0, 34.4], scene: G2}, //    a sprout from bedridden, one leaf at a time (covers stock 20.85-25.86 and 29.24-31.49)
	{src: [34.4, 48.42], scene: G3}, //   the firsts across one day + full-video card (covers the promo overlay)
	{src: [48.42, 53.5], scene: END}, //  branded end card
];
export const bits2Frames = (fps: number) => editFrames(BITS2_SEGMENTS, fps);
export const BitsAndPiecesV2: React.FC = () => <SegmentedEdit src={SRC} segments={BITS2_SEGMENTS} />;

export const composition = {id: 'BitsAndPiecesV2', component: BitsAndPiecesV2, frames: bits2Frames};
