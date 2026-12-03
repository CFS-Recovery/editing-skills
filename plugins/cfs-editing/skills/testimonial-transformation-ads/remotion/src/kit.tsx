import React from 'react';
import {AbsoluteFill, Freeze, Img, interpolate, OffthreadVideo, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, FONT, M, prog, soft} from './brand';
import {useT} from './primitives';

// v2 graphics kit (Miguel, Oct 25: "more variety, more creative, on screen longer", after Jeremy Haynes reels).
// Fewer, longer scenes that build one step at a time. Upcoming items sit on screen blurred and come into focus
// on their word, so every graphic reads as a whole while it fills in. CFS blue on #0D0D0D, Montserrat only.
// Times are seconds in the source video (same convention as primitives.tsx).

const GRID_LINE = 'rgba(233,236,239,0.05)';
const TRACK = '#2A3038';
const AMBER = '#F59E0B';
const blueGlow = (a = 0.55, px = 28) => `0 0 ${px}px rgba(0,162,254,${a})`;

// ---------- focus: future items blurred and faint, the current one sharp, past ones sharp but quieter ----------
export const focus = (t: number, at: number, nextAt?: number) => {
	const on = prog(t, at - M.lead, M.fade);
	const past = nextAt === undefined ? 0 : prog(t, nextAt - M.lead, M.dim);
	return {on, past, blur: (1 - on) * 10, opacity: 0.3 + 0.7 * on - 0.25 * past};
};

// Fade a whole element in with the frame (so blurred previews don't pop).
const enter = (t: number, from: number) => prog(t, from, 1.2);

// ---------- backdrop: faint grid fading out to the edges, a slow drifting blue glow ----------
const Backdrop: React.FC<{t: number; from: number; to: number; glowY?: number}> = ({t, from, to, glowY = 46}) => {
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

// ---------- heading: a plain lead-in and one big glowing accent word, centred ----------
export const MixedHeading: React.FC<{t: number; at: number; lead: string; accent: string; y: number; size?: number; instant?: boolean}> = ({
	t,
	at,
	lead,
	accent,
	y,
	size = 62,
	instant = false,
}) => {
	const a = instant ? 1 : prog(t, at - M.lead, M.heading);
	const b = instant ? 1 : prog(t, at - M.lead + 0.9, M.heading);
	return (
		<div
			style={{
				position: 'absolute',
				left: 60,
				right: 60,
				top: y,
				display: 'flex',
				flexWrap: 'wrap',
				justifyContent: 'center',
				alignItems: 'baseline',
				columnGap: 22,
				rowGap: 4,
				textAlign: 'center',
				fontFamily: FONT,
			}}
		>
			<span style={{fontWeight: 600, fontSize: size, color: C.white, letterSpacing: '-0.01em', opacity: a, filter: `blur(${(1 - a) * 12}px)`}}>
				{lead}
			</span>
			<span
				style={{
					fontWeight: 900,
					fontSize: size * 1.14,
					color: C.blue,
					textTransform: 'uppercase',
					letterSpacing: '0.01em',
					textShadow: blueGlow(0.55, 30),
					opacity: b,
					filter: `blur(${(1 - b) * 12}px)`,
				}}
			>
				{accent}
			</span>
		</div>
	);
};

// Small caption line under a graphic (sentence case, calm grey); enters on its word and stays.
export const Caption: React.FC<{t: number; at: number; text: string; y: number; size?: number; color?: string}> = ({t, at, text, y, size = 40, color = C.lightGray}) => {
	const p = prog(t, at - M.lead, M.fade);
	return (
		<div
			style={{
				position: 'absolute',
				left: 90,
				right: 90,
				top: y,
				textAlign: 'center',
				fontFamily: FONT,
				fontWeight: 700,
				fontSize: size,
				lineHeight: 1.25,
				color,
				textWrap: 'balance',
				opacity: p,
				filter: `blur(${(1 - p) * 10}px)`,
				transform: `translateY(${(1 - p) * M.rise}px)`,
			}}
		>
			{text}
		</div>
	);
};

// ---------- full-screen frame ----------
export const KitFrame: React.FC<{
	from: number;
	to: number;
	lead: string;
	accent: string;
	headingY?: number;
	glowY?: number;
	instantHeading?: boolean; // a scene that opens the video: the heading is the hook, fully visible from frame 0
	headingAt?: number; // source time the heading comes in, when the scene starts before the line it names (default: the scene's start)
	children: React.ReactNode;
}> = ({from, to, lead, accent, headingY = 300, glowY, instantHeading = false, headingAt, children}) => {
	const t = useT(from);
	const push = interpolate(t, [from, to], [1, 1.035], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
	return (
		<AbsoluteFill>
			<Backdrop t={t} from={from} to={to} glowY={glowY} />
			<AbsoluteFill style={{transform: `scale(${push})`}}>{children}</AbsoluteFill>
			<MixedHeading t={t} at={headingAt ?? from + 0.05} lead={lead} accent={accent} y={headingY} instant={instantHeading} />
		</AbsoluteFill>
	);
};

// ---------- split screen: speaker on top, v2 panel below (children use panel coordinates, 1080 x 1100) ----------
// The divider sits at y 820 (was 960, Oct 25) so the panel's content stays in the Reels safe zone (y 220 to 1470):
// panel y up to 650 is safe. The speaker window shows source rows shift+140..shift+960: the bottom of the old window,
// so his whole face down to the chin stays in (Miguel, Oct 25: the face was cut at the mouth), and it's a subset of the
// old window, so no burned-in caption that the old shift kept out can show.
export const SPLIT_Y = 820;
export const KitSplit: React.FC<{
	from: number;
	to: number;
	lead: string;
	accent: string;
	src: string;
	shift?: number;
	children: React.ReactNode;
}> = ({from, to, lead, accent, src, shift = 130, children}) => {
	const t = useT(from);
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const last = Math.round((to - from) * fps) - 1;
	const line = prog(t, from, M.panel, soft);
	return (
		<AbsoluteFill style={{backgroundColor: '#000'}}>
			<div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: SPLIT_Y, overflow: 'hidden'}}>
				<Freeze frame={last} active={frame >= last}>
					<OffthreadVideo src={staticFile(src)} startFrom={Math.round(from * fps)} muted style={{position: 'absolute', left: 0, top: -(shift + 960 - SPLIT_Y), width: 1080, height: 1920}} />
				</Freeze>
			</div>
			<div style={{position: 'absolute', left: 0, top: SPLIT_Y, width: 1080, height: 1920 - SPLIT_Y, overflow: 'hidden'}}>
				<Backdrop t={t} from={from} to={to} glowY={40} />
				<div style={{position: 'absolute', left: 540 - 540 * line, top: 0, width: 1080 * line, height: 4, background: C.blue, boxShadow: blueGlow(0.9, 24)}} />
				<MixedHeading t={t} at={from + 0.3} lead={lead} accent={accent} y={80} size={50} />
				{children}
			</div>
		</AbsoluteFill>
	);
};

