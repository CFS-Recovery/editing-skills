import React from 'react';
import {AbsoluteFill, Audio, Freeze, Img, interpolate, OffthreadVideo, Sequence, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, FONT, M, prog, soft} from '../brand';
import {useT} from '../primitives';
import {Caption, KitFrame, MixedHeading, focus} from '../kit';
import {TWOPEOPLE as K} from './two-people-ad.copy';
import {CAPTIONS} from './two-people-ad.captions';
import {Captions} from './adkit'; // the calm captions (Oct 30), shared with every ad

// Ad 4 "Same activity, different outcomes" (operations/grok-bots-oct2026/paid-ads-bot/BOOKED-CALL-MECHANISM-ADS.md), 1x1,
// for people who booked a call. Miguel's voice the whole way, graphics on top, then an end card.
// v2 (Oct 30): longer, red instead of amber, more to look at, a question to close. v3: longer end card, pulsing headline.
// v4 (Oct 30): his clip full screen in the hook (no box), captions all the way through, and an ending that resolves: the
// voice runs on into the wins line, the question lands on his last words, and the end card fades out.
// Picture:
// - public/two-people-ad/source.mp4 = the original "2 Day Workshop - Selfie Ads/TwoPeople_SameActivity.mp4" (83.77 s,
//   30 fps, 1080x1920). Output time = source time up to the poster. Burned-in captions on every second, rows ~1290-1500,
//   so TwoPeople windows show rows above ~1250. The "2.0 Selfie Ads" copy adds a red condition title, so it isn't used.
//   The poster b-roll is steady from ~51.5 to ~55.3, so the poster window freezes on 55.25 and keeps pushing in.
// - public/two-people-ad/isit-54-70.mp4 = Is-ItActuallyGettingYouAnywhere.mp4 from 54.0 to 70.0 (same Aug 31 shoot),
//   re-encoded at crf 14. Its burned-in captions start at row ~1320, so its window shows rows 230-1310. It cuts from
//   him to his wins wall at clip 4.6 and back to him at ~9.5. Clip time = output time - 52.355.
// Sound: public/two-people-ad/voice-v3.wav (67.56 s), built with ffmpeg:
// - TwoPeople 0 to 53.20: everything through "...some of the people that we helped." It stops before "We do a meetup
//   every year...", which names conditions and leads into the workshop pitch.
// - Is-It 54.845 to 69.20 (-1.5 dB to match), one continuous stretch: "Each of these is an hour-long interview of people
//   sharing their story online. Here's a few wins people had... because of the symptoms." It stops before "Now, I teach
//   the whole thing at a live two-day workshop." Out = in - 1.645.
// - No pauses added and nothing slowed. The end card after 67.56 has no voice (no music licensed for ads) and fades out.
// Captions (src/ads/two-people-ad.captions.ts, from Kennedy's copy/two-people-ad-captions.json) sit in one band, centre
// y 905: above the bottom ~13% of the square, where feed puts the mute icon and progress bar, and below his chin in most
// shots. Every scene keeps its graphics above ~850 so the band is always clear.

type P = {from: number; to: number};
type Seg = {src: [number, number]; scene: React.FC<P>};

const SRC = 'two-people-ad/source.mp4';
const ISIT = 'two-people-ad/isit-54-70.mp4';
const ISIT_OFFSET = 52.355; // Is-It clip seconds = output seconds - this
const VOICE = 'two-people-ad/voice-v3.wav';
const VOICE_END = 67.555;
const END = VOICE_END + 6.0;
const FADE_OUT = 1.2; // Miguel, Oct 30: "it ends too abruptly", so the end card fades out instead of cutting
const CAP_Y = 905;
const RED = '#E20D0D'; // Miguel, Oct 30: "instead of orange show red" (the brand's thumbnail red)
const TRACK = '#2A3038';
const GRID_LINE = 'rgba(233,236,239,0.05)';
const blueGlow = (a = 0.55, px = 28) => `0 0 ${px}px rgba(0,162,254,${a})`;
const redGlow = (a = 0.55, px = 28) => `0 0 ${px}px rgba(226,13,13,${a})`;
// Quicker than the shorts' M timings: this is a paid ad and Miguel asked for more to hold the eye.
const pop = (t: number, at: number, dur = 0.6) => prog(t, at - 0.3, dur, soft);
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
// `bare` (default off; the ad 17 walkthrough, walkthrough-17.tsx): no hook headline, no closing question or its shade, no
// small print, no end card, no fade. It ends on his last word, at TWOPEOPLE_BARE_END seconds.
const Bare = React.createContext(false);
export const TWOPEOPLE_BARE_END = VOICE_END;

