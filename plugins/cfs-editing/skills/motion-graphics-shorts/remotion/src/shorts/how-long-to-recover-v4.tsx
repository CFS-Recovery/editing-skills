import React from 'react';
import {AbsoluteFill, interpolate, OffthreadVideo, staticFile} from 'remotion';
import {getLength, getPointAtLength, evolvePath} from '@remotion/paths';
import {C, FONT, M, prog, soft} from '../brand';
import {Segment, SegmentedEdit, editFrames} from '../Edit';
import {useT} from '../primitives';
import {FogLines, HOOK_TEXT_S, MixedHeading, focus} from '../kit';
import {RED, redGlow} from '../ads/adkit';
import {HLTR2 as K} from './how-long-to-recover-v2.copy';
import {HLTR4_PHRASES} from './how-long-to-recover-v4.captions';

// v4 of "How long does it take to recover" (youtube.com/shorts/ChMu0W7fG5M). Built on v3 (full-screen opening, Dec 3).
// Miguel, Dec 3: "for anything negative, show the bubbles as red when i list off things. show more of my face throughout
// it and show captions the entire time somewhere consistent on the screen but make sure it doesn't cover any graphics or
// details of my face."
// - Face all the way through: one continuous shot of him (never frozen, never cut). The opening is v3's full frame. At
//   3.65 s the picture eases up into a top panel (source rows 150 to 1000, native size, chin always in) and the graphic
//   panel rises under it. From there his face stays on screen to the end; only the graphics below change.
// - Captions: his spoken words as calm phrases (.claude/rules/captions.md; trailer-kit CaptionTrack's look and timing:
//   50 px off-white, thin dark outline, held through pauses under 1 s, soft fade only around longer ones). From 3.65 s
//   they hang in one band just under his chin, between his face and the graphics, so they never cover either. The
//   opening is the one exception: his face fills the screen, so for those 3.65 s they sit under the headline.
// - Red for the negatives he lists: "How sick you are", "Your triggers", "A symptom", "Negative thoughts", "Doubts and
//   worries" (adkit RED, the brand's thumbnail red, as in the Oct 30 ads). Blue stays for what to do: Focus, Be
//   indifferent, Indifferent to them. Neutral items stay grey.
// - Cut from v2 because the captions now say them: "The biggest one, I think", "How often do you do it?", "Each time
//   doubt creeps in, swat it away", "One principle I teach". Every other label is Kennedy's v2 copy, unchanged.
// Source map: 57.54 s, studio talking head, zoom cuts at 10.30, 15.85, 34.66, 42.29. Hair top at rows ~150-180, chin at
// rows ~840 (wide) to ~990 (close). Burned-in title (0-1.2 s) and captions sit at rows ~1020 and below the whole way,
// so nothing below row 1000 is ever shown: the graphic panel's top edge rides on row 1000 during the move.

type Tone = 'neg' | 'pos' | 'neutral';
const SRC = 'how-long-to-recover/source.mp4';
const END = 57.54;
const BACKDROP = 'rgb(42,25,10)'; // his studio backdrop at the source's top edge
const GREY = '#5A6270';
const TRACK = '#2A3038';
const GRID_LINE = 'rgba(233,236,239,0.05)';
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const blueGlow = (a = 0.55, px = 26) => `0 0 ${px}px rgba(0,162,254,${a})`;

// ---------- framing ----------
const H_S = 1.5; // opening scale (v3 used 1.68; 1.5 leaves room for a two-line caption above his hair)
const H_DROP = 1920 - 995 * H_S; // 427: the picture's top edge in the opening; backdrop colour fills above it
const EYE_ROW = 560;
const H_EYE_Y = H_DROP + EYE_ROW * H_S; // the slow push-in is anchored on his eyes
const PUSH = 0.04;
const T_SPLIT = 3.65; // the headline has faded by here
const MOVE = 1.0; // seconds the picture takes to settle into the top panel
const ROW0 = 150; // first source row in the top panel (panel edge at screen y 850)
const ROWCUT = 1000; // last source row ever shown
const CAP_HOOK_TOP = 462; // caption top in the opening: under the headline (230-440), two lines end by 587, his hair from ~655
const CAP_GAP = 20; // caption top below the panel edge (screen 870 once settled); two lines end by 995

