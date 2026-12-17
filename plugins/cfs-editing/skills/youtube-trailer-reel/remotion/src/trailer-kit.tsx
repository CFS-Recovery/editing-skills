import React from 'react';
import {AbsoluteFill, Audio, Freeze, Img, interpolate, OffthreadVideo, Sequence, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, CAPTION_BOX, FONT, M, prog, soft} from './brand';
import {partial, useT} from './primitives';
import {HOOK_TEXT_S, MixedHeading, focus} from './kit';

// Trailer kit: 1-minute vertical trailers cut from Miguel's long-form YouTube videos, no B-roll.
// The source is the long-form's opening, 16:9 at 1920x1080 (public/<slug>/source.mp4), plus a 9:16 lanczos crop of it for the
// full-screen opening (public/<slug>/vertical.mp4, scripts/trailer/prep.py). Every stock B-roll stretch sits under a full
// graphic (KitFrame from kit.tsx). The audio is one pre-mixed file (his voice, untouched, plus the music bed), so the video
// always plays muted. Captions run under every scene from one track. Times are seconds in the source, as in kit.tsx.
// Miguel, Dec 3 (v2): the opening fills the screen with a slow push into his face; calm captions the whole way; the symptoms or
// diagnoses he lists are red bubbles; the CTA slide eases in and the end fades out, under 60 s in all.
// Colours: CFS blue on #0D0D0D; amber marks "the new thing"; red (#E20D0D) only for the bad things he lists.

export type Scene = React.FC<{from: number; to: number}>;
// push: seconds of a push-in transition into this scene (zoom, blur and a soft blue flare) instead of the 0.8 s dissolve.
export type TrailerSegment = {src: [number, number]; scene: Scene; push?: number};
export type Word = {w: string; s: number; e: number};

const GRID_LINE = 'rgba(233,236,239,0.05)';
const TRACK = '#2A3038';
const IDLE = '#5A6270';
export const AMBER = '#F59E0B';
export const RED = '#E20D0D';
export const CAPTION_BOTTOM = 1450; // captions sit on this line, the same spot in every scene; scene content stays above y 1300
const blueGlow = (a = 0.55, px = 28) => `0 0 ${px}px rgba(0,162,254,${a})`;
const outline = (px: number, c = 'rgba(13,13,13,0.95)') =>
	[[1, 0], [-1, 0], [0, 1], [0, -1], [0.7, 0.7], [-0.7, 0.7], [0.7, -0.7], [-0.7, -0.7]].map(([x, y]) => `${x * px}px ${y * px}px 0 ${c}`).join(', ');