// ---------- the edit: the picture under every scene, each scene dissolving in over the last ----------
const FadeIn: React.FC<{frames: number; children: React.ReactNode}> = ({frames, children}) => {
	const frame = useCurrentFrame();
	const opacity = interpolate(frame, [0, frames], [0, 1], {extrapolateRight: 'clamp', easing: soft});
	return <AbsoluteFill style={{opacity}}>{children}</AbsoluteFill>;
};

const SquareEdit: React.FC<{segments: Seg[]; overlays: React.ReactNode}> = ({segments, overlays}) => {
	const {fps} = useVideoConfig();
	const xf = Math.round(M.xfade * fps);
	return (
		<AbsoluteFill style={{backgroundColor: '#000'}}>
			<Audio src={staticFile(VOICE)} />
			{segments.map(({src: [a, b], scene: SceneC}, i) => {
				const f0 = Math.round(a * fps);
				const f1 = Math.round(b * fps);
				const last = i === segments.length - 1;
				return (
					<Sequence key={i} from={f0} durationInFrames={f1 - f0 + (last ? 0 : xf)}>
						{f0 === 0 ? (
							<SceneC from={0} to={f1 / fps} />
						) : (
							<FadeIn frames={xf}>
								<SceneC from={f0 / fps} to={f1 / fps} />
							</FadeIn>
						)}
					</Sequence>
				);
			})}
			{overlays}
		</AbsoluteFill>
	);
};

// ---------- shared pieces (local copies of the kit's unexported backdrop and focus text) ----------
const Backdrop: React.FC<{t: number; from: number; to: number; glowY?: number}> = ({t, from, to, glowY = 46}) => {
	const gx = interpolate(t, [from, to], [38, 62], clamp);
	return (
		<AbsoluteFill style={{background: C.bg}}>
			<AbsoluteFill
				style={{
					backgroundImage: `linear-gradient(${GRID_LINE} 1px, transparent 1px), linear-gradient(90deg, ${GRID_LINE} 1px, transparent 1px)`,
					backgroundSize: '72px 72px',
					backgroundPosition: '36px 36px',
					WebkitMaskImage: 'radial-gradient(ellipse 85% 70% at 50% 50%, black 35%, transparent 100%)',
					maskImage: 'radial-gradient(ellipse 85% 70% at 50% 50%, black 35%, transparent 100%)',
				}}
			/>
			<AbsoluteFill style={{background: `radial-gradient(circle at ${gx}% ${glowY}%, rgba(0,162,254,0.10) 0%, rgba(0,162,254,0) 42%)`}} />
		</AbsoluteFill>
	);
};

const FocusText: React.FC<{
	t: number;
	at: number;
	x: number;
	y: number;
	w: number;
	text: string;
	size?: number;
	weight?: number;
	color?: string;
	align?: 'left' | 'center' | 'right';
}> = ({t, at, x, y, w, text, size = 46, weight = 800, color = C.white, align = 'center'}) => {
	const f = focus(t, at);
	return (
		<div
			style={{
				position: 'absolute',
				left: x,
				top: y,
				width: w,
				transform: 'translateY(-50%)',
				textAlign: align,
				textWrap: 'balance',
				fontFamily: FONT,
				fontWeight: weight,
				fontSize: size,
				lineHeight: 1.15,
				color,
				opacity: f.opacity,
				filter: `blur(${f.blur}px)`,
			}}
		>
			{text}
		</div>
	);
};

// A window onto a clip with a slow push-in. `srcAt` is the clip second at the scene's start (TwoPeople: the output time).
// It freezes on `holdAt` (output seconds, default the scene's last frame), so no later frame (a camera swing, the next
// shot) leaks in during a dissolve.
const Window: React.FC<{
	from: number;
	to: number;
	x: number;
	y: number;
	w: number;
	h: number;
	left: number;
	top: number;
	scale: number;
	src?: string;
	srcAt?: number;
	zoom?: [number, number];
	origin?: string;
	holdAt?: number;
	framed?: boolean;
}> = ({from, to, x, y, w, h, left, top, scale, src = SRC, srcAt, zoom = [1, 1], origin = '50% 45%', holdAt, framed = false}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const last = Math.round(((holdAt ?? to) - from) * fps) - 1;
	const z = interpolate(frame / fps, [0, to - from], zoom, clamp);
	return (
		<div
			style={{
				position: 'absolute',
				left: x,
				top: y,
				width: w,
				height: h,
				overflow: 'hidden',
				borderRadius: framed ? 20 : 0,
				border: framed ? `3px solid ${C.blue}` : 'none',
				boxShadow: framed ? '0 24px 70px rgba(0,162,254,0.22)' : 'none',
			}}
		>
			<div style={{position: 'absolute', inset: 0, transform: `scale(${z})`, transformOrigin: origin}}>
				<Freeze frame={last} active={frame >= last}>
					<OffthreadVideo src={staticFile(src)} startFrom={Math.round((srcAt ?? from) * fps)} muted style={{position: 'absolute', left, top, width: 1080 * scale, height: 1920 * scale}} />
				</Freeze>
			</div>
		</div>
	);
};