const geom = (t: number) => {
	const sh = H_S * (1 + PUSH * Math.min(t / T_SPLIT, 1));
	const th = H_EYE_Y - EYE_ROW * sh;
	const k = prog(t, T_SPLIT, MOVE, soft);
	const S = sh + (1 - sh) * k;
	const top = th + (-ROW0 - th) * k;
	return {S, top, panelTop: Math.min(1920, top + ROWCUT * S)};
};

// ---------- pieces ----------
const PanelBackdrop: React.FC<{t: number}> = ({t}) => {
	const gx = interpolate(t, [T_SPLIT, END], [38, 62], clamp);
	return (
		<AbsoluteFill style={{background: C.bg}}>
			<AbsoluteFill
				style={{
					backgroundImage: `linear-gradient(${GRID_LINE} 1px, transparent 1px), linear-gradient(90deg, ${GRID_LINE} 1px, transparent 1px)`,
					backgroundSize: '72px 72px',
					backgroundPosition: '36px 36px',
					WebkitMaskImage: 'radial-gradient(ellipse 85% 70% at 50% 45%, black 35%, transparent 100%)',
					maskImage: 'radial-gradient(ellipse 85% 70% at 50% 45%, black 35%, transparent 100%)',
				}}
			/>
			<AbsoluteFill style={{background: `radial-gradient(circle at ${gx}% 45%, rgba(0,162,254,0.10) 0%, rgba(0,162,254,0) 45%)`}} />
		</AbsoluteFill>
	);
};

const toneStyle = (tone: Tone, on: number) => {
	const lit = on > 0.05;
	if (tone === 'neg')
		return {border: lit ? RED : GREY, fill: `rgba(226,13,13,${0.16 * on})`, glow: lit ? redGlow(0.45 * on, 22) : 'none'};
	if (tone === 'pos')
		return {border: lit ? C.blue : GREY, fill: `rgba(0,162,254,${0.16 * on})`, glow: lit ? blueGlow(0.45 * on, 24) : 'none'};
	return {border: lit ? C.lightGray : GREY, fill: 'rgba(0,0,0,0)', glow: 'none'};
};

// A bubble: waits blurred, comes into focus on its word, then stays. Red for a negative, blue for what to do.
const Pill: React.FC<{t: number; at: number; next?: number; x: number; y: number; text: string; tone: Tone; size?: number; w?: number; rot?: number}> = ({
	t,
	at,
	next,
	x,
	y,
	text,
	tone,
	size = 32,
	w,
	rot = 0,
}) => {
	const f = focus(t, at, next);
	const s = toneStyle(tone, f.on);
	return (
		<div
			style={{
				position: 'absolute',
				left: x,
				top: y,
				width: w,
				transform: `translate(-50%, -50%) rotate(${rot}deg)`,
				boxSizing: 'border-box',
				whiteSpace: 'nowrap',
				textAlign: 'center',
				padding: '15px 28px',
				borderRadius: 40,
				border: `3px solid ${s.border}`,
				background: `linear-gradient(${s.fill}, ${s.fill}), #12161C`,
				boxShadow: s.glow,
				fontFamily: FONT,
				fontWeight: 700,
				fontSize: size,
				color: C.white,
				opacity: f.opacity,
				filter: `blur(${f.blur}px)`,
			}}
		>
			{text}
		</div>
	);
};

const Line: React.FC<{t: number; at: number; text: string; y: number; size?: number; color?: string}> = ({t, at, text, y, size = 36, color = C.white}) => {
	const f = focus(t, at);
	return (
		<div
			style={{
				position: 'absolute',
				left: 60,
				right: 60,
				top: y,
				transform: 'translateY(-50%)',
				textAlign: 'center',
				fontFamily: FONT,
				fontWeight: 700,
				fontSize: size,
				color,
				textShadow: color === C.blue ? blueGlow(0.4, 20) : 'none',
				opacity: f.opacity,
				filter: `blur(${f.blur}px)`,
			}}
		>
			{text}
		</div>
	);
};