// ---------- backdrop (same as kit.tsx's, which isn't exported) ----------
export const TBackdrop: React.FC<{t: number; from: number; to: number; glowY?: number}> = ({t, from, to, glowY = 46}) => {
	const gx = interpolate(t, [from, to], [38, 62], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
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

// ---------- captions: calm phrase subtitles, one track for the whole video ----------
// Miguel, Dec 3: our viewers have brain fog, headaches and light sensitivity, so captions stay plain (.claude/rules/captions.md).
// One phrase at a time, sentence case, plain off-white, no word highlight, no colour change, no pop or movement. Phrases
// follow his clauses (full stops, and commas once a clause has 3 words). A clause over 9 words or 52 characters splits at
// the most natural point near its middle (after a comma, else before "and", "or", "with" and the like), never leaving
// under 3 words on a side. A phrase holds through pauses under 1 s so nothing blinks, and fades softly (opacity only) only
// around a longer silence. Bottom-anchored at y 1450: one or two lines, inside the safe zone (scene content stays above 1300).
export type Phrase = {text: string; s: number; e: number};
const BREAK_HIGH = new Set(['and', 'but', 'or', 'which', 'that', 'with', 'because', 'so', 'then', 'when', 'while']);
const BREAK_MID = new Set(['to', 'for', 'on', 'in', 'about', 'after', 'from', 'into', 'at', 'by']);
const breakScore = (ws: Word[], i: number) => {
	if (/[,;:]$/.test(ws[i - 1].w)) return 3;
	const w = ws[i].w.toLowerCase().replace(/[^a-z']/g, '');
	return BREAK_HIGH.has(w) ? 2 : BREAK_MID.has(w) ? 1 : 0;
};
const charsOf = (ws: Word[]) => ws.reduce((n, x) => n + x.w.length + 1, -1);
const splitClause = (ws: Word[], maxWords: number, maxChars: number): Word[][] => {
	if ((ws.length <= maxWords && charsOf(ws) <= maxChars) || ws.length < 6) return [ws];
	const n = Math.max(2, Math.ceil(ws.length / maxWords), Math.ceil(charsOf(ws) / maxChars));
	const cuts: number[] = [];
	let prev = 0;
	for (let k = 1; k < n; k++) {
		const target = Math.round((k * ws.length) / n);
		let best = -1;
		let bestScore = -Infinity;
		for (let i = Math.max(prev + 3, target - 3); i <= Math.min(ws.length - 3, target + 3); i++) {
			const sc = breakScore(ws, i) * 10 - Math.abs(i - target);
			if (sc > bestScore) [best, bestScore] = [i, sc];
		}
		if (best > 0) {
			cuts.push(best);
			prev = best;
		}
	}
	return [0, ...cuts].map((c, j) => ws.slice(c, cuts[j] ?? ws.length));
};
export const phrases = (words: Word[], maxWords = 9, maxChars = 52): Phrase[] => {
	const clauses: Word[][] = [];
	let cur: Word[] = [];
	for (const w of words) {
		cur.push(w);
		if (/[.?!]$/.test(w.w) || (/[,;:]$/.test(w.w) && cur.length >= 3)) {
			clauses.push(cur);
			cur = [];
		}
	}
	if (cur.length) clauses.push(cur);
	const groups = clauses.flatMap((c) => splitClause(c, maxWords, maxChars));
	return groups.map((g, i) => {
		const last = g[g.length - 1].e;
		const next = groups[i + 1]?.[0].s;
		return {text: g.map((w) => w.w).join(' '), s: g[0].s, e: next !== undefined && next - last < 1.0 ? next : last + 0.5};
	});
};

// list: optional phrases worked out by the caller (same look and timing rules), for a clause the splitter can't break well.
export const CaptionTrack: React.FC<{words: Word[]; bottom?: number; size?: number; list?: Phrase[]}> = ({words, bottom = CAPTION_BOTTOM, size = 50, list: given}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const t = frame / fps;
	const list = React.useMemo(() => given ?? phrases(words), [words, given]);
	const i = list.findIndex((p) => t >= p.s - 0.05 && t < p.e);
	if (i < 0) return null;
	const p = list[i];
	const fadeIn = i === 0 || list[i - 1].e < p.s - 0.05 ? prog(t, p.s - 0.05, 0.25, soft) : 1;
	const fadeOut = list[i + 1] && list[i + 1].s <= p.e ? 1 : 1 - prog(t, p.e - 0.25, 0.25, soft);
	return (
		<div style={{position: 'absolute', left: 110, right: 110, top: 0, height: bottom, display: 'flex', alignItems: 'flex-end', justifyContent: 'center'}}>
			<div
				style={{
					textAlign: 'center',
					textWrap: 'balance',
					fontFamily: FONT,
					fontWeight: 700,
					fontSize: size,
					lineHeight: 1.4,
					color: C.white,
					opacity: fadeIn * fadeOut,
				}}
			>
				<span style={CAPTION_BOX}>{p.text}</span>
			</div>
		</div>
	);
};

// ---------- the timeline ----------
const Enter: React.FC<{frames: number; push: boolean; children: React.ReactNode}> = ({frames, push, children}) => {
	const frame = useCurrentFrame();
	const p = interpolate(frame, [0, frames], [0, 1], {extrapolateRight: 'clamp', easing: soft});
	if (!push) return <AbsoluteFill style={{opacity: p}}>{children}</AbsoluteFill>;
	const flare = Math.sin(Math.PI * p);
	return (
		<AbsoluteFill>
			<AbsoluteFill style={{opacity: p, transform: `scale(${1.06 - 0.06 * p})`, filter: p < 1 ? `blur(${(1 - p) * 14}px)` : undefined}}>{children}</AbsoluteFill>
			{flare > 0.01 ? <AbsoluteFill style={{background: `radial-gradient(circle at 50% 45%, rgba(4,190,250,${0.22 * flare}) 0%, rgba(0,162,254,${0.08 * flare}) 35%, rgba(0,0,0,0) 70%)`}} /> : null}
		</AbsoluteFill>
	);
};
// The outgoing scene of a push transition keeps playing, zooming in and blurring as the next one covers it.
const PushOut: React.FC<{start: number; frames: number; children: React.ReactNode}> = ({start, frames, children}) => {
	const frame = useCurrentFrame();
	if (!frames) return <>{children}</>;
	const p = interpolate(frame, [start, start + frames], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: soft});
	return <AbsoluteFill style={{transform: `scale(${1 + 0.08 * p})`, filter: p > 0 ? `blur(${p * 10}px)` : undefined}}>{children}</AbsoluteFill>;
};
export const trailerFrames = (segments: TrailerSegment[], fps: number) => Math.round(segments[segments.length - 1].src[1] * fps);

// The small CFS Recovery logo at the top centre, the whole way through (the old trailers had it burned in at the same spot).
const TopLogo: React.FC = () => <Img src={staticFile('logo-white-blue.png')} style={{position: 'absolute', left: 540 - 100, top: 36, width: 200, opacity: 0.9}} />;

// fadeOut: the picture fades to black over the last seconds, inside the music's own fade (audio.py fades over 1.8 s).
export const TrailerEdit: React.FC<{audio: string; segments: TrailerSegment[]; words?: Word[]; fadeOut?: number; logo?: boolean}> = ({
	audio,
	segments,
	words,
	fadeOut = 1.4,
	logo = true,
}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const xf = Math.round(M.xfade * fps);
	const inFrames = (s?: TrailerSegment) => (s ? (s.push ? Math.round(s.push * fps) : xf) : 0);
	const endF = trailerFrames(segments, fps);
	const black = interpolate(frame, [endF - Math.round(fadeOut * fps), endF - 1], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: soft});
	return (
		<AbsoluteFill style={{backgroundColor: C.bg}}>
			<Audio src={staticFile(audio)} />
			{segments.map((seg, i) => {
				const S = seg.scene;
				const f0 = Math.round(seg.src[0] * fps);
				const f1 = Math.round(seg.src[1] * fps);
				const next = segments[i + 1];
				const outF = inFrames(next);
				const body = (
					<PushOut start={f1 - f0} frames={next?.push ? outF : 0}>
						<S from={f0 / fps} to={f1 / fps} />
					</PushOut>
				);
				return (
					<Sequence key={i} from={f0} durationInFrames={f1 - f0 + outF}>
						{f0 === 0 ? (
							body // frame 0 is the thumbnail: fully on, no fade
						) : (
							<Enter frames={inFrames(seg)} push={Boolean(seg.push)}>
								{body}
							</Enter>
						)}
					</Sequence>
				);
			})}
			{words ? <CaptionTrack words={words} /> : null}
			{logo ? <TopLogo /> : null}
			{black > 0 ? <AbsoluteFill style={{background: '#000', opacity: black}} /> : null}
		</AbsoluteFill>
	);
};

// ---------- a window onto the 16:9 source at native size ----------
// Source pixel (x0, y0) sits at the window's top-left. The clip holds its last frame through the transition into the next
// scene, so the stock B-roll that follows in the source never shows inside the window.
export const SourceWindow: React.FC<{src: string; from: number; to: number; x0: number; y0: number; w: number; h: number; style?: React.CSSProperties}> = ({
	src,
	from,
	to,
	x0,
	y0,
	w,
	h,
	style,
}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const last = Math.round((to - from) * fps) - 1;
	return (
		<div style={{position: 'absolute', width: w, height: h, overflow: 'hidden', background: '#000', ...style}}>
			<Freeze frame={last} active={frame >= last}>
				<OffthreadVideo src={staticFile(src)} startFrom={Math.round(from * fps)} muted style={{position: 'absolute', left: -x0, top: -y0, width: 1920, height: 1080}} />
			</Freeze>
		</div>
	);
};

// ---------- hook: his clip fills the screen, a slow push into his face, the headline on top for the first 3.5 s ----------
// vertical: public/<slug>/vertical.mp4 (9:16, 1080x1920). The picture sits `drop` px low so his head starts under the
// headline; a blurred, darkened copy fills the strip above and the seam is feathered. eyeY: his eye line in vertical.mp4
// (source row x 1.778; default 640). The push runs from 1.0 to `zoom` across the whole hook, centred on his eyes.
export const trailerHook = (cfg: {vertical: string; lead: string; accent: string; drop?: number; eyeY?: number; zoom?: number}) => {
	const Hook: Scene = ({from, to}) => {
		const t = useT(from);
		const frame = useCurrentFrame();
		const {fps} = useVideoConfig();
		const last = Math.round((to - from) * fps) - 1;
		const drop = cfg.drop ?? 150;
		const eye = (cfg.eyeY ?? 640) + drop;
		const z = interpolate(t, [from, to + M.xfade], [1, cfg.zoom ?? 1.18], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
		const titleO = 1 - prog(t, HOOK_TEXT_S - 0.25, 0.4, soft);
		const clip = (style: React.CSSProperties) => (
			<Freeze frame={last} active={frame >= last}>
				<OffthreadVideo src={staticFile(cfg.vertical)} startFrom={Math.round(from * fps)} muted style={{position: 'absolute', ...style}} />
			</Freeze>
		);
		const feather = 'linear-gradient(to bottom, transparent 0px, black 140px)';
		const words = [...cfg.lead.split(' ').map((w) => ({w, acc: false})), ...cfg.accent.split(' ').map((w) => ({w, acc: true}))];
		return (
			<AbsoluteFill style={{background: '#000', overflow: 'hidden'}}>
				<AbsoluteFill style={{transform: `scale(${z})`, transformOrigin: `540px ${eye}px`}}>
					{clip({left: -162, top: -288, width: 1404, height: 2496, filter: 'blur(40px) brightness(0.4)'})}
					<div style={{position: 'absolute', left: 0, top: drop, width: 1080, height: 1920, WebkitMaskImage: feather, maskImage: feather}}>{clip({left: 0, top: 0, width: 1080, height: 1920})}</div>
				</AbsoluteFill>
				<AbsoluteFill style={{background: 'linear-gradient(to bottom, rgba(0,0,0,0.7) 0px, rgba(0,0,0,0.35) 380px, rgba(0,0,0,0) 600px)'}} />
				<AbsoluteFill style={{background: 'linear-gradient(to top, rgba(0,0,0,0.45) 0px, rgba(0,0,0,0) 700px)'}} />
				{titleO > 0 ? (
					<div style={{position: 'absolute', left: 60, right: 60, top: 236, height: 180, display: 'flex', flexWrap: 'wrap', alignItems: 'center', alignContent: 'center', justifyContent: 'center', columnGap: 18, textAlign: 'center', fontFamily: FONT, opacity: titleO}}>
						{words.map(({w, acc}, i) => (
							<span key={i} style={{fontWeight: 900, fontSize: acc ? 84 : 70, lineHeight: 1.05, color: acc ? C.blue : C.white, textTransform: 'uppercase', letterSpacing: '-0.01em', textShadow: acc ? `${blueGlow(0.55, 26)}, ${outline(4)}` : `${outline(4)}, 0 4px 18px rgba(0,0,0,0.6)`}}>
								{w}
							</span>
						))}
					</div>
				) : null}
			</AbsoluteFill>
		);
	};
	return Hook;
};

// ---------- split: him on top at native size, a graphic panel below (children use panel coordinates, 1080 x 1100) ----------
// Panel y 0 is frame y 820. Keep panel content above panel y 480 (frame 1300): the caption line sits under it.
export const SPLIT_Y = 820;
export const TrailerSplit: React.FC<{from: number; to: number; src: string; lead: string; accent: string; cx?: number; y0?: number; children: React.ReactNode}> = ({
	from,
	to,
	src,
	lead,
	accent,
	cx = 965,
	y0 = 130,
	children,
}) => {
	const t = useT(from);
	const line = prog(t, from, M.panel, soft);
	return (
		<AbsoluteFill style={{backgroundColor: '#000'}}>
			<SourceWindow src={src} from={from} to={to} x0={cx - 540} y0={y0} w={1080} h={SPLIT_Y} style={{left: 0, top: 0}} />
			<div style={{position: 'absolute', left: 0, top: SPLIT_Y, width: 1080, height: 1920 - SPLIT_Y, overflow: 'hidden'}}>
				<TBackdrop t={t} from={from} to={to} glowY={40} />
				<div style={{position: 'absolute', left: 540 - 540 * line, top: 0, width: 1080 * line, height: 4, background: C.blue, boxShadow: blueGlow(0.9, 24)}} />
				<MixedHeading t={t} at={from + 0.3} lead={lead} accent={accent} y={60} size={50} />
				{children}
			</div>
		</AbsoluteFill>
	);
};

// ---------- progress line + a card that drops onto it (life moving forward, then "a new diagnosis") ----------
const RISE = 'M 140 1200 C 380 1180, 500 1030, 620 910 S 840 630, 960 570';
export const ProgressDrop: React.FC<{t: number; from: number; line: string; card: string; cardAt: number}> = ({t, from, line, card, cardAt}) => {
	// The line is already part-drawn when the scene cuts in (the progress so far) and finishes slowly.
	const draw = 0.55 + 0.45 * prog(t, from, 1.8, soft);
	const p = partial(RISE, draw);
	const labelP = prog(t, from + 0.2, M.fade);
	const c = prog(t, cardAt - M.lead, M.fade, soft);
	return (
		<AbsoluteFill>
			<svg width={1080} height={1920} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
				<path d={RISE} fill="none" stroke={TRACK} strokeWidth={10} strokeLinecap="round" />
				<path d={RISE} fill="none" stroke={C.blue} strokeWidth={10} strokeLinecap="round" strokeDasharray={p.strokeDasharray} strokeDashoffset={p.strokeDashoffset} style={{filter: `drop-shadow(0 0 12px ${C.blue})`}} />
				<circle cx={140} cy={1200} r={16} fill={C.blue} />
			</svg>
			<div style={{position: 'absolute', right: 130, top: 470, fontFamily: FONT, fontWeight: 800, fontSize: 46, color: C.blue, textShadow: blueGlow(0.45, 20), opacity: labelP, filter: `blur(${(1 - labelP) * 10}px)`}}>{line}</div>
			{c > 0 ? (
				<div
					style={{
						position: 'absolute',
						left: 600 - 260,
						width: 520,
						top: 750 - (1 - c) * 160,
						height: 130,
						borderRadius: 22,
						border: `4px solid ${AMBER}`,
						background: '#14161A',
						boxShadow: `0 0 ${30 * c}px rgba(245,158,11,${0.35 * c}), 0 24px 60px rgba(0,0,0,0.6)`,
						opacity: c,
						display: 'flex',
						alignItems: 'center',
						justifyContent: 'center',
						gap: 22,
						fontFamily: FONT,
						fontWeight: 800,
						fontSize: 48,
						color: C.white,
					}}
				>
					<svg width={44} height={54} viewBox="0 0 44 54">
						<path d="M 4 4 H 28 L 40 16 V 50 H 4 Z" fill="none" stroke={AMBER} strokeWidth={4} strokeLinejoin="round" />
						<path d="M 12 26 H 32 M 12 35 H 32 M 12 44 H 24" stroke={AMBER} strokeWidth={4} strokeLinecap="round" />
					</svg>
					{card}
				</div>
			) : null}
		</AbsoluteFill>
	);
};

// ---------- pills that come into focus one at a time and stay; tone 'red' for the symptoms or diagnoses he lists ----------
export const FocusPills: React.FC<{t: number; from: number; items: {at: number; label: string}[]; y0: number; gap?: number; tone?: 'blue' | 'red'}> = ({
	t,
	from,
	items,
	y0,
	gap = 105,
	tone = 'blue',
}) => {
	const base = prog(t, from, 1.2);
	const col = tone === 'red' ? RED : C.blue;
	const rgb = tone === 'red' ? '226,13,13' : '0,162,254';
	return (
		<AbsoluteFill style={{opacity: base}}>
			{items.map((it, i) => {
				const f = focus(t, it.at);
				return (
					<div key={i} style={{position: 'absolute', left: 0, right: 0, top: y0 + i * gap, display: 'flex', justifyContent: 'center'}}>
						<div
							style={{
								display: 'flex',
								alignItems: 'center',
								gap: 20,
								padding: '18px 40px',
								borderRadius: 60,
								border: `3px solid ${f.on > 0.05 ? col : IDLE}`,
								background: `rgba(${rgb},${0.2 * f.on})`,
								boxShadow: f.on > 0.05 ? `0 0 ${22 * f.on}px rgba(${rgb},${0.45 * f.on})` : 'none',
								opacity: f.opacity,
								filter: `blur(${f.blur}px)`,
								fontFamily: FONT,
								fontWeight: 700,
								fontSize: 44,
								color: C.white,
							}}
						>
							<div style={{width: 16, height: 16, borderRadius: 8, background: f.on > 0.05 ? col : IDLE}} />
							{it.label}
						</div>
					</div>
				);
			})}
		</AbsoluteFill>
	);
};

// ---------- a stack: the new thing (amber) lowers and settles on top of the base ----------
export const LayerStack: React.FC<{t: number; from: number; top: string; base: string; names: string; topAt: number; layerAt: number; baseAt: number; namesAt: number; baseY?: number}> = ({
	t,
	from,
	top,
	base,
	names,
	topAt,
	layerAt,
	baseAt,
	namesAt,
	baseY = 918,
}) => {
	const enter = prog(t, from, 1.2);
	const ft = focus(t, topAt);
	const fb = focus(t, baseAt);
	const fn = focus(t, namesAt);
	const drop = prog(t, layerAt - M.lead, 2.4, soft);
	const settle = baseY - 20 - 150;
	const topY = settle - 248 + 248 * drop;
	return (
		<AbsoluteFill style={{opacity: enter}}>
			<div style={{position: 'absolute', left: 260, width: 560, top: baseY - 26, height: 26, borderRadius: '50%', background: 'rgba(0,0,0,0.55)', filter: 'blur(14px)', opacity: drop}} />
			<div
				style={{
					position: 'absolute',
					left: 150,
					width: 780,
					top: baseY,
					height: 200,
					borderRadius: 26,
					border: `4px solid ${fb.on > 0.05 ? C.blue : IDLE}`,
					background: `rgba(0,162,254,${0.06 + 0.12 * fb.on})`,
					boxShadow: fb.on > 0.05 ? blueGlow(0.35 * fb.on, 30) : 'none',
					display: 'flex',
					alignItems: 'center',
					justifyContent: 'center',
					fontFamily: FONT,
					fontWeight: 800,
					fontSize: 52,
					color: C.white,
					opacity: fb.opacity,
					filter: `blur(${fb.blur}px)`,
				}}
			>
				{base}
			</div>
			<div style={{position: 'absolute', left: 90, right: 90, top: baseY + 236, textAlign: 'center', fontFamily: FONT, fontWeight: 700, fontSize: 42, color: C.lightGray, opacity: fn.opacity, filter: `blur(${fn.blur}px)`}}>{names}</div>
			<div
				style={{
					position: 'absolute',
					left: 240,
					width: 600,
					top: topY,
					height: 150,
					borderRadius: 24,
					border: `4px solid ${ft.on > 0.05 ? AMBER : IDLE}`,
					background: '#14161A',
					boxShadow: ft.on > 0.05 ? `0 0 ${28 * ft.on}px rgba(245,158,11,${0.3 * ft.on}), 0 20px 50px rgba(0,0,0,0.6)` : 'none',
					display: 'flex',
					alignItems: 'center',
					justifyContent: 'center',
					fontFamily: FONT,
					fontWeight: 800,
					fontSize: 48,
					color: C.white,
					opacity: ft.opacity,
					filter: `blur(${ft.blur}px)`,
				}}
			>
				{top}
			</div>
		</AbsoluteFill>
	);
};

// ---------- a fork: one point splits into two boxes, one per side of a question (panel coordinates) ----------
export const Fork: React.FC<{t: number; from: number; left: string; right: string; leftAt: number; rightAt: number; y0?: number}> = ({t, from, left, right, leftAt, rightAt, y0 = 160}) => {
	const enter = prog(t, from, 1.2);
	const BOX_Y = y0 + 190;
	const paths = [
		{d: `M 540 ${y0} C 540 ${y0 + 110}, 300 ${y0 + 80}, 300 ${BOX_Y}`, at: leftAt, label: left, cx: 300},
		{d: `M 540 ${y0} C 540 ${y0 + 110}, 780 ${y0 + 80}, 780 ${BOX_Y}`, at: rightAt, label: right, cx: 780},
	];
	return (
		<AbsoluteFill style={{opacity: enter}}>
			<svg width={1080} height={1100} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
				{paths.map((p, i) => {
					const dp = partial(p.d, prog(t, p.at - M.lead, M.arrow, soft));
					return (
						<g key={i}>
							<path d={p.d} fill="none" stroke={TRACK} strokeWidth={6} strokeLinecap="round" />
							<path d={p.d} fill="none" stroke={C.blue} strokeWidth={6} strokeLinecap="round" strokeDasharray={dp.strokeDasharray} strokeDashoffset={dp.strokeDashoffset} />
						</g>
					);
				})}
				<circle cx={540} cy={y0} r={18} fill={C.blue} style={{filter: `drop-shadow(0 0 10px ${C.blue})`}} />
			</svg>
			{paths.map((p, i) => {
				const f = focus(t, p.at);
				return (
					<div
						key={i}
						style={{
							position: 'absolute',
							left: p.cx - 190,
							width: 380,
							top: BOX_Y,
							height: 130,
							borderRadius: 22,
							border: `3px solid ${f.on > 0.05 ? C.blue : IDLE}`,
							background: `rgba(0,162,254,${0.14 * f.on})`,
							boxShadow: f.on > 0.05 ? blueGlow(0.35 * f.on, 22) : 'none',
							display: 'flex',
							alignItems: 'center',
							justifyContent: 'center',
							textAlign: 'center',
							padding: '0 24px',
							fontFamily: FONT,
							fontWeight: 800,
							fontSize: 42,
							lineHeight: 1.1,
							color: C.white,
							opacity: f.opacity,
							filter: `blur(${f.blur}px)`,
						}}
					>
						{p.label}
					</div>
				);
			})}
		</AbsoluteFill>
	);
};

// ---------- a wall laid one brick at a time, bottom row first; lines above come into focus (kit BrickWall, moved up for captions) ----------
export const Wall: React.FC<{t: number; from: number; layFrom: number; layTo: number; lines: {at: number; label: string}[]; bottom?: number; linesY?: number}> = ({
	t,
	from,
	layFrom,
	layTo,
	lines,
	bottom = 1260,
	linesY = 500,
}) => {
	const base = prog(t, from, 1.2);
	const X0 = 150;
	const W = 780;
	const ROWS = 5;
	const COLS = 4;
	const BH = 76;
	const GAP = 12;
	const bw = (W - GAP * (COLS - 1)) / COLS;
	const bricks: {x: number; y: number; w: number}[] = [];
	for (let r = 0; r < ROWS; r++) {
		const y = bottom - (r + 1) * BH - r * GAP;
		if (r % 2 === 0) {
			for (let c = 0; c < COLS; c++) bricks.push({x: X0 + c * (bw + GAP), y, w: bw});
		} else {
			const half = (bw - GAP) / 2;
			bricks.push({x: X0, y, w: half});
			for (let c = 0; c < COLS - 1; c++) bricks.push({x: X0 + half + GAP + c * (bw + GAP), y, w: bw});
			bricks.push({x: X0 + W - half, y, w: half});
		}
	}
	const step = (layTo - layFrom - 1.6) / (bricks.length - 1);
	const groundP = prog(t, from + 0.4, M.fade);
	return (
		<AbsoluteFill style={{opacity: base}}>
			<svg width={1080} height={1920} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
				<line x1={X0 - 60} x2={X0 + W + 60} y1={bottom + 14} y2={bottom + 14} stroke={IDLE} strokeWidth={4} strokeLinecap="round" opacity={groundP} />
				{bricks.map((b, i) => (
					<rect key={`g${i}`} x={b.x} y={b.y} width={b.w} height={BH} rx={8} fill="none" stroke={TRACK} strokeWidth={2} strokeDasharray="8 8" opacity={0.6 * groundP} />
				))}
				{bricks.map((b, i) => {
					const at = layFrom + i * step;
					const p = prog(t, at, 1.6, soft);
					if (p <= 0) return null;
					const fresh = 1 - prog(t, at + 1.6, 2.2);
					return (
						<rect
							key={i}
							x={b.x}
							y={b.y - (1 - p) * 46}
							width={b.w}
							height={BH}
							rx={8}
							fill={`rgba(0,162,254,${0.1 + 0.55 * fresh})`}
							stroke={C.blue}
							strokeWidth={3}
							opacity={p}
							style={fresh > 0.05 ? {filter: `drop-shadow(0 0 ${14 * fresh}px ${C.blue})`} : undefined}
						/>
					);
				})}
			</svg>
			{lines.map((l, i) => {
				const f = focus(t, l.at, lines[i + 1]?.at);
				const live = f.on > 0.5 && f.past < 0.5;
				return (
					<div
						key={i}
						style={{
							position: 'absolute',
							left: 80,
							right: 80,
							top: linesY + i * 82,
							textAlign: 'center',
							fontFamily: FONT,
							fontWeight: 800,
							fontSize: 50,
							color: live ? C.blue : C.white,
							textShadow: live ? blueGlow(0.45 * (1 - f.past), 22) : 'none',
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
};

// ---------- two lanes side by side: chips light along the top lane, a blue line draws along the bottom one and keeps going ----------
export const TwoLanes: React.FC<{
	t: number;
	from: number;
	laneA: {at: number; title: string; subAt: number; sub: string; chips: {at: number; label: string}[]};
	laneB: {at: number; title: string; tag: string};
	togetherAt: number; // both lanes glow and a bracket joins them ("right alongside it")
}> = ({t, from, laneA, laneB, togetherAt}) => {
	const enter = prog(t, from, 1.2);
	const X0 = 110;
	const X1 = 950;
	const AY = 720;
	const BY = 1090;
	const fa = focus(t, laneA.at);
	const fs = focus(t, laneA.subAt);
	const fb = focus(t, laneB.at);
	const lineB = prog(t, laneB.at - M.lead, M.draw, soft);
	const tog = prog(t, togetherAt - M.lead, M.fade, soft);
	const chipX = [230, 530, 830];
	// a pulse that keeps travelling along lane B once it's drawn ("keeps on going")
	const el = t - (laneB.at - M.lead + M.draw);
	const pulseX = el > 0 ? X0 + ((el / 2.6) % 1) * (X1 - X0) : -100;
	const mid = (AY + BY) / 2;
	const half = ((BY - AY) / 2) * tog;
	const title = (text: string, f: {opacity: number; blur: number}, y: number, size = 50, color: string = C.white, weight = 800) => (
		<div style={{position: 'absolute', left: X0, right: 130, top: y, fontFamily: FONT, fontWeight: weight, fontSize: size, color, opacity: f.opacity, filter: `blur(${f.blur}px)`}}>{text}</div>
	);
	return (
		<AbsoluteFill style={{opacity: enter}}>
			{title(laneA.title, fa, 500)}
			{title(laneA.sub, fs, 566, 38, C.lightGray, 600)}
			{title(laneB.title, fb, 960)}
			<svg width={1080} height={1920} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
				<line x1={X0} x2={X1} y1={AY} y2={AY} stroke={tog > 0.02 ? C.blue : TRACK} strokeOpacity={tog > 0.02 ? 0.35 + 0.65 * tog : 1} strokeWidth={8} strokeLinecap="round" style={tog > 0.05 ? {filter: `drop-shadow(0 0 ${12 * tog}px ${C.blue})`} : undefined} />
				<line x1={X0} x2={X1} y1={BY} y2={BY} stroke={TRACK} strokeWidth={8} strokeLinecap="round" />
				<line x1={X0} x2={X0 + (X1 - X0) * lineB} y1={BY} y2={BY} stroke={C.blue} strokeWidth={8} strokeLinecap="round" style={{filter: `drop-shadow(0 0 ${10 + 8 * tog}px ${C.blue})`}} />
				{lineB > 0.98 ? <path d={`M ${X1 - 6} ${BY - 20} L ${X1 + 18} ${BY} L ${X1 - 6} ${BY + 20}`} fill="none" stroke={C.blue} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" /> : null}
				{el > 0 ? <circle cx={pulseX} cy={BY} r={13} fill={C.white} opacity={0.85} style={{filter: `drop-shadow(0 0 10px ${C.blue})`}} /> : null}
				{tog > 0.01 ? (
					<path
						d={`M ${X0 - 10} ${mid - half} L ${X0 - 50} ${mid - half} L ${X0 - 50} ${mid + half} L ${X0 - 10} ${mid + half}`}
						fill="none"
						stroke={C.blue}
						strokeWidth={5}
						strokeLinecap="round"
						strokeLinejoin="round"
						opacity={0.4 + 0.6 * tog}
						style={{filter: `drop-shadow(0 0 ${10 * tog}px ${C.blue})`}}
					/>
				) : null}
			</svg>
			{laneA.chips.map((c, i) => {
				const f = focus(t, c.at);
				return (
					<div
						key={i}
						style={{
							position: 'absolute',
							left: chipX[i] - 130,
							width: 260,
							top: AY - 42,
							height: 84,
							borderRadius: 42,
							border: `3px solid ${f.on > 0.05 ? C.blue : IDLE}`,
							background: f.on > 0.05 ? `rgba(18,32,46,${0.6 + 0.4 * f.on})` : C.bg,
							boxShadow: f.on > 0.05 ? blueGlow(0.35 * f.on, 18) : 'none',
							display: 'flex',
							alignItems: 'center',
							justifyContent: 'center',
							fontFamily: FONT,
							fontWeight: 700,
							fontSize: 36,
							color: C.white,
							opacity: f.opacity,
							filter: `blur(${f.blur}px)`,
						}}
					>
						{c.label}
					</div>
				);
			})}
			<div style={{position: 'absolute', right: 130, top: BY + 40, fontFamily: FONT, fontWeight: 800, fontSize: 44, color: C.blue, textShadow: blueGlow(0.45, 18), opacity: fb.opacity, filter: `blur(${fb.blur}px)`}}>{laneB.tag}</div>
		</AbsoluteFill>
	);
};

// ---------- an appointment card with a glowing question mark (the answer stays in the full video) ----------
export const QuestionCard: React.FC<{t: number; from: number; label: string; cy?: number}> = ({t, from, label, cy = 900}) => {
	const card = prog(t, from + 0.1, M.fade, soft);
	const q = prog(t, from + 1.0, M.fade, soft);
	const breathe = 1 + 0.03 * Math.sin((t - from) * 2.2);
	const W = 520;
	const H = 560;
	return (
		<AbsoluteFill>
			<div style={{position: 'absolute', left: 540 - W / 2, top: cy - H / 2 + (1 - card) * 30, width: W, height: H, borderRadius: 30, border: `4px solid ${C.blue}`, background: '#12161C', boxShadow: `${blueGlow(0.3 * card, 40)}, 0 30px 80px rgba(0,0,0,0.6)`, overflow: 'hidden', opacity: card}}>
				<div style={{height: 96, background: C.blue, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: FONT, fontWeight: 800, fontSize: 38, color: C.bg}}>{label}</div>
				<div style={{position: 'absolute', left: 0, right: 0, top: 96, bottom: 0, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
					<span style={{fontFamily: FONT, fontWeight: 900, fontSize: 300, lineHeight: 1, color: C.blue, textShadow: blueGlow(0.7, 50), opacity: q, transform: `scale(${(0.85 + 0.15 * q) * breathe})`, filter: `blur(${(1 - q) * 14}px)`}}>?</span>
				</div>
			</div>
			{[0, 1].map((i) => (
				<div key={i} style={{position: 'absolute', left: 540 - 120 + i * 210, top: cy - H / 2 - 26 + (1 - card) * 30, width: 30, height: 64, borderRadius: 15, background: '#1E242C', border: `4px solid ${C.blue}`, opacity: card}} />
			))}
		</AbsoluteFill>
	);
};

// ---------- the CTA slide: the YouTube thumbnail, big, then the comment-for-link CTA ----------
// The thumbnail is the long-form's own (red is allowed there: it's the YouTube asset). instant: it's already on the slide
// when the slide pushes in, and one light sweep crosses it at thumbAt; otherwise it settles in from thumbAt.
export const ThumbnailEnd: React.FC<{t: number; thumb: string; thumbAt: number; cta: string; ctaAt: number; ctaSub: string; subAt: number; instant?: boolean}> = ({
	t,
	thumb,
	thumbAt,
	cta,
	ctaAt,
	ctaSub,
	subAt,
	instant = false,
}) => {
	const p = instant ? 1 : prog(t, thumbAt, 1.6, soft);
	const sweep = prog(t, instant ? thumbAt : thumbAt + 1.6, 1.4, soft);
	const pill = prog(t, ctaAt, 1.4, soft);
	const pulse = pill >= 1 ? 1 + 0.018 * Math.sin((t - ctaAt - 1.4) * 3.2) : 1;
	const sub = prog(t, subAt, 1.4, soft);
	const W = 900;
	const H = Math.round((W * 9) / 16);
	const TOP = 500;
	return (
		<AbsoluteFill>
			{p > 0 ? (
				<div
					style={{
						position: 'absolute',
						left: 540 - W / 2,
						top: TOP + (1 - p) * 40,
						width: W,
						height: H,
						borderRadius: 22,
						overflow: 'hidden',
						border: `4px solid ${C.blue}`,
						boxShadow: `${blueGlow(0.5 * p, 50)}, 0 30px 90px rgba(0,0,0,0.65)`,
						opacity: p,
						transform: `scale(${0.92 + 0.08 * p})`,
						filter: p < 1 ? `blur(${(1 - p) * 12}px)` : undefined,
					}}
				>
					<Img src={staticFile(thumb)} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
					{sweep > 0 && sweep < 1 ? (
						<div style={{position: 'absolute', top: -100, bottom: -100, width: 220, left: -300 + (W + 600) * sweep, transform: 'rotate(18deg)', background: 'linear-gradient(90deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0.28) 50%, rgba(255,255,255,0) 100%)'}} />
					) : null}
				</div>
			) : null}
			{pill > 0 ? (
				<div style={{position: 'absolute', left: 0, right: 0, top: TOP + H + 80, display: 'flex', justifyContent: 'center', opacity: pill, transform: `translateY(${(1 - pill) * 20}px) scale(${pulse})`}}>
					<div style={{maxWidth: 860, padding: '22px 48px', borderRadius: 70, background: C.blue, boxShadow: blueGlow(0.6, 34), fontFamily: FONT, fontWeight: 900, fontSize: 52, color: C.bg, textTransform: 'uppercase', letterSpacing: '0.01em', whiteSpace: 'nowrap'}}>{cta}</div>
				</div>
			) : null}
			<div style={{position: 'absolute', left: 120, right: 120, top: TOP + H + 230, textAlign: 'center', textWrap: 'balance', fontFamily: FONT, fontWeight: 700, fontSize: 40, lineHeight: 1.25, color: C.lightGray, opacity: sub, filter: `blur(${(1 - sub) * 10}px)`}}>{ctaSub}</div>
		</AbsoluteFill>
	);
};