// ---------- hook (0 to 5.1): his clip full screen, the headline over the top, fully visible from frame 0 (the thumbnail) ----------
// Miguel, Oct 30: "don't show me inside a box just have my clip taking up the full screen so it looks more organic".
// Rows 164-1244 of the selfie; his face sits at rows ~410-1070 in the first seconds, so the headline clears his hair.
const Hook: React.FC<P> = ({from, to}) => {
	const t = useT(from);
	const bare = React.useContext(Bare);
	const pulse = 0.5 + 0.5 * Math.sin(t * Math.PI * 1.4);
	const lines = [
		// both lines are 26 characters, set the same size so they stack as one block; neither may rewrap (Kennedy)
		{text: K.hook.line1, color: C.white, shadow: '0 4px 18px rgba(0,0,0,0.75)'},
		{text: K.hook.line2, color: RED, shadow: `0 4px 18px rgba(0,0,0,0.75), ${redGlow(0.35 + 0.25 * pulse, 26)}`},
	];
	return (
		<AbsoluteFill>
			<Window from={from} to={to} x={0} y={0} w={1080} h={1080} left={0} top={-164} scale={1} zoom={[1, 1.06]} origin="50% 45%" />
			{bare ? null : (
				<>
					<AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(13,13,13,0.9) 0%, rgba(13,13,13,0.7) 14%, rgba(13,13,13,0) 30%)'}} />
					<div style={{position: 'absolute', left: 30, right: 30, top: 34, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, textAlign: 'center', fontFamily: FONT}}>
						{lines.map(({text, color, shadow}) => (
							<div key={text} style={{fontWeight: 900, fontSize: 52, lineHeight: 1.12, color, whiteSpace: 'nowrap', textTransform: 'uppercase', letterSpacing: '-0.01em', textShadow: shadow}}>
								{text}
							</div>
						))}
					</div>
				</>
			)}
		</AbsoluteFill>
	);
};

// ---------- S1 (5.1 to 22.62): two people, the same activity, two outcomes, then a threshold line under each ----------
const COLS = [300, 780];
const BASE_Y = 750;
const BAR_TOP = 560;
const BAR_W = 130;
const TH_Y = [526, 640]; // left threshold sits above the bar; right sits below its top, so the same bar crosses it
const DAY = {w: 112, h: 46, gap: 10, y: 450}; // labels at 28 px so they still read in a ~400 px feed tile
const DAY_AT = [10.38, 10.9, 11.3]; // "for", "multiple", "days"; the left box lands with the first, one day against three

const DayBox: React.FC<{x: number; fill: number; color: string; label: string; show: number}> = ({x, fill, color, label, show}) => (
	<div
		style={{
			position: 'absolute',
			left: x,
			top: DAY.y,
			width: DAY.w,
			height: DAY.h,
			borderRadius: 8,
			border: `2px solid ${fill > 0.5 ? color : C.dim}`,
			background: color === RED ? `rgba(226,13,13,${0.85 * fill})` : `rgba(0,162,254,${0.3 * fill})`,
			boxShadow: color === RED ? redGlow(0.5 * fill, 14) : 'none',
			opacity: show,
			display: 'flex',
			alignItems: 'center',
			justifyContent: 'center',
			fontFamily: FONT,
			fontWeight: 800,
			fontSize: 28,
			color: C.white,
		}}
	>
		{label}
	</div>
);