// Panel scenes draw in panel coordinates: y 0 is the panel's top edge (screen y 850 once settled), safe to y 620.
type S = React.FC<{t: number}>;
const HEAD_Y = 165; // under the caption band (two lines end at screen 995), so the two never read as one block

// ---------- G1: a few factors (two of them negatives, in red); a lens settles on focus ----------
const LENS = {cx: 540, cy: 482, r: 52, at: 14.1};
const G1: S = ({t}) => {
	const c = K.g1;
	const items: {at: number; x: number; y: number; text: string; tone: Tone}[] = [
		{at: 4.6, x: 295, y: 285, text: c.f1, tone: 'neutral'}, // "how long have you been sick for"
		{at: 6.0, x: 760, y: 285, text: c.f2, tone: 'neg'}, // "how severe are you"
		{at: 8.6, x: 295, y: 370, text: c.f3, tone: 'neutral'}, // "how did you get sick"
		{at: 9.8, x: 760, y: 370, text: c.f4, tone: 'neg'}, // "what are your triggers"
	];
	const settle = prog(t, LENS.at - M.lead, 3.0, soft); // tightens and sharpens by "how much focus" (16.5)
	const r = LENS.r + 16 * (1 - settle);
	const fl = focus(t, LENS.at);
	return (
		<>
			<MixedHeading t={t} at={T_SPLIT + 0.05} lead={c.lead} accent={c.accent} y={HEAD_Y} size={46} />
			{items.map((it, i) => (
				<Pill key={i} t={t} at={it.at} next={items[i + 1]?.at ?? LENS.at} x={it.x} y={it.y} text={it.text} tone={it.tone} w={430} size={33} />
			))}
			<svg width={1080} height={1050} style={{position: 'absolute', inset: 0, overflow: 'visible', opacity: prog(t, T_SPLIT, 1.2)}}>
				<circle cx={LENS.cx} cy={LENS.cy} r={r} fill={`rgba(0,162,254,${0.04 + 0.12 * settle})`} />
				<circle
					cx={LENS.cx}
					cy={LENS.cy}
					r={r}
					fill="none"
					stroke={settle > 0.05 ? C.blue : GREY}
					strokeWidth={5}
					opacity={0.3 + 0.7 * settle}
					style={{filter: `blur(${(1 - settle) * 6}px)${settle > 0.3 ? ` drop-shadow(0 0 ${14 * settle}px ${C.blue})` : ''}`}}
				/>
				<circle cx={LENS.cx} cy={LENS.cy} r={r + 18} fill="none" stroke={C.blue} strokeWidth={2} strokeDasharray="4 12" opacity={0.5 * settle} />
			</svg>
			<div style={{position: 'absolute', left: LENS.cx - 120, width: 240, top: LENS.cy, transform: 'translateY(-50%)', textAlign: 'center', fontFamily: FONT, fontWeight: 800, fontSize: 34, color: C.white, opacity: fl.opacity, filter: `blur(${fl.blur}px)`}}>
				{c.lens}
			</div>
			<Line t={t} at={18.6} text={c.respond} y={585} /> {/* "how you respond to symptoms" */}
		</>
	);
};

