import React from 'react';
import {AbsoluteFill, Audio, Freeze, getInputProps, Img, interpolate, OffthreadVideo, Sequence, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, CAPTION_BOX, FONT, M, prog, soft} from '../brand';
import {focus} from '../kit';

// Shared pieces for the 1x1 booked-call ads (src/ads/<slug>.tsx). Lifted from the TwoPeople ad, which Miguel approved
// on Oct 30 (out/two-people-ad-v4.mp4). The style contract is in src/ads/AD-STYLE.md.
// Times are seconds in the final ad unless a prop says otherwise.

export type P = {from: number; to: number};
export type Seg = {src: [number, number]; scene: React.FC<P>};
export type CapWord = {w: string; s: number; e: number};
export type CapChunk = {words: CapWord[]};

export const RED = '#E20D0D'; // Miguel, Oct 30: red for the "wiped out" side (the brand's thumbnail red)
export const TRACK = '#2A3038';
const GRID_LINE = 'rgba(233,236,239,0.05)';
export const blueGlow = (a = 0.55, px = 28) => `0 0 ${px}px rgba(0,162,254,${a})`;
export const redGlow = (a = 0.55, px = 28) => `0 0 ${px}px rgba(226,13,13,${a})`;
// Quicker than the shorts' M timings: these are paid ads and Miguel asked for more to hold the eye.
export const pop = (t: number, at: number, dur = 0.6) => prog(t, at - 0.3, dur, soft);
export const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
// Captions sit in one band centred here: above the bottom ~13% (feed mute icon and progress bar), below his chin in
// most shots. Keep every graphic's text above ~850 so the band is always clear.
export const CAP_Y = 905;
export const XFADE = M.xfade;

// ---------- the edit: one voice track, scenes dissolving in over each other, overlays on top ----------
const FadeIn: React.FC<{frames: number; children: React.ReactNode}> = ({frames, children}) => {
	const frame = useCurrentFrame();
	const opacity = interpolate(frame, [0, frames], [0, 1], {extrapolateRight: 'clamp', easing: soft});
	return <AbsoluteFill style={{opacity}}>{children}</AbsoluteFill>;
};