const S1: React.FC<P> = ({from, to}) => {
	const t = useT(from);
	const c = K.s1;
	const people = prog(t, from, 1.4);
	const wiped = pop(t, 8.36, 1.0); // "wiped out": the right figure turns red
	const bar = prog(t, 12.34 - M.lead, M.bar); // "the same activity": the equal bars grow here, so 8 to 15 s isn't static
	const lineAt = [15.22, 17.14]; // "comes down to one thing", "a nervous system"
	const over = prog(t, 18.72 - M.lead, M.dim); // "high alert"
	const beat = 0.5 + 0.5 * Math.sin((t - 18.72) * Math.PI * 1.4);
	const strip = (COLS[1] * 2 - (3 * DAY.w + 2 * DAY.gap)) / 2;
	return (
		<KitFrame from={from} to={to} lead={c.lead} accent={c.accent} headingY={30}>
			<svg width={1080} height={1080} style={{position: 'absolute', left: 0, top: 0}}>
				<line x1={110} x2={970} y1={BASE_Y} y2={BASE_Y} stroke={TRACK} strokeWidth={3} opacity={people} />
				{COLS.map((cx, i) => {
					const h = (BASE_Y - BAR_TOP) * bar;
					const line = prog(t, lineAt[i] - M.lead, M.arrow);
					const figure = (stroke: string, o: number) => (
						<g opacity={people * o} stroke={stroke} strokeWidth={5} fill={C.boxFill}>
							<circle cx={cx} cy={250} r={30} />
							<path d={`M ${cx - 58} 368 Q ${cx - 58} 304 ${cx} 304 Q ${cx + 58} 304 ${cx + 58} 368 Z`} />
						</g>
					);
					return (
						<g key={cx}>
							{i === 1 ? (
								<>
									{figure(C.blue, 1 - wiped)}
									<g style={{filter: `drop-shadow(0 0 ${14 * wiped}px rgba(226,13,13,0.6))`}}>{figure(RED, wiped)}</g>
								</>
							) : (
								figure(C.blue, 1)
							)}
							<rect x={cx - BAR_W / 2} y={BASE_Y - h} width={BAR_W} height={h} rx={10} fill="rgba(0,162,254,0.16)" stroke={C.blue} strokeWidth={3} />
							{i === 1 ? (
								<rect
									x={cx - BAR_W / 2 + 1.5}
									y={BAR_TOP + 1.5}
									width={BAR_W - 3}
									height={TH_Y[1] - BAR_TOP - 1.5}
									rx={8}
									fill={RED}
									opacity={0.9 * over}
									style={{filter: `drop-shadow(0 0 ${(12 + 16 * beat) * over}px rgba(226,13,13,0.7))`}}
								/>
							) : null}
							<line
								x1={cx - 230}
								x2={cx - 230 + 420 * line}
								y1={TH_Y[i]}
								y2={TH_Y[i]}
								stroke={C.lightGray}
								strokeWidth={3}
								strokeDasharray="14 10"
								opacity={0.9}
							/>
						</g>
					);
				})}
			</svg>
			{/* one day under the fine side, three filling red under the wiped-out side on "multiple days at a time" */}
			<DayBox x={COLS[0] - DAY.w / 2} fill={pop(t, DAY_AT[0], 0.5)} color={C.blue} label={c.dayLeft} show={pop(t, 10.1, 0.6)} />
			{c.days.map((label, k) => (
				<DayBox key={label} x={strip + k * (DAY.w + DAY.gap)} fill={pop(t, DAY_AT[k], 0.5)} color={RED} label={label} show={pop(t, 10.1, 0.6)} />
			))}
			{COLS.map((cx, i) => (
				<React.Fragment key={cx}>
					{/* left end of the line, clear of the bar (bar starts at cx - 65) */}
					<FocusText t={t} at={lineAt[i]} x={cx - 230} y={TH_Y[i] - 22} w={160} text={c.threshold} size={28} weight={700} color={C.gray} align="left" />
					{/* the activity sits inside each bar (two lines), so the strip under the bars stays free for the caption band */}
					<div
						style={{
							position: 'absolute',
							left: cx - BAR_W / 2,
							width: BAR_W,
							top: BASE_Y - 74,
							textAlign: 'center',
							fontFamily: FONT,
							fontWeight: 800,
							fontSize: 27,
							lineHeight: 1.05,
							color: C.white,
							opacity: prog(t, 13.2, 1.2),
						}}
					>
						{c.activity.split(' ').map((w) => (
							<div key={w}>{w}</div>
						))}
					</div>
				</React.Fragment>
			))}
			{/* sized for a 1x1 feed tile, where 1080 px shows at about 400 px wide */}
			<FocusText t={t} at={5.9} x={COLS[0] - 230} y={418} w={460} text={c.left} size={42} color={C.blue} />
			<FocusText t={t} at={8.0} x={COLS[1] - 240} y={418} w={480} text={c.right} size={40} color={RED} />
			<Caption t={t} at={19.86} text={c.caption} y={782} size={42} color={C.white} />
		</KitFrame>
	);
};