// ---------- G2: a switch reroutes a thought from a symptom (red) to indifference (blue) ----------
const TRUNK = 'M 540 306 L 540 372';
const SIDE = 'M 540 372 C 540 432, 330 432, 330 487'; // the other branch: dim, dashed, never named
const REROUTE = 'M 540 372 C 540 432, 760 432, 760 500';
const RIDE = `${TRUNK} C 540 432, 760 432, 760 500`;
const RIDE_LEN = getLength(RIDE);
const ThoughtDot: React.FC<{t: number; start: number; dur: number}> = ({t, start, dur}) => {
	const p = prog(t, start, dur, soft);
	if (p <= 0) return null;
	const pt = getPointAtLength(RIDE, RIDE_LEN * p) ?? {x: 540, y: 306};
	const o = prog(t, start, 0.5) * (1 - prog(t, start + dur - 0.2, 0.8));
	return <circle cx={pt.x} cy={pt.y} r={12} fill={C.white} opacity={o} style={{filter: `drop-shadow(0 0 10px ${C.blue})`}} />;
};
const G2: S = ({t}) => {
	const c = K.g2;
	const fromAt = 26.6; // "reroute your thoughts"
	const base = prog(t, 20.45, 1.2);
	const trunk = prog(t, fromAt - M.lead, M.fade);
	const route = evolvePath(prog(t, 27.0 - M.lead, M.arrow, soft), REROUTE);
	const sw = prog(t, 26.4, 1.4, soft);
	const th = ((125 - 70 * sw) * Math.PI) / 180;
	return (
		<>
			<MixedHeading t={t} at={20.5} lead={c.lead} accent={c.accent} y={HEAD_Y} size={46} />
			<svg width={1080} height={1050} style={{position: 'absolute', inset: 0, overflow: 'visible', opacity: base}}>
				<path d={SIDE} fill="none" stroke={TRACK} strokeWidth={6} strokeDasharray="10 10" strokeLinecap="round" />
				<circle cx={330} cy={494} r={10} fill={TRACK} />
				<path d={REROUTE} fill="none" stroke={TRACK} strokeWidth={6} strokeLinecap="round" />
				<path d={TRUNK} fill="none" stroke={trunk > 0.05 ? C.blue : TRACK} strokeWidth={6} strokeLinecap="round" opacity={0.4 + 0.6 * trunk} />
				<path d={REROUTE} fill="none" stroke={C.blue} strokeWidth={6} strokeLinecap="round" strokeDasharray={route.strokeDasharray} strokeDashoffset={route.strokeDashoffset} style={{filter: `drop-shadow(0 0 8px ${C.blue})`}} />
				<circle cx={540} cy={372} r={18} fill={C.bg} stroke={trunk > 0.05 ? C.blue : GREY} strokeWidth={4} />
				<line x1={540} y1={372} x2={540 + 15 * Math.cos(th)} y2={372 + 15 * Math.sin(th)} stroke={C.white} strokeWidth={4} strokeLinecap="round" opacity={0.4 + 0.6 * trunk} />
				<ThoughtDot t={t} start={27.6} dur={2.4} />
				<ThoughtDot t={t} start={32.2} dur={2.2} /> {/* "how many times does doubt creep in ... swat it away" */}
			</svg>
			<Pill t={t} at={fromAt} x={540} y={268} text={c.from} tone="neg" size={34} />
			<Pill t={t} at={28.4} x={760} y={540} text={c.to} tone="pos" size={34} /> {/* "and be indifferent" */}
		</>
	);
};

// ---------- S1: your pace is your own; doubt is a thought ----------
const S1: S = ({t}) => {
	const c = K.s1;
	return (
		<>
			<MixedHeading t={t} at={34.65} lead={c.lead} accent={c.accent} y={HEAD_Y} size={46} />
			<AbsoluteFill style={{transform: 'scale(0.86)', transformOrigin: '540px 360px'}}>
				<FogLines t={t} from={34.6} y0={255} gap={165} lines={[{at: 35.4, text: c.line1}, {at: 38.6, text: c.line2}]} />
			</AbsoluteFill>
		</>
	);
};