// ---------- vertical timeline: the blue line runs down to each milestone as it's said ----------
export type Milestone = {at: number; label: string};
export const VTimeline: React.FC<{t: number; from: number; x: number; y0: number; y1: number; items: Milestone[]}> = ({t, from, x, y0, y1, items}) => {
	const n = items.length;
	const ys = items.map((_, i) => y0 + 50 + ((y1 - y0 - 150) * i) / Math.max(1, n - 1));
	// The fill travels to node i over the 2.4s before it lights.
	// It never leaves a milestone before that one has lit.
	let fillY = y0;
	items.forEach((it, i) => {
		const end = it.at - M.lead;
		const start = Math.max(i === 0 ? from : items[i - 1].at - M.lead, end - 2.4);
		const p = prog(t, start, Math.max(0.6, end - start));
		const prev = i === 0 ? y0 : ys[i - 1];
		if (p > 0) fillY = prev + (ys[i] - prev) * p;
	});
	const base = enter(t, from);
	const ticks = Array.from({length: Math.floor((y1 - y0) / 30)}, (_, i) => y0 + 15 + i * 30);
	return (
		<AbsoluteFill style={{opacity: base}}>
			<svg width={1080} height={1920} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
				{ticks.map((ty, i) => (
					<line key={i} x1={x - (i % 4 === 0 ? 22 : 12)} x2={x - 6} y1={ty} y2={ty} stroke={TRACK} strokeWidth={2} />
				))}
				<line x1={x} x2={x} y1={y0} y2={y1} stroke={TRACK} strokeWidth={5} strokeLinecap="round" />
				<path d={`M ${x - 14} ${y1 - 18} L ${x} ${y1 + 4} L ${x + 14} ${y1 - 18}`} fill="none" stroke={TRACK} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" />
				<line x1={x} x2={x} y1={y0} y2={fillY} stroke={C.blue} strokeWidth={7} strokeLinecap="round" style={{filter: `drop-shadow(0 0 10px ${C.blue})`}} />
				{items.map((it, i) => {
					const f = focus(t, it.at, items[i + 1]?.at);
					return (
						<g key={i}>
							{f.on > 0 ? <circle cx={x} cy={ys[i]} r={30 + 8 * f.on} fill="none" stroke={C.blue} strokeWidth={3} opacity={0.35 * f.on * (1 - f.past)} /> : null}
							<circle cx={x} cy={ys[i]} r={20} fill={C.bg} stroke={f.on > 0.05 ? C.blue : '#5A6270'} strokeWidth={4} />
							<circle cx={x} cy={ys[i]} r={14 * f.on} fill={C.blue} style={{filter: `drop-shadow(0 0 8px ${C.blue})`}} />
						</g>
					);
				})}
			</svg>
			{items.map((it, i) => {
				const f = focus(t, it.at, items[i + 1]?.at);
				return (
					<div
						key={i}
						style={{
							position: 'absolute',
							left: x + 64,
							width: 1080 - x - 64 - 140,
							top: ys[i],
							transform: 'translateY(-50%)',
							fontFamily: FONT,
							fontWeight: 700,
							fontSize: 48,
							lineHeight: 1.15,
							textWrap: 'balance',
							color: f.past > 0.5 ? C.lightGray : C.white,
							opacity: f.opacity,
							filter: `blur(${f.blur}px)`,
						}}
					>
						{it.label}
					</div>
				);
			})}
		</AbsoluteFill>
	);
};

// ---------- perspective road with overhead signs; the road keeps moving toward the viewer ----------
export type RoadSign = {at: number; label: string; depth: number; stay?: boolean}; // depth 0 = nearest (biggest), 1 = far; stay = never dims
const VP = {x: 540, y: 760};
const ROAD_BOTTOM = 1700;
const roadHalf = (y: number) => 14 + (250 - 14) * ((y - VP.y) / (ROAD_BOTTOM - VP.y));
export const Road: React.FC<{t: number; from: number; signs: RoadSign[]; speed?: number}> = ({t, from, signs, speed = 3.2}) => {
	const base = enter(t, from);
	const H = ROAD_BOTTOM - VP.y;
	const phase = (((t - from) / speed) % 1 + 1) % 1;
	const N = 9;
	const rows = Array.from({length: N}, (_, k) => VP.y + H * Math.pow((k + phase) / N, 2));
	const dashes = Array.from({length: N}, (_, k) => {
		const s0 = (k + phase) / N;
		const s1 = Math.min(1, s0 + 0.45 / N);
		return {y0: VP.y + H * s0 * s0, y1: VP.y + H * s1 * s1, w: 3 + 9 * s0};
	});
	const fans = Array.from({length: 15}, (_, i) => -1400 + i * 280);
	const marker = 1560 + Math.sin((t - from) * 1.3) * 5;
	return (
		<AbsoluteFill style={{opacity: base}}>
			<svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
				<defs>
					<linearGradient id="kit-road" x1="0" y1="0" x2="0" y2="1">
						<stop offset="0%" stopColor="#0F1217" />
						<stop offset="100%" stopColor="#1A1F27" />
					</linearGradient>
					<linearGradient id="kit-fade" x1="0" y1="0" x2="0" y2="1">
						<stop offset="0%" stopColor="#fff" stopOpacity={0} />
						<stop offset="35%" stopColor="#fff" stopOpacity={1} />
					</linearGradient>
					<mask id="kit-floor">
						<rect x={0} y={VP.y} width={1080} height={H + 220} fill="url(#kit-fade)" />
					</mask>
				</defs>
				<g mask="url(#kit-floor)">
					{rows.map((y, k) => (
						<line key={k} x1={0} x2={1080} y1={y} y2={y} stroke={GRID_LINE} strokeWidth={2} />
					))}
					{fans.map((fx, i) => (
						<line key={i} x1={VP.x} y1={VP.y} x2={fx} y2={ROAD_BOTTOM + 200} stroke={GRID_LINE} strokeWidth={2} />
					))}
				</g>
				<path
					d={`M ${VP.x - roadHalf(VP.y)} ${VP.y} L ${VP.x + roadHalf(VP.y)} ${VP.y} L ${VP.x + 250} ${ROAD_BOTTOM} L ${VP.x - 250} ${ROAD_BOTTOM} Z`}
					fill="url(#kit-road)"
				/>
				<line x1={VP.x - roadHalf(VP.y)} y1={VP.y} x2={VP.x - 250} y2={ROAD_BOTTOM} stroke="#5A6270" strokeWidth={3} />
				<line x1={VP.x + roadHalf(VP.y)} y1={VP.y} x2={VP.x + 250} y2={ROAD_BOTTOM} stroke="#5A6270" strokeWidth={3} />
				{dashes.map((d, k) => (
					<line key={k} x1={VP.x} x2={VP.x} y1={d.y0} y2={d.y1} stroke="#C9CED6" strokeWidth={d.w} opacity={0.75} />
				))}
				<circle cx={VP.x} cy={marker} r={50} fill="rgba(0,162,254,0.16)" stroke={C.blue} strokeWidth={3} style={{filter: `drop-shadow(0 0 14px ${C.blue})`}} />
				<path d={`M ${VP.x} ${marker - 26} L ${VP.x + 20} ${marker + 18} L ${VP.x} ${marker + 8} L ${VP.x - 20} ${marker + 18} Z`} fill={C.blue} />
			</svg>
			{[...signs]
				.map((s, i) => ({...s, i}))
				.sort((a, b) => b.depth - a.depth)
				.map((s) => {
					const f = focus(t, s.at, s.stay ? undefined : signs[s.i + 1]?.at);
					const scale = 1 - 0.3 * s.depth;
					const cy = 1230 - 410 * s.depth; // board centre
					const w = 660 * scale;
					const groundY = VP.y + H * Math.pow(0.62 - 0.5 * s.depth, 2) + 120 * (1 - s.depth);
					const hw = roadHalf(Math.max(VP.y + 4, groundY)) + 10;
					const lit = f.on * (1 - f.past);
					return (
						<div key={s.i} style={{position: 'absolute', inset: 0, opacity: f.opacity, filter: `blur(${f.blur * scale}px)`}}>
							<svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
								<line x1={VP.x - hw} x2={VP.x - hw} y1={cy} y2={groundY} stroke="#5A6270" strokeWidth={5 * scale} />
								<line x1={VP.x + hw} x2={VP.x + hw} y1={cy} y2={groundY} stroke="#5A6270" strokeWidth={5 * scale} />
							</svg>
							<div
								style={{
									position: 'absolute',
									left: VP.x - w / 2,
									width: w,
									top: cy,
									transform: 'translateY(-50%)',
									padding: `${18 * scale}px ${26 * scale}px`,
									borderRadius: 14 * scale,
									border: `${4 * scale}px solid ${f.on > 0.05 ? C.blue : '#5A6270'}`,
									background: lit > 0.02 ? `rgba(0,162,254,${0.92 * lit})` : '#12161C',
									boxShadow: lit > 0.02 ? blueGlow(0.5 * lit, 30) : 'none',
									fontFamily: FONT,
									fontWeight: 800,
									fontSize: 50 * scale,
									lineHeight: 1.15,
									textAlign: 'center',
									textWrap: 'balance',
									color: lit > 0.5 ? C.bg : C.white,
								}}
							>
								{s.label}
							</div>
						</div>
					);
				})}
		</AbsoluteFill>
	);
};