// ---------- S2 (22.62 to 32.62): split, him on the left, what it shows up as on the right ----------
const S2: React.FC<P> = ({from, to}) => {
	const t = useT(from);
	const c = K.s2;
	const line = prog(t, from, M.panel, soft);
	const chipAt = [23.44, 24.32, 25.52, 26.74];
	const card = pop(t, 30.28, 0.8); // "And it's why"
	const rowAt = [30.92, 31.66, 32.2]; // "test", "be", "normal"; the stamps stay blue (red means wiped out here)
	return (
		<AbsoluteFill style={{backgroundColor: '#000'}}>
			<Window from={from} to={to} x={0} y={0} w={540} h={1080} left={-350} top={-160} scale={1} zoom={[1, 1.08]} origin="55% 45%" />
			<div style={{position: 'absolute', left: 540, top: 0, width: 540, height: 1080, overflow: 'hidden'}}>
				<Backdrop t={t} from={from} to={to} glowY={40} />
				<div style={{position: 'absolute', left: 0, top: 540 - 540 * line, width: 4, height: 1080 * line, background: C.blue, boxShadow: blueGlow(0.9, 24)}} />
				<MixedHeading t={t} at={from + 0.3} lead={c.lead} accent={c.accent} y={44} size={44} />
				{c.chips.map((label, i) => {
					const f = focus(t, chipAt[i]);
					const y = 250 + i * 86;
					const beat = 0.5 + 0.5 * Math.sin((t - chipAt[i]) * Math.PI * 1.4);
					return (
						<React.Fragment key={label}>
							<div
								style={{
									position: 'absolute',
									left: 74,
									top: y - 9,
									width: 18,
									height: 18,
									borderRadius: 9,
									background: RED,
									boxShadow: redGlow((0.3 + 0.4 * beat) * f.on, 16),
									opacity: f.opacity,
								}}
							/>
							<FocusText t={t} at={chipAt[i]} x={114} y={y} w={390} text={label} size={40} align="left" />
						</React.Fragment>
					);
				})}
				{/* results card: the tests rows stamp in "Normal" one by one */}
				<div
					style={{
						position: 'absolute',
						left: 50,
						top: 590,
						width: 440,
						height: 244,
						borderRadius: 18,
						border: `3px solid ${C.blue}`,
						background: C.boxFill,
						opacity: card,
						transform: `scale(${0.94 + 0.06 * card})`,
						fontFamily: FONT,
					}}
				>
					<div style={{position: 'absolute', left: 30, top: 20, fontWeight: 800, fontSize: 30, color: C.lightGray}}>{c.testsTitle}</div>
					{c.tests.map(([label, value], k) => {
						const r = pop(t, rowAt[k], 0.5);
						return (
							<div key={label} style={{position: 'absolute', left: 30, right: 30, top: 74 + k * 54, height: 46, display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderTop: `2px solid ${TRACK}`, paddingTop: 8}}>
								<span style={{fontWeight: 700, fontSize: 30, color: C.white}}>{label}</span>
								<span style={{fontWeight: 900, fontSize: 30, color: C.blue, opacity: r, transform: `scale(${1.25 - 0.25 * r})`, display: 'inline-block', textShadow: blueGlow(0.5 * r, 14)}}>{value}</span>
							</div>
						);
					})}
				</div>
			</div>
		</AbsoluteFill>
	);
};

// ---------- S3 (32.62 to 39.46): the settings, one moved a single notch ----------
// Miguel, Oct 30: the settings are "cognitive, physical, emotional capacity, those are items we want".
// On "retrained" only Physical capacity moves, one notch, no glow (FTC flag 2: no before and after).
const MOVES = 1;
const S3: React.FC<P> = ({from, to}) => {
	const t = useT(from);
	const c = K.s3;
	const panel = focus(t, 34.0);
	const notch = prog(t, 38.96 - M.lead, M.dim, soft);
	const start = [0.4, 0.32, 0.48];
	const TX = 410; // track start inside the panel
	const TW = 400;
	return (
		<KitFrame from={from} to={to} lead={c.lead} accent={c.accent} headingY={60}>
			<div
				style={{
					position: 'absolute',
					left: 110,
					top: 230,
					width: 860,
					height: 400,
					borderRadius: 24,
					border: `3px solid ${C.blue}`,
					background: C.boxFill,
					boxShadow: '0 24px 70px rgba(0,162,254,0.18)',
					opacity: panel.opacity,
					filter: `blur(${panel.blur}px)`,
				}}
			>
				{c.sliders.map((label, i) => {
					const y = 80 + i * 120;
					const pos = start[i] + (i === MOVES ? 0.12 * notch : 0);
					return (
						<React.Fragment key={label}>
							<div style={{position: 'absolute', left: 40, top: y - 19, width: 360, fontFamily: FONT, fontWeight: 700, fontSize: 30, color: C.white, whiteSpace: 'nowrap'}}>{label}</div>
							<div style={{position: 'absolute', left: TX, top: y - 4, width: TW, height: 8, borderRadius: 4, background: TRACK}} />
							{[0, 1, 2, 3, 4, 5, 6, 7].map((k) => (
								<div key={k} style={{position: 'absolute', left: TX + TW * (0.06 + 0.12 * k) - 1, top: y + 12, width: 2, height: 10, background: C.dim}} />
							))}
							<div style={{position: 'absolute', left: TX, top: y - 4, width: TW * pos, height: 8, borderRadius: 4, background: C.blue}} />
							<div
								style={{
									position: 'absolute',
									left: TX + TW * pos - 16,
									top: y - 16,
									width: 32,
									height: 32,
									borderRadius: 16,
									background: C.white,
									border: `4px solid ${C.blue}`,
								}}
							/>
						</React.Fragment>
					);
				})}
			</div>
		</KitFrame>
	);
};