// ---------- G3: negative thoughts and doubts (red) nudged aside from a calm core (blue) ----------
const CORE = {x: 540, y: 470, r: 88};
const Thought: React.FC<{t: number; at: number; x: number; y: number; rot: number; text: string}> = ({t, at, x, y, rot, text}) => {
	const push = prog(t, at - M.lead, 2.6, soft); // drifts out from the core as it sharpens: swatted aside, never gone
	const px = CORE.x + (x - CORE.x) * (0.9 + 0.1 * push);
	return <Pill t={t} at={at} x={px} y={y} text={text} tone="neg" size={33} rot={rot * push} />;
};
const G3: S = ({t}) => {
	const c = K.g3;
	const base = prog(t, 42.25, 1.2);
	const fc = focus(t, 52.4); // "being indifferent to those"
	return (
		<>
			<MixedHeading t={t} at={42.3} lead={c.lead} accent={c.accent} y={HEAD_Y} size={46} />
			<svg width={1080} height={1050} style={{position: 'absolute', inset: 0, overflow: 'visible', opacity: base}}>
				<circle cx={CORE.x} cy={CORE.y} r={CORE.r + 22} fill="none" stroke={C.blue} strokeWidth={2} strokeDasharray="4 12" opacity={0.15 + 0.45 * fc.on} />
				<circle cx={CORE.x} cy={CORE.y} r={CORE.r} fill={`rgba(0,162,254,${0.04 + 0.12 * fc.on})`} stroke={fc.on > 0.05 ? C.blue : GREY} strokeWidth={5} style={fc.on > 0.05 ? {filter: `drop-shadow(0 0 ${16 * fc.on}px ${C.blue})`} : undefined} />
			</svg>
			<div style={{position: 'absolute', left: CORE.x - 95, width: 190, top: CORE.y, transform: 'translateY(-50%)', textAlign: 'center', fontFamily: FONT, fontWeight: 800, fontSize: 30, lineHeight: 1.15, color: C.white, opacity: fc.opacity, filter: `blur(${fc.blur}px)`}}>
				{c.core}
			</div>
			<Thought t={t} at={50.4} x={285} y={265} rot={-4} text={c.t1} /> {/* "swatting away negative thoughts" */}
			<Thought t={t} at={51.4} x={745} y={312} rot={3} text={c.t2} /> {/* "swatting away doubts and worries" */}
			<Line t={t} at={54.3} text={c.pace} y={600} size={34} color={C.blue} /> {/* on screen through the closing line */}
		</>
	);
};

const SCENES: {from: number; Scene: S}[] = [
	{from: T_SPLIT, Scene: G1},
	{from: 20.45, Scene: G2},
	{from: 34.6, Scene: S1},
	{from: 42.25, Scene: G3},
];

// ---------- captions: calm phrases, the trailer-kit CaptionTrack look and timing (.claude/rules/captions.md) ----------
const outline = (px: number, c = 'rgba(13,13,13,0.95)') =>
	[[1, 0], [-1, 0], [0, 1], [0, -1], [0.7, 0.7], [-0.7, 0.7], [0.7, -0.7], [-0.7, -0.7]].map(([x, y]) => `${x * px}px ${y * px}px 0 ${c}`).join(', ');
// A phrase holds until the next one when the pause is under 1 s, else 0.5 s past its last word.
const PHRASES = HLTR4_PHRASES.map((p, i) => {
	const next = HLTR4_PHRASES[i + 1];
	return {...p, until: next && next.s - p.e < 1.0 ? next.s : p.e + 0.5};
});
const CaptionPhrase: React.FC<{t: number; panelTop: number}> = ({t, panelTop}) => {
	const i = PHRASES.findIndex((p) => t >= p.s - 0.05 && t < p.until);
	if (i < 0) return null;
	const p = PHRASES[i];
	const fadeIn = i === 0 ? 1 : PHRASES[i - 1].until < p.s - 0.05 ? prog(t, p.s - 0.05, 0.25, soft) : 1; // frame 0 is the thumbnail
	const fadeOut = PHRASES[i + 1] && PHRASES[i + 1].s <= p.until ? 1 : 1 - prog(t, p.until - 0.25, 0.25, soft);
	const inOpening = p.s < T_SPLIT;
	const top = inOpening ? CAP_HOOK_TOP : panelTop + CAP_GAP;
	// opening phrases leave as the picture starts to move; later ones ride up under his chin with the panel edge
	const o = fadeIn * fadeOut * (inOpening ? 1 - prog(t, T_SPLIT, 0.2) : interpolate(top, [1330, 1430], [1, 0], clamp));
	if (o <= 0) return null;
	return (
		<div
			style={{
				position: 'absolute',
				left: 110,
				right: 110,
				top,
				textAlign: 'center',
				textWrap: 'balance',
				fontFamily: FONT,
				fontWeight: 700,
				fontSize: 50,
				lineHeight: 1.25,
				color: C.white,
				opacity: o,
				textShadow: `${outline(2.5)}, 0 2px 12px rgba(0,0,0,0.7)`,
			}}
		>
			{p.text}
		</div>
	);
};