// ---------- ring with checklist callouts: the ring fills one segment per item as it's checked ----------
export type Callout = {at: number; label: string; x: number; y: number; align: 'left' | 'right'};
export const RingCallouts: React.FC<{t: number; from: number; cx: number; cy: number; r?: number; center: string; items: Callout[]}> = ({
	t,
	from,
	cx,
	cy,
	r = 190,
	center,
	items,
}) => {
	const base = enter(t, from);
	const n = items.length;
	let filled = 0;
	items.forEach((it) => (filled += prog(t, it.at - M.lead, M.fade)));
	const circ = 2 * Math.PI * r;
	const centerP = prog(t, from + 0.6, M.fade);
	return (
		<AbsoluteFill style={{opacity: base}}>
			<svg width={1080} height={1920} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
				<circle cx={cx} cy={cy} r={r} fill="none" stroke={TRACK} strokeWidth={26} />
				<circle
					cx={cx}
					cy={cy}
					r={r}
					fill="none"
					stroke={C.blue}
					strokeWidth={26}
					strokeLinecap="round"
					strokeDasharray={`${(circ * filled) / n} ${circ}`}
					transform={`rotate(-90 ${cx} ${cy})`}
					style={{filter: `drop-shadow(0 0 12px ${C.blue})`}}
					opacity={filled > 0.01 ? 1 : 0}
				/>
				{items.map((it, i) => {
					const f = focus(t, it.at);
					const ang = Math.atan2(it.y - cy, it.x - cx);
					const ex = cx + (r + 22) * Math.cos(ang);
					const ey = cy + (r + 22) * Math.sin(ang);
					const bx = it.align === 'right' ? it.x - 34 : it.x + 34;
					return (
						<line key={i} x1={ex} y1={ey} x2={bx} y2={it.y} stroke={f.on > 0.05 ? C.blue : '#5A6270'} strokeWidth={2.5} strokeDasharray="6 7" opacity={0.4 + 0.5 * f.on} />
					);
				})}
			</svg>
			<div
				style={{
					position: 'absolute',
					left: cx - r + 30,
					width: 2 * r - 60,
					top: cy,
					transform: 'translateY(-50%)',
					textAlign: 'center',
					fontFamily: FONT,
					fontWeight: 800,
					fontSize: 44,
					lineHeight: 1.12,
					textWrap: 'balance',
					color: C.white,
					opacity: centerP,
					filter: `blur(${(1 - centerP) * 10}px)`,
				}}
			>
				{center}
			</div>
			{items.map((it, i) => {
				const f = focus(t, it.at);
				const box = (
					<div
						style={{
							width: 52,
							height: 52,
							flex: '0 0 52px',
							borderRadius: 12,
							border: `3px solid ${f.on > 0.05 ? C.blue : '#5A6270'}`,
							background: f.on > 0.05 ? `rgba(0,162,254,${f.on})` : C.bg,
							boxShadow: f.on > 0.05 ? blueGlow(0.6 * f.on, 18) : 'none',
							display: 'flex',
							alignItems: 'center',
							justifyContent: 'center',
						}}
					>
						<svg width={30} height={30} viewBox="0 0 30 30" style={{opacity: f.on}}>
							<path d="M 6 15.5 L 12.5 22 L 24 8.5" fill="none" stroke={C.bg} strokeWidth={4.5} strokeLinecap="round" strokeLinejoin="round" />
						</svg>
					</div>
				);
				const text = (
					<div style={{fontFamily: FONT, fontWeight: 700, fontSize: 46, lineHeight: 1.1, color: C.white, opacity: f.opacity, filter: `blur(${f.blur}px)`, textAlign: it.align === 'right' ? 'right' : 'left'}}>
						{it.label}
					</div>
				);
				return (
					<div
						key={i}
						style={{
							position: 'absolute',
							top: it.y,
							transform: 'translateY(-50%)',
							display: 'flex',
							alignItems: 'center',
							gap: 18,
							...(it.align === 'right' ? {right: 1080 - it.x, flexDirection: 'row-reverse' as const} : {left: it.x}),
							maxWidth: 400,
						}}
					>
						{box}
						{text}
					</div>
				);
			})}
		</AbsoluteFill>
	);
};