// ---------- S4 (39.46 to 44.98): the founder, him on the right, his line on the left with a 50+ count ----------
// Kennedy: the number rolls on its own (0 on "bedridden", 50 on "50", "+" on "plus"), and the credential line only comes
// in once it reads 50+, so no frame shows the sentence with a wrong number.
const S4: React.FC<P> = ({from, to}) => {
	const t = useT(from);
	const c = K.s4;
	const line = prog(t, from, M.panel, soft);
	const name = pop(t, 39.8, 0.8);
	const role = pop(t, 40.2, 0.8);
	const big = pop(t, 41.74, 0.5); // visible from 41.44 as the roll starts, so no frame shows a resting 0
	const n = Math.round(50 * prog(t, 41.44, 1.04, soft));
	const plus = pop(t, 42.94, 0.5);
	const cred = pop(t, 42.94, 0.8);
	return (
		<AbsoluteFill style={{backgroundColor: '#000'}}>
			{/* face sits at source column ~560, rows ~400-1000 in this stretch; rows 180-1260 stay clear of the captions */}
			<Window from={from} to={to} x={540} y={0} w={540} h={1080} left={-290} top={-180} scale={1} zoom={[1.02, 1.12]} origin="50% 42%" />
			<div style={{position: 'absolute', left: 0, top: 0, width: 540, height: 1080, overflow: 'hidden', fontFamily: FONT}}>
				<Backdrop t={t} from={from} to={to} glowY={44} />
				<div style={{position: 'absolute', right: 0, top: 540 - 540 * line, width: 4, height: 1080 * line, background: C.blue, boxShadow: blueGlow(0.9, 24)}} />
				<div style={{position: 'absolute', left: 60, top: 150, right: 40, opacity: name, transform: `translateY(${(1 - name) * 12}px)`, fontWeight: 900, fontSize: 50, color: C.white, lineHeight: 1.1}}>
					{c.name}
				</div>
				<div style={{position: 'absolute', left: 62, top: 220, right: 40, opacity: role, fontWeight: 600, fontSize: 32, color: C.gray}}>{c.role}</div>
				<div
					style={{
						position: 'absolute',
						left: 56,
						top: 340,
						opacity: big,
						transform: `scale(${0.9 + 0.1 * big})`,
						transformOrigin: 'left center',
						fontWeight: 900,
						fontSize: 210,
						lineHeight: 1,
						color: C.blue,
						textShadow: blueGlow(0.6, 36),
						fontVariantNumeric: 'tabular-nums',
					}}
				>
					{n}
					<span style={{opacity: plus}}>+</span>
				</div>
				<div
					style={{
						position: 'absolute',
						left: 60,
						right: 36,
						top: 600,
						opacity: cred,
						filter: `blur(${(1 - cred) * 8}px)`,
						fontWeight: 800,
						fontSize: 42,
						lineHeight: 1.22,
						color: C.white,
						textWrap: 'balance',
					}}
				>
					{c.credential}
				</div>
			</div>
		</AbsoluteFill>
	);
};

// ---------- S5 (44.98 to 49.40): two counters roll up, a field of people lights in a wave ----------
// Kennedy: roll to exactly 2,000 and 50 (no overshoot), then add the "+"; lowercase labels so the pair reads as the
// approved "2,000+ clients across 50+ countries".
const fmt = (v: number) => v.toLocaleString('en-US');
const S5: React.FC<P> = ({from, to}) => {
	const t = useT(from);
	const c = K.s5;
	const base = prog(t, from, 1.0);
	const counters = [
		{to: 2000, start: 45.5, land: 46.62, x: 282}, // lands on "thousands"
		{to: 50, start: 47.5, land: 48.28, x: 806}, // lands on "50"
	];
	const wave = 46.62;
	const cols = 15;
	const rows = 4;
	const gap = 62;
	const x0 = 540 - ((cols - 1) * gap) / 2;
	const y0 = 510;
	const figs: React.ReactNode[] = [];
	for (let r = 0; r < rows; r++) {
		for (let k = 0; k < cols; k++) {
			const lit = prog(t, wave - 0.3 + (k + r * 0.6) * 0.06, 0.6, soft);
			const x = x0 + k * gap;
			const y = y0 + r * gap * 1.15;
			const col = lit > 0.05 ? C.blue : '#2E343D';
			figs.push(
				<g key={`${r}-${k}`} opacity={0.5 + 0.5 * lit}>
					<circle cx={x} cy={y - 12} r={11} fill={col} />
					<path d={`M ${x - 20} ${y + 22} Q ${x} ${y - 4} ${x + 20} ${y + 22} Z`} fill={col} />
				</g>,
			);
		}
	}
	return (
		<AbsoluteFill>
			<Backdrop t={t} from={from} to={to} glowY={30} />
			<div style={{position: 'absolute', inset: 0, opacity: base, fontFamily: FONT}}>
				{counters.map(({to: target, start, land, x}, i) => {
					const p = prog(t, start, land - start, soft);
					const show = pop(t, start + 0.1, 0.5); // no frame shows a resting 0
					const plus = pop(t, land + 0.1, 0.5);
					return (
						<div key={i} style={{position: 'absolute', left: x - 260, width: 520, top: 130, textAlign: 'center', opacity: show}}>
							<div style={{fontWeight: 900, fontSize: 132, lineHeight: 1, color: C.blue, textShadow: blueGlow(0.55, 34), fontVariantNumeric: 'tabular-nums'}}>
								{fmt(Math.round(target * p))}
								<span style={{opacity: plus}}>+</span>
							</div>
							<div style={{marginTop: 18, fontWeight: 700, fontSize: 40, color: C.white}}>{c.labels[i]}</div>
						</div>
					);
				})}
				<div style={{position: 'absolute', left: 552, top: 145, width: 2, height: 220, background: TRACK, opacity: pop(t, 47.2, 0.6)}} />
				<svg width={1080} height={1080} style={{position: 'absolute', left: 0, top: 0}}>
					{figs}
				</svg>
			</div>
		</AbsoluteFill>
	);
};

