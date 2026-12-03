import React from 'react';
import {AbsoluteFill, Freeze, Img, interpolate, interpolateColors, OffthreadVideo, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {evolvePath, getLength, getPointAtLength, getTangentAtLength} from '@remotion/paths';
import {C, FONT, M, easeInOut, popOut, prog, soft} from './brand';

export const pointAt = (d: string, l: number) => getPointAtLength(d, l) ?? {x: 0, y: 0};
const tangentAt = (d: string, l: number) => getTangentAtLength(d, l) ?? {x: 1, y: 0};

// Absolute time (seconds in the source video) for a scene that starts at `from`.
export const useT = (from: number) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	return from + frame / fps;
};

const textBase: React.CSSProperties = {
	fontFamily: FONT,
	textTransform: 'uppercase',
	lineHeight: 1.15,
};

const background = `radial-gradient(120% 75% at 50% 48%, ${C.bgGlow} 0%, ${C.bg} 68%)`;

const Heading: React.FC<{t: number; at: number; text: string; x: number; y: number; instant?: boolean}> = ({
	t,
	at,
	text,
	x,
	y,
	instant = false,
}) => {
	const hp = instant ? 1 : prog(t, at - M.lead, M.heading);
	return (
		<div
			style={{
				...textBase,
				position: 'absolute',
				left: x,
				top: y,
				fontWeight: 800,
				fontSize: 38,
				letterSpacing: '0.05em',
				color: C.white,
				opacity: hp,
				transform: `translateX(${(1 - hp) * -24}px)`,
			}}
		>
			{text}
		</div>
	);
};

// Dark full-screen cutaway with the CFS logo in the same spot as the burned-in one, plus a top-left heading.
export const GraphicFrame: React.FC<{
	from: number;
	to: number;
	heading: string;
	instant?: boolean;
	logo?: boolean; // set false when the source has no burned-in CFS logo at top centre
	children: React.ReactNode;
}> = ({from, to, heading, instant = false, logo = true, children}) => {
	const t = useT(from);
	const push = interpolate(t, [from, to], [1, 1.03], {extrapolateRight: 'clamp'});
	return (
		<AbsoluteFill style={{background}}>
			<AbsoluteFill style={{transform: `scale(${push})`}}>{children}</AbsoluteFill>
			{logo ? <Img src={staticFile('logo-white-blue.png')} style={{position: 'absolute', left: 429, top: 30, width: 222}} /> : null}
			<Heading t={t} at={from + 0.05} text={heading} x={80} y={250} instant={instant} />
		</AbsoluteFill>
	);
};

const SPLIT_SHIFT = 130;

// Split screen: the speaker stays on camera in the top half, a dark graphic panel holds the bottom half.
// The panel is there from the first frame (so the source's burned-in captions never show) and the blue
// divider draws out from the center. Children use panel coordinates (1080 x 960, origin at its top-left).
export const SplitPanel: React.FC<{
	from: number;
	to: number;
	heading: string;
	src?: string;
	shift?: number; // px the speaker is moved up so the face centres in the top half
	logo?: boolean;
	children: React.ReactNode;
}> = ({from, to, heading, src = 'source.mp4', shift = SPLIT_SHIFT, logo = true, children}) => {
	const t = useT(from);
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	// Hold the last frame once the scene's own stretch ends, so the dissolve into the next scene
	// never shows whatever the source cuts to next (often one of its stock clips).
	const last = Math.round((to - from) * fps) - 1;
	const line = prog(t, from, M.panel, soft);
	return (
		<AbsoluteFill style={{backgroundColor: '#000'}}>
			{/* Speaker nudged up so the face sits centered in the top half, with the logo redrawn above it. */}
			<div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 960, overflow: 'hidden'}}>
				<Freeze frame={last} active={frame >= last}>
					<OffthreadVideo
						src={staticFile(src)}
						startFrom={Math.round(from * fps)}
						muted
						style={{position: 'absolute', left: 0, top: -shift, width: 1080, height: 1920}}
					/>
				</Freeze>
			</div>
			{logo ? <Img src={staticFile('logo-white-blue.png')} style={{position: 'absolute', left: 429, top: 30, width: 222}} /> : null}
			<div style={{position: 'absolute', left: 0, top: 960, width: 1080, height: 960, background}}>
				<div
					style={{
						position: 'absolute',
						left: 540 - 540 * line,
						top: 0,
						width: 1080 * line,
						height: 4,
						background: C.blue,
						boxShadow: `0 0 28px ${C.blue}`,
					}}
				/>
				<Heading t={t} at={from + 0.4} text={heading} x={80} y={70} />
				{children}
			</div>
		</AbsoluteFill>
	);
};