// ---------- dial gauge: the needle swings from the busy end into the calm zone and settles ----------
export const Gauge: React.FC<{
	t: number;
	from: number;
	cx: number;
	cy: number;
	r?: number;
	swingAt: number; // needle starts its swing toward the calm zone (lands ~3.4s later)
	calmLabel: string;
	busyLabel?: string; // optional amber end; leave out to name only the calm state (FTC Oct 25: a named end that fades reads as "not X, Y")
	readouts: {at: number; label: string}[]; // checked lines under the dial
}> = ({t, from, cx, cy, r = 330, swingAt, calmLabel, busyLabel, readouts}) => {
	const base = enter(t, from);
	const arc = (a0: number, a1: number, rr: number) => {
		const p0 = {x: cx + rr * Math.cos(a0), y: cy + rr * Math.sin(a0)};
		const p1 = {x: cx + rr * Math.cos(a1), y: cy + rr * Math.sin(a1)};
		return `M ${p0.x} ${p0.y} A ${rr} ${rr} 0 0 1 ${p1.x} ${p1.y}`;
	};
	const deg = (d: number) => (d * Math.PI) / 180;
	// Needle angle: rests far right (-15 deg) and settles in the calm zone (-145 deg).
	const swing = prog(t, swingAt - M.lead, 3.4, soft);
	const wobble = Math.sin((t - from) * 2.1) * 2 * (1 - swing);
	const ang = deg(-15 - 130 * swing + wobble);
	const nx = cx + (r - 50) * Math.cos(ang);
	const ny = cy + (r - 50) * Math.sin(ang);
	const calmOn = prog(t, swingAt + 2.4 - M.lead, M.fade);
	const ticks = Array.from({length: 19}, (_, i) => deg(-180 + i * 10));
	return (
		<AbsoluteFill style={{opacity: base}}>
			<svg width={1080} height={1920} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
				<path d={arc(deg(-180), deg(0), r)} fill="none" stroke={TRACK} strokeWidth={30} strokeLinecap="round" />
				<path d={arc(deg(-180), deg(-100), r)} fill="none" stroke={C.blue} strokeWidth={30} strokeLinecap="round" opacity={0.35 + 0.65 * calmOn} style={{filter: calmOn > 0.05 ? `drop-shadow(0 0 ${14 * calmOn}px ${C.blue})` : undefined}} />
				{busyLabel ? <path d={arc(deg(-40), deg(0), r)} fill="none" stroke={AMBER} strokeWidth={30} strokeLinecap="round" opacity={0.85 - 0.5 * calmOn} /> : null}
				{ticks.map((a, i) => (
					<line key={i} x1={cx + (r - 40) * Math.cos(a)} y1={cy + (r - 40) * Math.sin(a)} x2={cx + (r - (i % 3 === 0 ? 66 : 54)) * Math.cos(a)} y2={cy + (r - (i % 3 === 0 ? 66 : 54)) * Math.sin(a)} stroke="#5A6270" strokeWidth={i % 3 === 0 ? 4 : 2} />
				))}
				<line x1={cx} y1={cy} x2={nx} y2={ny} stroke={C.white} strokeWidth={8} strokeLinecap="round" />
				<circle cx={cx} cy={cy} r={22} fill={C.white} />
				<circle cx={cx} cy={cy} r={9} fill={C.bg} />
			</svg>
			<div style={{position: 'absolute', left: cx - r - 30, width: 300, top: cy + 46, fontFamily: FONT, fontWeight: 800, fontSize: 34, color: C.blue, opacity: 0.4 + 0.6 * calmOn, textShadow: calmOn > 0.3 ? blueGlow(0.5 * calmOn, 18) : 'none'}}>
				{calmLabel}
			</div>
			{busyLabel ? (
				<div style={{position: 'absolute', right: 1080 - (cx + r + 30), width: 300, top: cy + 46, textAlign: 'right', fontFamily: FONT, fontWeight: 800, fontSize: 34, color: AMBER, opacity: 0.85 - 0.5 * calmOn}}>
					{busyLabel}
				</div>
			) : null}
			{readouts.map((rd, i) => {
				const f = focus(t, rd.at);
				return (
					<div key={i} style={{position: 'absolute', left: 150, right: 120, top: cy + 160 + i * 96, display: 'flex', alignItems: 'center', gap: 22, opacity: f.opacity, filter: `blur(${f.blur}px)`}}>
						<div style={{width: 46, height: 46, flex: '0 0 46px', borderRadius: 23, background: `rgba(0,162,254,${f.on})`, border: `3px solid ${f.on > 0.05 ? C.blue : '#5A6270'}`, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
							<svg width={26} height={26} viewBox="0 0 30 30" style={{opacity: f.on}}>
								<path d="M 6 15.5 L 12.5 22 L 24 8.5" fill="none" stroke={C.bg} strokeWidth={4.5} strokeLinecap="round" strokeLinejoin="round" />
							</svg>
						</div>
						<div style={{fontFamily: FONT, fontWeight: 700, fontSize: 44, color: C.white}}>{rd.label}</div>
					</div>
				);
			})}
		</AbsoluteFill>
	);
};

// ---------- people grid: one dot lights first, then the rest light in a slow wave ----------
export const PeopleGrid: React.FC<{
	t: number;
	from: number;
	cols: number;
	rows: number;
	x0: number;
	y0: number;
	gap: number;
	oneAt: number;
	manyAt: number;
	oneLabel: string;
	manyLabel: string;
	labelY: number;
}> = ({t, from, cols, rows, x0, y0, gap, oneAt, manyAt, oneLabel, manyLabel, labelY}) => {
	const base = enter(t, from);
	const one = prog(t, oneAt - M.lead, M.pop);
	const dots: React.ReactNode[] = [];
	const k = gap / 100; // figure size follows the grid spacing
	const oc = Math.floor(cols / 2);
	const or = Math.floor(rows / 2);
	for (let r = 0; r < rows; r++) {
		for (let c = 0; c < cols; c++) {
			const isOne = r === or && c === oc;
			const dist = Math.hypot(r - or, c - oc);
			const lit = isOne ? one : prog(t, manyAt - M.lead + dist * 0.18, 1.4);
			const x = x0 + c * gap;
			const y = y0 + r * gap;
			dots.push(
				<g key={`${r}-${c}`}>
					<circle cx={x} cy={y - k * 12} r={k * 12} fill={lit > 0.05 ? C.blue : '#2E343D'} opacity={isOne ? 1 : 0.55 + 0.45 * lit} />
					<path d={`M ${x - k * 21} ${y + k * 24} Q ${x} ${y - k * 5} ${x + k * 21} ${y + k * 24} Z`} fill={lit > 0.05 ? C.blue : '#2E343D'} opacity={isOne ? 1 : 0.55 + 0.45 * lit} />
					{isOne && one > 0 ? <circle cx={x} cy={y + k * 3} r={k * (40 + 6 * one)} fill="none" stroke={C.blue} strokeWidth={3} opacity={0.5 * one} /> : null}
				</g>,
			);
		}
	}
	const a = prog(t, oneAt - M.lead, M.fade);
	const b = prog(t, manyAt - M.lead + 0.6, M.fade);
	return (
		<AbsoluteFill style={{opacity: base}}>
			<svg width={1080} height={960} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
				{dots}
			</svg>
			<div style={{position: 'absolute', left: 0, right: 0, top: labelY, display: 'flex', justifyContent: 'center', gap: 56, fontFamily: FONT, fontWeight: 700, fontSize: 44}}>
				<span style={{color: C.blue, opacity: a, filter: `blur(${(1 - a) * 10}px)`}}>{oneLabel}</span>
				<span style={{color: C.white, opacity: b, filter: `blur(${(1 - b) * 10}px)`}}>{manyLabel}</span>
			</div>
		</AbsoluteFill>
	);
};

// ---------- fog text: lines come out of a blur and keep a soft, slow breathing haze ----------
export const FogLines: React.FC<{t: number; from: number; lines: {at: number; text: string}[]; y0: number; gap?: number}> = ({t, from, lines, y0, gap = 150}) => {
	const drift = (t - from) * 14;
	return (
		<AbsoluteFill>
			<AbsoluteFill
				style={{
					background: `radial-gradient(ellipse 60% 22% at ${30 + (drift % 40)}% 55%, rgba(233,236,239,0.06), transparent 70%), radial-gradient(ellipse 50% 18% at ${80 - (drift % 50)}% 70%, rgba(0,162,254,0.06), transparent 70%)`,
				}}
			/>
			{lines.map((l, i) => {
				const p = prog(t, l.at - M.lead, M.fade + 0.6);
				const haze = 1.5 + 1.5 * Math.sin((t - from) * 1.1 + i * 1.7);
				return (
					<div
						key={i}
						style={{
							position: 'absolute',
							left: 60,
							right: 60,
							top: y0 + i * gap,
							textAlign: 'center',
							fontFamily: FONT,
							fontWeight: 800,
							fontSize: 72,
							letterSpacing: '0.01em',
							color: i === lines.length - 1 ? C.blue : C.white,
							textShadow: i === lines.length - 1 ? blueGlow(0.5, 26) : '0 0 26px rgba(233,236,239,0.25)',
							opacity: p * 0.95,
							filter: `blur(${(1 - p) * 18 + haze * p}px)`,
							transform: `translateX(${Math.sin((t - from) * 0.4 + i) * 10}px)`,
						}}
					>
						{l.text}
					</div>
				);
			})}
		</AbsoluteFill>
	);
};

// ---------- brick wall: laid one brick at a time, bottom row first; three lines above come into focus ----------
export const BrickWall: React.FC<{
	t: number;
	from: number;
	layFrom: number; // first brick starts
	layTo: number; // last brick settles
	lines: {at: number; label: string}[]; // focus lines above the wall
	caption?: {at: number; text: string};
}> = ({t, from, layFrom, layTo, lines, caption}) => {
	const base = enter(t, from);
	const X0 = 150;
	const W = 780;
	const ROWS = 5;
	const COLS = 4;
	const BH = 80;
	const GAP = 12;
	const BOTTOM = 1450;
	const bw = (W - GAP * (COLS - 1)) / COLS;
	type Brick = {x: number; y: number; w: number};
	const bricks: Brick[] = [];
	for (let r = 0; r < ROWS; r++) {
		const y = BOTTOM - (r + 1) * BH - r * GAP;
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
				<line x1={X0 - 60} x2={X0 + W + 60} y1={BOTTOM + 14} y2={BOTTOM + 14} stroke="#5A6270" strokeWidth={4} strokeLinecap="round" opacity={groundP} />
				{/* faint outline of the wall still to come */}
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
							color: f.on > 0.5 && f.past < 0.5 ? C.blue : C.white,
							textShadow: f.on > 0.5 && f.past < 0.5 ? blueGlow(0.45 * (1 - f.past), 22) : 'none',
							opacity: f.opacity,
							filter: `blur(${f.blur}px)`,
						}}
					>
						{l.label}
					</div>
				);
			})}
			{caption ? <Caption t={t} at={caption.at} text={caption.text} y={BOTTOM + 60} /> : null}
		</AbsoluteFill>
	);
};