// ---------- S6 (49.40 to 56.96): the poster of people we've helped, pushing in; the chip on "an hour-long interview" ----------
const CHIP_AT = 53.85; // stays until the dissolve into the wins wall
const S6: React.FC<P> = ({from, to}) => {
	const t = useT(from);
	const chip = pop(t, CHIP_AT, 0.6);
	return (
		<AbsoluteFill style={{backgroundColor: '#000'}}>
			<Window from={from} to={to} x={0} y={0} w={1080} h={1080} left={0} top={-160} scale={1} zoom={[1, 1.14]} origin="50% 52%" holdAt={55.25} />
			<div
				style={{
					position: 'absolute',
					left: 540,
					top: 660,
					transform: `translate(-50%, -50%) scale(${0.92 + 0.08 * chip})`,
					opacity: chip,
					padding: '18px 44px 20px',
					borderRadius: 26,
					background: 'rgba(13,13,13,0.86)',
					border: `3px solid ${C.blue}`,
					boxShadow: blueGlow(0.4 * chip, 22),
					textAlign: 'center',
					fontFamily: FONT,
					whiteSpace: 'nowrap',
				}}
			>
				<div style={{fontWeight: 900, fontSize: 60, lineHeight: 1.05, color: C.blue, textShadow: blueGlow(0.5, 18)}}>{K.s6.chipBig}</div>
				<div style={{fontWeight: 700, fontSize: 32, color: C.white, marginTop: 4}}>{K.s6.chipSmall}</div>
			</div>
		</AbsoluteFill>
	);
};

// ---------- S7 (56.96 to 67.56): his wins wall, then him, from the Is-It selfie; the question lands on his last words ----------
const Q_AT = 66.5; // "because of the symptoms"; the captions stop at 66.06, so the question has the frame to itself (Kennedy)
const S7: React.FC<P> = ({from, to}) => {
	const t = useT(from);
	const bare = React.useContext(Bare);
	const shade = prog(t, Q_AT - 0.5, 0.8, soft);
	return (
		<AbsoluteFill style={{backgroundColor: '#000'}}>
			<Window from={from} to={to} x={0} y={0} w={1080} h={1080} left={0} top={-230} scale={1} src={ISIT} srcAt={from - ISIT_OFFSET} zoom={[1, 1.08]} origin="50% 45%" />
			{bare ? null : <AbsoluteFill style={{opacity: shade, background: 'linear-gradient(180deg, rgba(13,13,13,0.94) 0%, rgba(13,13,13,0.85) 26%, rgba(13,13,13,0) 44%)'}} />}
		</AbsoluteFill>
	);
};

// ---------- end card (67.56 to END, no voice): the payoff under the question, then the logo, then a fade to black ----------
const EndCard: React.FC<P> = ({from, to}) => {
	const t = useT(from);
	const a = pop(t, from + 0.3, 0.9);
	const logo = pop(t, from + 0.95, 0.9);
	const push = interpolate(t, [from, to], [1, 1.04], clamp);
	return (
		<AbsoluteFill>
			<Backdrop t={t} from={from} to={to} glowY={30} />
			<AbsoluteFill style={{transform: `scale(${push})`, transformOrigin: '50% 30%'}}>
				<div
					style={{
						position: 'absolute',
						left: 80,
						right: 80,
						top: 470,
						textAlign: 'center',
						fontFamily: FONT,
						opacity: a,
						filter: `blur(${(1 - a) * 10}px)`,
						fontWeight: 700,
						fontSize: 48,
						lineHeight: 1.25,
						color: C.white,
						textWrap: 'balance',
					}}
				>
					{K.end.payoff}
				</div>
				<div style={{position: 'absolute', left: 0, right: 0, top: 700, display: 'flex', justifyContent: 'center', opacity: logo, transform: `translateY(${(1 - logo) * 10}px)`}}>
					<Img src={staticFile('logo-white-blue.png')} style={{width: 480}} />
				</div>
			</AbsoluteFill>
		</AbsoluteFill>
	);
};