export const Label: React.FC<{
	t: number;
	at: number;
	x: number;
	y: number;
	children: React.ReactNode;
	color?: string;
	size?: number;
	weight?: number;
	align?: 'left' | 'center' | 'right';
	outAt?: number;
	dimAt?: number;
	spacing?: number;
}> = ({t, at, x, y, children, color = C.white, size = 30, weight = 800, align = 'center', outAt, dimAt, spacing = 0.04}) => {
	const p = prog(t, at - M.lead);
	const out = outAt === undefined ? 0 : prog(t, outAt, M.out);
	const dim = dimAt === undefined ? 0 : prog(t, dimAt, M.dim);
	const tx = align === 'center' ? '-50%' : align === 'right' ? '-100%' : '0%';
	return (
		<div
			style={{
				...textBase,
				position: 'absolute',
				left: x,
				top: y,
				whiteSpace: 'nowrap',
				textAlign: align,
				fontWeight: weight,
				fontSize: size,
				letterSpacing: `${spacing}em`,
				color,
				opacity: p * (1 - out) * (1 - 0.7 * dim),
				transform: `translate(${tx}, -50%) translateY(${(1 - p) * M.rise - out * 12}px)`,
			}}
		>
			{children}
		</div>
	);
};

// Bottom line under the diagram.
export const Kicker: React.FC<{t: number; at: number; text: string; y?: number; outAt?: number; color?: string}> = ({
	t,
	at,
	text,
	y = 1520,
	outAt,
	color = C.white,
}) => {
	const p = prog(t, at - M.lead);
	const out = outAt === undefined ? 0 : prog(t, outAt, M.out);
	return (
		<div
			style={{
				...textBase,
				position: 'absolute',
				left: 100,
				right: 100,
				top: y,
				textAlign: 'center',
				fontWeight: 800,
				fontSize: 38,
				letterSpacing: '0.03em',
				lineHeight: 1.25,
				textWrap: 'balance',
				color,
				opacity: p * (1 - out),
				transform: `translateY(-50%) translateY(${(1 - p) * M.rise}px)`,
			}}
		>
			{text}
		</div>
	);
};

// Outlined box whose border draws on, then the label fades up.
export const Box: React.FC<{
	t: number;
	at: number;
	cx: number;
	cy: number;
	w: number;
	h: number;
	label: string;
	color?: string;
	toColor?: string;
	colorAt?: number;
	size?: number;
	tint?: boolean;
	dimAt?: number;
	strokeW?: number;
	radius?: number;
}> = ({t, at, cx, cy, w, h, label, color = C.white, toColor, colorAt, size = 38, tint = false, dimAt, strokeW = 4, radius = 10}) => {
	const draw = prog(t, at - M.lead, M.draw, soft);
	const tp = prog(t, at - M.lead + M.textDelay);
	const cp = colorAt === undefined ? 0 : prog(t, colorAt, M.dim);
	const col = toColor ? interpolateColors(cp, [0, 1], [color, toColor]) : color;
	const dim = dimAt === undefined ? 0 : prog(t, dimAt, M.dim);
	const s = strokeW / 2;
	const r = radius;
	const d = `M ${w / 2} ${s} H ${w - s - r} Q ${w - s} ${s} ${w - s} ${s + r} V ${h - s - r} Q ${w - s} ${h - s} ${
		w - s - r
	} ${h - s} H ${s + r} Q ${s} ${h - s} ${s} ${h - s - r} V ${s + r} Q ${s} ${s} ${s + r} ${s} Z`;
	const ev = evolvePath(draw, d);
	const showTint = tint || (toColor === C.blue && cp > 0);
	return (
		<div style={{position: 'absolute', left: cx - w / 2, top: cy - h / 2, width: w, height: h, opacity: 1 - 0.72 * dim}}>
			<svg width={w} height={h} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
				<path d={d} fill={C.boxFill} opacity={draw} />
				{showTint ? <path d={d} fill={C.blueTint} opacity={tint ? tp : cp} /> : null}
				{draw > 0 ? (
					<path
						d={d}
						fill="none"
						stroke={col}
						strokeWidth={strokeW}
						strokeDasharray={ev.strokeDasharray}
						strokeDashoffset={ev.strokeDashoffset}
					/>
				) : null}
			</svg>
			<div
				style={{
					...textBase,
					position: 'absolute',
					inset: 0,
					display: 'flex',
					alignItems: 'center',
					justifyContent: 'center',
					textAlign: 'center',
					padding: '0 28px',
					fontWeight: 800,
					fontSize: size,
					letterSpacing: '0.04em',
					color: col,
					opacity: tp,
					transform: `translateY(${(1 - tp) * 14}px)`,
				}}
			>
				{label}
			</div>
		</div>
	);
};