// ---------- hub and symptoms: restless dots around a dim core; the core lights, links reach out, the dots settle ----------
export const HubCalm: React.FC<{
	t: number;
	from: number;
	cx: number;
	cy: number;
	hubAt: number; // the core lights ("the nervous system as a whole")
	easeAt: number; // the dots settle
	center: string;
	easeLabel: string;
	n?: number;
	settleCount?: number; // how many dots settle; the rest keep a gentle grey drift (FTC Oct 25: "many may ease", never all)
}> = ({t, from, cx, cy, hubAt, easeAt, center, easeLabel, n = 8, settleCount = 6}) => {
	const base = enter(t, from);
	const R = 205;
	const ORBIT = 380;
	const hub = prog(t, hubAt - M.lead, M.fade);
	const settleAll = prog(t, easeAt - M.lead, 3.4, soft);
	// Spread the ones that stay restless around the ring (indices 2 and 6 of 8).
	const stays = new Set(Array.from({length: n - settleCount}, (_, k) => Math.round(((k + 0.5) * n) / Math.max(1, n - settleCount)) % n));
	const settleOf = (i: number) => (stays.has(i) ? 0 : settleAll);
	const el = t - from;
	const dots = Array.from({length: n}, (_, i) => {
		const a = ((-90 + 22.5 + (360 / n) * i) * Math.PI) / 180;
		const settle = settleOf(i);
		const amp = stays.has(i) ? 9 - 4 * settleAll : 9 * (1 - settle);
		return {
			x: cx + ORBIT * Math.cos(a) + amp * Math.sin(el * 5.1 + i * 1.9),
			y: cy + ORBIT * Math.sin(a) + amp * Math.cos(el * 4.3 + i * 2.7),
			link: prog(t, hubAt - M.lead + 0.8 + i * 0.35, 1.8, soft),
			settle,
		};
	});
	const pulses = [0, 1, 2].map((k) => {
		const ph = (((el - (hubAt - from)) / 3.6 + k / 3) % 1 + 1) % 1;
		return {r: R + 20 + ph * 170, o: (1 - ph) * 0.35 * hub};
	});
	const labelP = prog(t, easeAt - M.lead, M.fade);
	return (
		<AbsoluteFill style={{opacity: base}}>
			<svg width={1080} height={1920} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
				{hub > 0 ? pulses.map((p, k) => <circle key={k} cx={cx} cy={cy} r={p.r} fill="none" stroke={C.blue} strokeWidth={3} opacity={p.o} />) : null}
				{dots.map((d, i) => {
					const ang = Math.atan2(d.y - cy, d.x - cx);
					const sx = cx + (R + 8) * Math.cos(ang);
					const sy = cy + (R + 8) * Math.sin(ang);
					const ex = sx + (d.x - 36 * Math.cos(ang) - sx) * d.link;
					const ey = sy + (d.y - 36 * Math.sin(ang) - sy) * d.link;
					return d.link > 0 ? <line key={i} x1={sx} y1={sy} x2={ex} y2={ey} stroke={C.blue} strokeWidth={3} strokeDasharray="6 8" opacity={0.65} /> : null;
				})}
				{dots.map((d, i) => {
					const settle = d.settle;
					const flick = (1 - settle) * (0.5 + 0.5 * Math.sin(el * (stays.has(i) ? 7 - 3 * settleAll : 7) + i * 3.1));
					return (
						<g key={i}>
							<circle cx={d.x} cy={d.y} r={30} fill={C.bg} stroke={settle > 0.5 ? C.blue : '#C9CED6'} strokeWidth={3} opacity={0.55 + 0.35 * settle} />
							<circle cx={d.x} cy={d.y} r={12} fill={settle > 0.5 ? C.blue : '#E9ECEF'} opacity={0.35 + 0.5 * flick + 0.3 * settle} />
						</g>
					);
				})}
				<circle cx={cx} cy={cy} r={R} fill={hub > 0.02 ? `rgba(0,162,254,${0.14 * hub})` : C.bg} stroke={hub > 0.05 ? C.blue : '#5A6270'} strokeWidth={5} style={hub > 0.05 ? {filter: `drop-shadow(0 0 ${22 * hub}px ${C.blue})`} : undefined} />
			</svg>
			<div
				style={{
					position: 'absolute',
					left: cx - R + 28,
					width: 2 * R - 56,
					top: cy,
					transform: 'translateY(-50%)',
					textAlign: 'center',
					textWrap: 'balance',
					fontFamily: FONT,
					fontWeight: 800,
					fontSize: 40,
					lineHeight: 1.12,
					color: C.white,
					opacity: 0.3 + 0.7 * hub,
					filter: `blur(${(1 - hub) * 10}px)`,
				}}
			>
				{center}
			</div>
			<div
				style={{
					position: 'absolute',
					left: 80,
					right: 80,
					top: cy + ORBIT + 80,
					textAlign: 'center',
					fontFamily: FONT,
					fontWeight: 800,
					fontSize: 48,
					color: C.blue,
					textShadow: blueGlow(0.45 * labelP, 22),
					opacity: 0.3 + 0.7 * labelP,
					filter: `blur(${(1 - labelP) * 10}px)`,
				}}
			>
				{easeLabel}
			</div>
		</AbsoluteFill>
	);
};