// ---------- overlays that run across cuts ----------
// The question: over his last words from 66.4, held in the same spot through the dissolve into the end card.
const Question: React.FC = () => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const t = Q_AT + frame / fps;
	const q = pop(t, Q_AT + 0.25, 0.9);
	// Miguel, Oct 30: the headline pulses with a blue glow, slow and steady, once it has settled
	const beat = (0.5 + 0.5 * Math.sin((t - Q_AT - 1.2) * Math.PI * 1.2)) * prog(t, Q_AT + 0.6, 1.0, soft);
	const [lead, accent, rest] = K.end.question;
	return (
		<div
			style={{
				position: 'absolute',
				left: 60,
				right: 60,
				top: 120,
				textAlign: 'center',
				fontFamily: FONT,
				fontWeight: 900,
				fontSize: 74,
				lineHeight: 1.1,
				color: C.white,
				textTransform: 'uppercase',
				textWrap: 'balance',
				letterSpacing: '-0.01em',
				opacity: q,
				filter: `blur(${(1 - q) * 10}px)`,
				transform: `translateY(${(1 - q) * 14}px)`,
				textShadow: `0 4px 18px rgba(0,0,0,0.55), 0 0 ${12 + 30 * beat}px rgba(0,162,254,${0.25 + 0.65 * beat}), 0 0 ${30 + 60 * beat}px rgba(0,162,254,${0.1 + 0.5 * beat})`,
			}}
		>
			{lead} <span style={{color: C.blue, textShadow: blueGlow(0.45 + 0.4 * beat, 22 + 22 * beat)}}>{accent}</span> {rest}
		</div>
	);
};

// Kennedy: "Individual results vary." from the founder beat (his recovery) through the poster and the end card.
const Disclaimer: React.FC = () => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const o = interpolate(frame / fps, [0.2, 0.8], [0, 1], clamp);
	return (
		<div
			style={{
				position: 'absolute',
				right: 30,
				bottom: 22,
				fontFamily: FONT,
				fontWeight: 600,
				fontSize: 28,
				color: 'rgba(233,236,239,0.82)',
				textShadow: '0 2px 8px rgba(0,0,0,0.85)',
				opacity: o,
			}}
		>
			{K.disclaimer}
		</div>
	);
};

const FadeOut: React.FC = () => {
	const frame = useCurrentFrame();
	const {fps, durationInFrames} = useVideoConfig();
	const o = interpolate(frame, [durationInFrames - Math.round(FADE_OUT * fps), durationInFrames - 1], [0, 1], {...clamp, easing: soft});
	return <AbsoluteFill style={{backgroundColor: '#000', opacity: o}} />;
};

const SEGMENTS: Seg[] = [
	{src: [0, 5.1], scene: Hook},
	{src: [5.1, 22.62], scene: S1},
	{src: [22.62, 32.62], scene: S2},
	{src: [32.62, 39.46], scene: S3},
	{src: [39.46, 44.98], scene: S4},
	{src: [44.98, 49.4], scene: S5},
	{src: [49.4, 56.96], scene: S6},
	{src: [56.96, VOICE_END], scene: S7},
	{src: [VOICE_END, END], scene: EndCard},
];

const Overlays: React.FC = () => {
	const {fps} = useVideoConfig();
	const total = Math.round(END * fps);
	const at = (s: number) => Math.round(s * fps);
	return (
		<>
			<Captions captions={CAPTIONS} />
			<Sequence from={at(39.46)} durationInFrames={total - at(39.46)}>
				<Disclaimer />
			</Sequence>
			<Sequence from={at(Q_AT)} durationInFrames={total - at(Q_AT)}>
				<Question />
			</Sequence>
			<FadeOut />
		</>
	);
};

export const TwoPeopleAd: React.FC<{bare?: boolean}> = ({bare = false}) => (
	<Bare.Provider value={bare}>
		<SquareEdit segments={bare ? SEGMENTS.slice(0, -1) : SEGMENTS} overlays={bare ? <Captions captions={CAPTIONS} /> : <Overlays />} />
	</Bare.Provider>
);

export const composition = {id: 'TwoPeopleAd', component: TwoPeopleAd, frames: (fps: number) => Math.round(END * fps)};