export const SquareEdit: React.FC<{voice: string; segments: Seg[]; overlays?: React.ReactNode}> = ({voice, segments, overlays}) => {
	const {fps} = useVideoConfig();
	const xf = Math.round(XFADE * fps);
	return (
		<AbsoluteFill style={{backgroundColor: '#000'}}>
			<Audio src={staticFile(voice)} />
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

// ---------- backdrop and text ----------
export const Backdrop: React.FC<{t: number; from: number; to: number; glowY?: number}> = ({t, from, to, glowY = 46}) => {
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

export const FocusText: React.FC<{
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

// A dark pill that pops in on its word.
export const Pill: React.FC<{t: number; at: number; text: string; x: number; y: number; size?: number; color?: string}> = ({t, at, text, x, y, size = 30, color = C.white}) => {
	const p = pop(t, at);
	return (
		<div
			style={{
				position: 'absolute',
				left: x,
				top: y,
				transform: `translate(-50%, -50%) scale(${0.9 + 0.1 * p})`,
				opacity: p,
				padding: '12px 26px',
				borderRadius: 999,
				background: 'rgba(13,13,13,0.82)',
				border: `3px solid ${C.blue}`,
				boxShadow: blueGlow(0.35 * p, 18),
				fontFamily: FONT,
				fontWeight: 800,
				fontSize: size,
				color,
				whiteSpace: 'nowrap',
			}}
		>
			{text}
		</div>
	);
};

// ---------- footage ----------
// A window onto a 1080x1920 clip with a slow push-in. `srcAt` is the clip second at the scene's start. It freezes on
// `holdAt` (output seconds, default the scene's last frame), so no later frame (a camera swing, the next shot) leaks in
// during a dissolve. Frame with `top` so the clip's burned-in captions stay out of the window.
export const Window: React.FC<{
	from: number;
	to: number;
	src: string;
	srcAt: number;
	x: number;
	y: number;
	w: number;
	h: number;
	left: number;
	top: number;
	scale?: number;
	zoom?: [number, number];
	origin?: string;
	holdAt?: number;
	framed?: boolean;
}> = ({from, to, src, srcAt, x, y, w, h, left, top, scale = 1, zoom = [1, 1], origin = '50% 45%', holdAt, framed = false}) => {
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
					<OffthreadVideo src={staticFile(src)} startFrom={Math.round(srcAt * fps)} muted style={{position: 'absolute', left, top, width: 1080 * scale, height: 1920 * scale}} />
				</Freeze>
			</div>
		</div>
	);
};

// ---------- the opening: his clip full screen, the headline over the top, all there on frame 0 (the thumbnail) ----------
// Miguel, Oct 30: "don't show me inside a box just have my clip taking up the full screen so it looks more organic".
// `top`: the clip offset (e.g. -164 shows source rows 164-1244). Line 2 can be red with a slow pulse.
export const FullScreenHook: React.FC<
	P & {t: number; src: string; srcAt: number; top: number; left?: number; line1: string; line2: string; line2Color?: string; size?: number; origin?: string}
> = ({from, to, t, src, srcAt, top, left = 0, line1, line2, line2Color = C.blue, size = 52, origin = '50% 45%'}) => {
	const pulse = 0.5 + 0.5 * Math.sin(t * Math.PI * 1.4);
	const glow = line2Color === RED ? redGlow(0.35 + 0.25 * pulse, 26) : blueGlow(0.35 + 0.25 * pulse, 26);
	const lines = [
		{text: line1, color: C.white, shadow: '0 4px 18px rgba(0,0,0,0.75)'},
		{text: line2, color: line2Color, shadow: `0 4px 18px rgba(0,0,0,0.75), ${glow}`},
	];
	return (
		<AbsoluteFill>
			<Window from={from} to={to} src={src} srcAt={srcAt} x={0} y={0} w={1080} h={1080} left={left} top={top} zoom={[1, 1.06]} origin={origin} />
			<AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(13,13,13,0.9) 0%, rgba(13,13,13,0.7) 14%, rgba(13,13,13,0) 30%)'}} />
			<div style={{position: 'absolute', left: 30, right: 30, top: 34, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, textAlign: 'center', fontFamily: FONT}}>
				{lines.map(({text, color, shadow}) => (
					<div key={text} style={{fontWeight: 900, fontSize: size, lineHeight: 1.12, color, whiteSpace: 'nowrap', textTransform: 'uppercase', letterSpacing: '-0.01em', textShadow: shadow}}>
						{text}
					</div>
				))}
			</div>
		</AbsoluteFill>
	);
};

// A dark shade over the top of a clip, so the closing question reads over footage.
export const TopShade: React.FC<{t: number; at: number}> = ({t, at}) => (
	<AbsoluteFill style={{opacity: prog(t, at - 0.5, 0.8, soft), background: 'linear-gradient(180deg, rgba(13,13,13,0.94) 0%, rgba(13,13,13,0.85) 26%, rgba(13,13,13,0) 44%)'}} />
);

// ---------- the close ----------
// The end card under the question: the payoff line, then the logo, with a slow push-in. No voice here.
export const EndCard: React.FC<P & {t: number; payoff: string}> = ({from, to, t, payoff}) => {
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
					{payoff}
				</div>
				<div style={{position: 'absolute', left: 0, right: 0, top: 700, display: 'flex', justifyContent: 'center', opacity: logo, transform: `translateY(${(1 - logo) * 10}px)`}}>
					<Img src={staticFile('logo-white-blue.png')} style={{width: 480}} />
				</div>
			</AbsoluteFill>
		</AbsoluteFill>
	);
};

// The closing question: lands on his last words and holds through the dissolve into the end card, with a slow blue
// pulse once it has settled (Miguel, Oct 30). `parts` = [lead, accent, rest]; the accent word renders in blue.
// Put it in a <Sequence from={at}> so frame 0 is its start.
export const Question: React.FC<{at: number; parts: [string, string, string]; size?: number}> = ({at, parts, size = 74}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const t = at + frame / fps;
	const q = pop(t, at + 0.25, 0.9);
	const beat = (0.5 + 0.5 * Math.sin((t - at - 1.2) * Math.PI * 1.2)) * prog(t, at + 0.6, 1.0, soft);
	const [lead, accent, rest] = parts;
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
				fontSize: size,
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

// Captions, calm version (Miguel, Oct 30: "make the captions cleaner and less pop uppy. its a little hard on the eyes for
// people with brain fog"). Kennedy's chunks are joined into longer lines (up to 32 characters, never across a pause),
// so the text changes about half as often. Sentence case, one steady white, a thin outline, no scale pop and no
// word-by-word highlight. A line fades in over ~0.15 s and holds until the next one. The words are Kennedy's track
// (copy/<slug>-captions.json, turned into src/ads/<slug>.captions.ts); only the grouping happens here.
export type CapLine = {text: string; s: number; e: number};
// A chunk opening on a capital (other than "I", "I'm", ...) starts a new sentence, so it never joins the line before.
const startsSentence = (w: string) => /^[A-Z]/.test(w) && !/^I(?:'|’|$)/.test(w);
export const captionLines = (captions: CapChunk[], maxChars = 33, maxDur = 3.2, gap = 0.28): CapLine[] => {
	const lines: CapLine[] = [];
	for (const c of captions) {
		const text = c.words.map((w) => w.w).join(' ');
		const s = c.words[0].s;
		const e = c.words[c.words.length - 1].e;
		const prev = lines[lines.length - 1];
		const joins = prev && !startsSentence(c.words[0].w) && !/[.?!]$/.test(prev.text);
		if (joins && s - prev.e < gap && prev.text.length + 1 + text.length <= maxChars && e - prev.s <= maxDur) {
			prev.text += ' ' + text;
			prev.e = e;
		} else {
			lines.push({text, s, e});
		}
	}
	return lines;
};

export const Captions: React.FC<{captions: CapChunk[]; y?: number}> = ({captions, y = CAP_Y}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const t = frame / fps;
	const lines = React.useMemo(() => captionLines(captions), [captions]);
	// --props='{"hideCaptions":true}' renders a clean picture, so another layout can draw the same lines elsewhere
	// (the 9:16 and 4:5 cold pilots put them under the square, off Miguel's face: 09-cold-avatar-mechanism-pilots).
	if ((getInputProps() as {hideCaptions?: boolean}).hideCaptions) return null;
	const i = lines.findIndex((l, k) => {
		const next = lines[k + 1];
		const end = next && next.s - l.e < 0.8 ? next.s - 0.02 : l.e + 0.4;
		return t >= l.s - 0.05 && t < end;
	});
	if (i < 0) return null;
	const line = lines[i];
	// the first line is fully there on frame 0, which is also the thumbnail
	const p = line.s < 0.1 ? 1 : interpolate(t, [line.s - 0.05, line.s + 0.12], [0, 1], clamp);
	return (
		<div
			style={{
				position: 'absolute',
				left: 80,
				right: 80,
				top: y,
				transform: 'translateY(-50%)',
				opacity: p,
				textAlign: 'center',
				fontFamily: FONT,
				fontWeight: 700,
				fontSize: 46,
				lineHeight: 1.4,
				color: C.white,
				whiteSpace: 'nowrap',
			}}
		>
			{/* GLOBAL (Miguel, Dec 17 2026): a dark box behind the words, no outline on the letters */}
			<span style={CAPTION_BOX}>{line.text}</span>
		</div>
	);
};

// Small print in the bottom-right corner (e.g. Kennedy's "Individual results vary."). Put it in a <Sequence>.
export const SmallPrint: React.FC<{text: string}> = ({text}) => {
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
			{text}
		</div>
	);
};

// Miguel, Oct 30: "it ends too abruptly", so the end card fades to black instead of cutting.
export const FadeOut: React.FC<{seconds?: number}> = ({seconds = 1.2}) => {
	const frame = useCurrentFrame();
	const {fps, durationInFrames} = useVideoConfig();
	const o = interpolate(frame, [durationInFrames - Math.round(seconds * fps), durationInFrames - 1], [0, 1], {...clamp, easing: soft});
	return <AbsoluteFill style={{backgroundColor: '#000', opacity: o}} />;
};

// The standard overlay stack: captions, small print from `printFrom`, the question from `questionAt`, the fade.
export const CloseOverlays: React.FC<{
	end: number;
	captions: CapChunk[];
	question: [string, string, string];
	questionAt: number;
	printText?: string;
	printFrom?: number;
}> = ({end, captions, question, questionAt, printText, printFrom = 0}) => {
	const {fps} = useVideoConfig();
	const total = Math.round(end * fps);
	const at = (s: number) => Math.round(s * fps);
	return (
		<>
			<Captions captions={captions} />
			{printText ? (
				<Sequence from={at(printFrom)} durationInFrames={total - at(printFrom)}>
					<SmallPrint text={printText} />
				</Sequence>
			) : null}
			<Sequence from={at(questionAt)} durationInFrames={total - at(questionAt)}>
				<Question at={questionAt} parts={question} />
			</Sequence>
			<FadeOut />
		</>
	);
};