// ---------- title cover: hides a source's burned-in title or caption under a Kennedy line (FTC Oct 25) ----------
// Draw it on top of SegmentedEdit. It holds through the 0.8 s dissolve into the first graphic, then fades out,
// so the burned-in text never shows, not even at frame 0.
// Looks (Miguel, Oct 25: "I really don't like these boxy titles"): the old text sits under a soft, feathered blur of the
// footage itself (no edges), and the line floats on it. 'box' is the old bordered band.
export type CoverLookName = 'box' | 'heading' | 'bold' | 'highlight';
// Hook words show for the first 3.5 s only (Miguel, Oct 25: "the title only needs to show for the first 3 1/2 seconds").
export const HOOK_TEXT_S = 3.5;
// 'soft': a wide feathered band of blur across the frame. 'tight': a small dark blur that hugs the hidden text, with the
// words centred on it (Miguel, Oct 25: the soft band "looks kind of weird. It's not even behind the title text").
export type CoverShapeName = 'soft' | 'tight';
export const CoverShape = React.createContext<CoverShapeName>('tight');
export const CoverLook = React.createContext<CoverLookName>('bold'); // TitleCover is no longer used by the v2 edits (hookScene / clipScene replaced it, Oct 25)

const FEATHER = 170; // px of soft edge above and below the blurred band, outside the area that must stay hidden
const shade = '0 2px 18px rgba(0,0,0,0.55), 0 1px 3px rgba(0,0,0,0.6)';
const outline = (px: number, c = 'rgba(13,13,13,0.95)') =>
	[[1, 0], [-1, 0], [0, 1], [0, -1], [0.7, 0.7], [-0.7, 0.7], [0.7, -0.7], [-0.7, -0.7]].map(([x, y]) => `${x * px}px ${y * px}px 0 ${c}`).join(', ');