// SVG arrow (or plain line when head = 0) that draws along any path, head riding the tip.
export const Arrow: React.FC<{
	t: number;
	at: number;
	d: string;
	dur?: number;
	color?: string;
	width?: number;
	head?: number;
	dimAt?: number;
	glow?: boolean;
}> = ({t, at, d, dur = M.arrow, color = C.white, width = 4, head = 18, dimAt, glow = false}) => {
	const p = prog(t, at - M.lead, dur, soft);
	if (p <= 0) return null;
	const len = getLength(d);
	const ev = evolvePath(p, d);
	const tip = pointAt(d, len * p);
	const tan = tangentAt(d, len * p);
	const ang = (Math.atan2(tan.y, tan.x) * 180) / Math.PI;
	const dim = dimAt === undefined ? 0 : prog(t, dimAt, M.dim);
	return (
		<g opacity={1 - 0.72 * dim} style={glow ? {filter: `drop-shadow(0 0 10px ${C.blue}88)`} : undefined}>
			<path
				d={d}
				fill="none"
				stroke={color}
				strokeWidth={width}
				strokeLinecap="butt"
				strokeDasharray={ev.strokeDasharray}
				strokeDashoffset={ev.strokeDashoffset}
			/>
			{head > 0 ? (
				<path
					d={`M ${head * 0.25} 0 L ${-head * 0.85} ${-head * 0.55} L ${-head * 0.85} ${head * 0.55} Z`}
					transform={`translate(${tip.x} ${tip.y}) rotate(${ang})`}
					fill={color}
				/>
			) : null}
		</g>
	);
};

// Bar that grows up from a baseline.
export const Bar: React.FC<{
	t: number;
	at: number;
	x: number;
	baseY: number;
	w: number;
	h: number;
	color?: string;
	toColor?: string;
	colorAt?: number;
	dimAt?: number;
	dur?: number;
}> = ({t, at, x, baseY, w, h, color = C.lightGray, toColor, colorAt, dimAt, dur = M.bar}) => {
	const p = prog(t, at - M.lead, dur);
	const cp = colorAt === undefined ? 0 : prog(t, colorAt, M.dim);
	const col = toColor ? interpolateColors(cp, [0, 1], [color, toColor]) : color;
	const dim = dimAt === undefined ? 0 : prog(t, dimAt, M.dim);
	const hh = h * p;
	if (hh <= 0.5) return null;
	return <rect x={x - w / 2} y={baseY - hh} width={w} height={hh} rx={6} fill={col} opacity={1 - 0.7 * dim} />;
};

export const Dot: React.FC<{t: number; at: number; x: number; y: number; r?: number; color?: string; glow?: boolean}> = ({
	t,
	at,
	x,
	y,
	r = 12,
	color = C.white,
	glow = false,
}) => {
	const p = prog(t, at - M.lead, M.pop, popOut);
	if (p <= 0) return null;
	return (
		<circle
			cx={x}
			cy={y}
			r={r * p}
			fill={color}
			style={glow ? {filter: `drop-shadow(0 0 12px ${C.blue})`} : undefined}
		/>
	);
};

// Faint horizontal guide lines that fade in behind a chart.
export const Grid: React.FC<{t: number; at: number; x1: number; x2: number; ys: number[]}> = ({t, at, x1, x2, ys}) => (
	<g opacity={prog(t, at, 2.0)}>
		{ys.map((y) => (
			<line key={y} x1={x1} x2={x2} y1={y} y2={y} stroke={C.grid} strokeWidth={2} />
		))}
	</g>
);

export const Svg: React.FC<{children: React.ReactNode; height?: number}> = ({children, height = 1920}) => (
	<svg
		width={1080}
		height={height}
		viewBox={`0 0 1080 ${height}`}
		style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}
	>
		{children}
	</svg>
);

// Partial path helper: dash settings that show the path from 0 to `p` of its length.
export const partial = (d: string, p: number) => evolvePath(Math.max(0, Math.min(1, p)), d);