// ---------- the whole short: one continuous picture of him, the graphic panel under it, the caption line on top ----------
const Whole: React.FC<{from: number; to: number}> = ({from}) => {
	const t = useT(from);
	const {S, top, panelTop} = geom(t);
	const titleO = 1 - prog(t, HOOK_TEXT_S - 0.25, 0.4, soft);
	const words = [...K.headline.lead.split(' ').map((w) => ({w, acc: false})), ...K.headline.accent.split(' ').map((w) => ({w, acc: true}))];
	const line = prog(t, T_SPLIT, M.panel, soft);
	return (
		<AbsoluteFill style={{backgroundColor: BACKDROP}}>
			<OffthreadVideo src={staticFile(SRC)} muted style={{position: 'absolute', left: 540 - 540 * S, top, width: 1080 * S, height: 1920 * S}} />
			{top > 0 ? (
				<>
					<div style={{position: 'absolute', left: 0, right: 0, top: 0, height: top + 2, background: BACKDROP}} />
					<div style={{position: 'absolute', left: 0, right: 0, top: top - 2, height: 150, opacity: Math.min(1, top / 150), background: `linear-gradient(${BACKDROP}, rgba(42,25,10,0))`}} />
				</>
			) : null}
			{panelTop < 1920 ? (
				<div style={{position: 'absolute', left: 0, top: panelTop, width: 1080, height: 1920 - panelTop, overflow: 'hidden'}}>
					{SCENES.map(({from: a, Scene}, i) => {
						const next = SCENES[i + 1];
						if (t < a - 0.01 || (next && t >= next.from + M.xfade)) return null;
						return (
							<AbsoluteFill key={i} style={{opacity: i === 0 ? 1 : prog(t, a, M.xfade, soft)}}>
								<PanelBackdrop t={t} />
								<div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1050}}>
									<Scene t={t} />
								</div>
							</AbsoluteFill>
						);
					})}
					<div style={{position: 'absolute', left: 540 - 540 * line, top: 0, width: 1080 * line, height: 4, background: C.blue, boxShadow: blueGlow(0.9, 22)}} />
				</div>
			) : null}
			{titleO > 0 ? (
				<div
					style={{
						position: 'absolute',
						left: 60,
						right: 60,
						top: 230,
						height: 210,
						display: 'flex',
						flexWrap: 'wrap',
						alignItems: 'center',
						alignContent: 'center',
						justifyContent: 'center',
						columnGap: 18,
						rowGap: 2,
						textAlign: 'center',
						fontFamily: FONT,
						opacity: titleO,
					}}
				>
					{words.map(({w, acc}, i) => (
						<span
							key={i}
							style={{
								fontWeight: 900,
								fontSize: acc ? 84 : 76,
								color: acc ? C.blue : C.white,
								textTransform: 'uppercase',
								letterSpacing: '-0.01em',
								textShadow: acc ? `${blueGlow(0.55, 26)}, 0 4px 18px rgba(0,0,0,0.7)` : '0 4px 18px rgba(0,0,0,0.75)',
								display: 'inline-block',
							}}
						>
							{w}
						</span>
					))}
				</div>
			) : null}
			<CaptionPhrase t={t} panelTop={panelTop} />
		</AbsoluteFill>
	);
};

export const HLTR4_SEGMENTS: Segment[] = [{src: [0, END], scene: Whole}];
export const hltr4Frames = (fps: number) => editFrames(HLTR4_SEGMENTS, fps);
export const HowLongToRecoverV4: React.FC = () => <SegmentedEdit src={SRC} segments={HLTR4_SEGMENTS} />;

export const composition = {id: 'HowLongToRecoverV4', component: HowLongToRecoverV4, frames: hltr4Frames};