export const TitleCover: React.FC<{
	lead: string;
	accent: string;
	until?: number; // one window from frame 0
	windows?: Array<[number, number]>; // or several on-camera stretches: [start, end] in source seconds
	top?: number;
	height?: number;
	size?: number;
	inset?: number; // px from each side; 0 = full width ('box' look only)
	muted?: boolean; // the hidden text is a bright colour block (a red title box): blur it to grey, not a coloured smear
}> = ({lead, accent, until = 0, windows, top = 455, height = 215, size = 52, inset = 36, muted = false}) => {
	const look = React.useContext(CoverLook);
	const shape = React.useContext(CoverShape);
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const t = frame / fps;
	const wins = windows ?? [[0, until] as [number, number]];
	// In each window: on at once if it starts at 0, else fully in just before the camera dissolves back (so the title never ghosts);
	// held through the 0.8 s dissolve into the next graphic, then out.
	const o = Math.max(0, ...wins.map(([a, b]) => (a <= 0 ? 1 : prog(t, a - 0.3, 0.3, soft)) * (1 - prog(t, b + M.xfade - 0.1, 0.5, soft))));
	if (o <= 0) return null;
	if (look === 'box') {
		return (
			<AbsoluteFill style={{opacity: o, pointerEvents: 'none'}}>
				<div
					style={{
						position: 'absolute',
						left: inset,
						right: inset,
						top,
						height,
						borderRadius: inset > 0 ? 18 : 0,
						background: C.bg,
						border: `3px solid ${C.blue}`,
						boxShadow: blueGlow(0.35, 30),
						display: 'flex',
						flexWrap: 'wrap',
						alignItems: 'center',
						alignContent: 'center',
						justifyContent: 'center',
						columnGap: 18,
						padding: '0 40px',
						textAlign: 'center',
						fontFamily: FONT,
					}}
				>
					<span style={{fontWeight: 600, fontSize: size, color: C.white}}>{lead}</span>
					<span style={{fontWeight: 900, fontSize: size * 1.12, color: C.blue, textTransform: 'uppercase', textShadow: blueGlow(0.5, 24)}}>{accent}</span>
				</div>
			</AbsoluteFill>
		);
	}
	// No entrance on the words (Miguel, Oct 25): a hook line is fully visible from frame 0, because the first frame is the
	// thumbnail and the viewer needs the topic at once. The whole cover still fades out with its window.
	const words = [...lead.split(' ').map((w) => ({w, acc: false})), ...accent.split(' ').map((w) => ({w, acc: true}))];
	const wp = (_i: number) => 1;
	const F = shape === 'tight' ? 34 : FEATHER;
	const side = shape === 'tight' ? Math.max(0, inset - 14) : 0;
	const mask =
		shape === 'tight'
			? `linear-gradient(to bottom, transparent 0px, black ${F}px, black ${height + F}px, transparent ${height + 2 * F}px), linear-gradient(to right, transparent 0px, black ${F}px, black calc(100% - ${F}px), transparent 100%)`
			: `linear-gradient(to bottom, transparent 0px, black ${F}px, black ${height + F}px, transparent ${height + 2 * F}px)`;
	// Hook covers (a window from frame 0) drop their words at 3.5 s; the blur stays on the old text until the window ends.
	const hookWin = wins.some(([a, b]) => a <= 0 && t <= b + M.xfade + 0.4);
	const wordsO = hookWin ? 1 - prog(t, HOOK_TEXT_S - 0.25, 0.25, soft) : 1;
	const big = size * (look === 'heading' ? 1.6 : 1.42);
	// The words always sit inside the Reels safe zone (y 220 to 1470, clear of the button strip on the right below 1150),
	// even when the text they hide is outside it: the blur stays on the old text, the line moves just inside the zone.
	const SAFE_TOP = 232;
	const SAFE_BOTTOM = 1458;
	let textBox = {top: Math.max(top, SAFE_TOP), bottom: Math.min(top + height, SAFE_BOTTOM)};
	if (textBox.bottom - textBox.top < 130) textBox = top + height / 2 > 960 ? {top: SAFE_BOTTOM - 140, bottom: SAFE_BOTTOM} : {top: SAFE_TOP, bottom: SAFE_TOP + 140};
	// Taller hidden areas (reply cards) get a stronger blur so no shape of the old text survives.
	const px = Math.round(Math.min(72, Math.max(40, height * 0.12)));
	const haze = muted ? `blur(${px}px) saturate(0) brightness(0.55)` : `blur(${px}px) brightness(0.82) saturate(0.75)`;
	return (
		<AbsoluteFill style={{opacity: o, pointerEvents: 'none'}}>
			<div
				style={{
					position: 'absolute',
					left: side - (shape === 'tight' ? F : 0),
					right: side - (shape === 'tight' ? F : 0),
					top: top - F,
					height: height + 2 * F,
					backdropFilter: shape === 'tight' ? haze.replace('brightness(0.82)', 'brightness(0.5)') : haze,
					WebkitBackdropFilter: shape === 'tight' ? haze.replace('brightness(0.82)', 'brightness(0.5)') : haze,
					WebkitMaskImage: mask,
					maskImage: mask,
					...(shape === 'tight' ? {WebkitMaskComposite: 'source-in', maskComposite: 'intersect'} : {}),
				}}
			/>
			{/* soft dark scrim right behind the words, so they read on any footage (no edges) */}
			{shape === 'soft' ? <div
				style={{
					position: 'absolute',
					left: -60,
					right: -60,
					top: top - 60,
					height: height + 120,
					background: 'radial-gradient(ellipse 60% 50% at 50% 50%, rgba(0,0,0,0.55) 0%, rgba(0,0,0,0.3) 45%, rgba(0,0,0,0) 75%)',
				}}
			/> : null}
			{(lead || accent) && wordsO > 0 ? (
			<div
				style={{
					position: 'absolute',
					left: 50,
					right: textBox.bottom > 1150 ? 110 : 50,
					top: textBox.top,
					height: textBox.bottom - textBox.top,
					opacity: wordsO,
					display: 'flex',
					flexWrap: 'wrap',
					alignItems: 'center',
					alignContent: 'center',
					justifyContent: 'center',
					columnGap: look === 'bold' ? 16 : 18,
					rowGap: look === 'highlight' ? 10 : 2,
					textAlign: 'center',
					fontFamily: FONT,
				}}
			>
				{look === 'heading' ? (
					<>
						<span style={{fontWeight: 600, fontSize: size * 1.22, color: C.white, textShadow: shade, opacity: wp(0), filter: `blur(${(1 - wp(0)) * 10}px)`}}>{lead}</span>
						<span
							style={{
								fontWeight: 900,
								fontSize: big,
								color: C.blue,
								textTransform: 'uppercase',
								textShadow: `${blueGlow(0.6, 30)}, ${shade}`,
								opacity: wp(1),
								filter: `blur(${(1 - wp(1)) * 10}px)`,
							}}
						>
							{accent}
						</span>
					</>
				) : (
					words.map(({w, acc}, i) => {
						const p = wp(i);
						if (look === 'bold') {
							return (
								<span
									key={i}
									style={{
										fontWeight: 900,
										fontSize: acc ? big : size * 1.3,
										color: acc ? C.blue : C.white,
										textTransform: 'uppercase',
										letterSpacing: '-0.01em',
										textShadow: `${outline(5)}, 0 6px 14px rgba(0,0,0,0.5)`,
										opacity: p,
										transform: `translateY(${(1 - p) * 18}px) scale(${0.85 + 0.15 * p})`,
										display: 'inline-block',
									}}
								>
									{w}
								</span>
							);
						}
						// highlight: sentence-case lead, the accent words in white on a blue bar that sweeps in behind them
						if (!acc) {
							return (
								<span key={i} style={{fontWeight: 800, fontSize: size * 1.25, color: C.white, textShadow: shade, opacity: p, transform: `translateY(${(1 - p) * 14}px)`, display: 'inline-block'}}>
									{w}
								</span>
							);
						}
						const firstAcc = words.findIndex((x) => x.acc);
						if (i !== firstAcc) return null;
						const bar = 1;
						return (
							<span key={i} style={{position: 'relative', display: 'inline-block', padding: '4px 20px 6px'}}>
								<span
									style={{
										position: 'absolute',
										inset: 0,
										borderRadius: 14,
										background: C.blue,
										boxShadow: blueGlow(0.45, 26),
										transform: `scaleX(${bar})`,
										transformOrigin: 'left center',
									}}
								/>
								<span style={{position: 'relative', fontWeight: 900, fontSize: size * 1.3, color: C.white, textTransform: 'uppercase', opacity: 1}}>
									{accent}
								</span>
							</span>
						);
					})
				)}
			</div>
			) : null}
		</AbsoluteFill>
	);
};

// ---------- hook scene + clip scene: the opening and the covered on-camera stretches, no blur (Oct 25) ----------
// Miguel, Oct 25: no boxy titles, no blur ("looks kind of weird"), a curiosity headline fully visible from frame 0 for
// the first 3.5 s. Both scenes show his clip in a rounded frame cropped to source rows `rows` (rows with no burned-in
// titles or captions), 850 wide, on the v2 backdrop, inside the Reels safe zone. Use them as Segment scenes:
//   {src: [0, 4.7], scene: hookScene({src: SRC, rows: [40, 900], ...K.headline})}
//   {src: [22.4, 27.8], scene: clipScene({src: SRC, rows: [300, 1150], ...K.mid})}
type Rows = [number, number];
const CLIP_W = 850; // x 115..965: the border stays clear of the button strip (x 980+) even at KitFrame's 1.035 push-in
// The clip holds its last frame through the dissolve into the next scene, so a cut in the source (a stock clip, a new
// take with burned-in text) never shows inside the frame while the next scene fades in.
// `poster` (seconds into the stretch): hold that frame from the start until the clip reaches it, for sources that open on a
// covered lens or a blur, so the first frame (the thumbnail) shows his face.
const ClipFrame: React.FC<{src: string; from: number; to: number; rows: Rows; top: number; maxH: number; poster?: number}> = ({src, from, to, rows, top, maxH, poster}) => {
	const {fps} = useVideoConfig();
	const frame = useCurrentFrame();
	const last = Math.round((to - from) * fps) - 1;
	const hold = poster ? Math.round(poster * fps) : 0;
	const k = CLIP_W / 1080;
	const h = Math.min((rows[1] - rows[0]) * k, maxH);
	const off = ((rows[1] - rows[0]) * k - h) / 2;
	return (
		<div style={{position: 'absolute', left: (1080 - CLIP_W) / 2, top, width: CLIP_W, height: h, borderRadius: 32, overflow: 'hidden', border: '3px solid rgba(0,162,254,0.55)', boxShadow: '0 30px 90px rgba(0,0,0,0.6), 0 0 40px rgba(0,162,254,0.18)', background: '#000'}}>
			<Freeze frame={frame < hold ? hold : last} active={frame < hold || frame >= last}>
				<OffthreadVideo src={staticFile(src)} startFrom={Math.round(from * fps)} muted style={{position: 'absolute', left: 0, top: -rows[0] * k - off, width: 1080 * k, height: 1920 * k}} />
			</Freeze>
		</div>
	);
};
const clipH = (rows: Rows, maxH: number) => Math.min((rows[1] - rows[0]) * (CLIP_W / 1080), maxH);
const SAFE_MID = (232 + 1458) / 2;

// `after` (optional): a v2 heading that takes the title's place from 3.6 s, for long openings.
export const hookScene = (cfg: {src: string; rows: Rows; lead: string; accent: string; after?: {lead: string; accent: string}; poster?: number}) => {
	const HookScene: React.FC<{from: number; to: number}> = ({from, to}) => {
		const t = useT(from);
		const TITLE_H = 210;
		const GAP = 36;
		const h = clipH(cfg.rows, 960); // title 210 + gap 36 + clip 960 fits 240..1446
		const top0 = Math.max(240, SAFE_MID - (TITLE_H + GAP + h) / 2);
		const withTitle = top0 + TITLE_H + GAP;
		const glide = cfg.after ? 0 : prog(t, HOOK_TEXT_S, 1.6, soft);
		const cardTop = withTitle + (SAFE_MID - h / 2 - withTitle) * glide;
		const titleO = 1 - prog(t, HOOK_TEXT_S - 0.25, 0.4, soft);
		const words = [...cfg.lead.split(' ').map((w) => ({w, acc: false})), ...cfg.accent.split(' ').map((w) => ({w, acc: true}))];
		return (
			<AbsoluteFill>
				<Backdrop t={t} from={from} to={to} glowY={40} />
				{titleO > 0 ? (
					<div style={{position: 'absolute', left: 60, right: 60, top: top0, height: TITLE_H, display: 'flex', flexWrap: 'wrap', alignItems: 'center', alignContent: 'center', justifyContent: 'center', columnGap: 18, rowGap: 2, textAlign: 'center', fontFamily: FONT, opacity: titleO}}>
						{words.map(({w, acc}, i) => (
							<span key={i} style={{fontWeight: 900, fontSize: acc ? 84 : 76, color: acc ? C.blue : C.white, textTransform: 'uppercase', letterSpacing: '-0.01em', textShadow: acc ? blueGlow(0.55, 26) : '0 4px 18px rgba(0,0,0,0.6)', display: 'inline-block'}}>
								{w}
							</span>
						))}
					</div>
				) : null}
				{cfg.after ? <MixedHeading t={t} at={HOOK_TEXT_S + 0.1} lead={cfg.after.lead} accent={cfg.after.accent} y={top0 + 60} /> : null}
				<ClipFrame src={cfg.src} from={from} to={to} rows={cfg.rows} top={cardTop} maxH={960} poster={cfg.poster} />
			</AbsoluteFill>
		);
	};
	return HookScene;
};

// A covered on-camera stretch mid-video: v2 heading on top, his clip framed under it.
export const clipScene = (cfg: {src: string; rows: Rows; lead: string; accent: string}) => {
	const ClipScene: React.FC<{from: number; to: number}> = ({from, to}) => {
		const h = clipH(cfg.rows, 960);
		return (
			<KitFrame from={from} to={to} lead={cfg.lead} accent={cfg.accent}>
				<ClipFrame src={cfg.src} from={from} to={to} rows={cfg.rows} top={Math.max(460, SAFE_MID + 80 - h / 2)} maxH={960} />
			</KitFrame>
		);
	};
	return ClipScene;
};

// ---------- plain full-video card: same timing as FullVideoCard, branded, no thumbnail text ----------
// Sits inside the Reels safe zone by default: top 1140, 560 x 301, bottom edge 1441, which stays under 1470 even at
// KitFrame's full 1.035 push-in. It settles down from slightly above, so its entrance never dips into the bottom strip.
export const PlainVideoCard: React.FC<{t: number; at: number; y?: number; w?: number}> = ({t, at, y = 1140, w = 560}) => {
	const card = prog(t, at, 1.6, soft);
	if (card <= 0) return null;
	return (
		<div
			style={{
				position: 'absolute',
				left: 540 - w / 2,
				top: y,
				width: w,
				height: Math.round(w * 0.538),
				borderRadius: 16,
				overflow: 'hidden',
				border: `3px solid ${C.blue}`,
				boxShadow: '0 24px 70px rgba(0,162,254,0.28)',
				background: `radial-gradient(circle at 50% 40%, #12202E 0%, ${C.bg} 75%)`,
				opacity: card,
				transform: `translateY(${-(1 - card) * 24}px) scale(${0.97 + 0.03 * card})`, // settles from above, never dips into the bottom strip
				display: 'flex',
				flexDirection: 'column',
				alignItems: 'center',
				justifyContent: 'center',
				gap: 26,
			}}
		>
			<Img src={staticFile('logo-white-blue.png')} style={{width: 300}} />
			<div style={{width: 92, height: 92, borderRadius: 46, background: C.blue, boxShadow: blueGlow(0.6, 26), display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
				<svg width={40} height={40} viewBox="0 0 40 40">
					<path d="M 13 8 L 33 20 L 13 32 Z" fill={C.bg} />
				</svg>
			</div>
		</div>
	);
};
