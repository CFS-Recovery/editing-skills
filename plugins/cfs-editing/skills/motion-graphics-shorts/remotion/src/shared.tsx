import React from 'react';
import {AbsoluteFill, Img, interpolate, staticFile} from 'remotion';
import {C, M, prog, soft} from './brand';
import {Box, Kicker, Label, Svg, partial, useT} from './primitives';

const glow = (color: string, px = 12) => ({filter: `drop-shadow(0 0 ${px}px ${color})`});

// Thumbnail card for the long video, sliding up under the chart (replaces the source's own promo overlay).
// v1 layout by default; v2 edits pass y={1140} w={560} to keep it in the Reels safe zone (bottom edge 1441, 1458 at
// KitFrame's full 1.035 push-in).
// aspect: height / width. The default (0.538) is the older promo crops'; pass 9 / 16 for a full YouTube thumbnail so none of
// its text gets trimmed (QA Oct 26).
export const FullVideoCard: React.FC<{t: number; at: number; src: string; y?: number; w?: number; aspect?: number}> = ({t, at, src, y = 1320, w = 580, aspect = 0.538}) => {
	const card = prog(t, at, 1.6, soft);
	if (card <= 0) return null;
	return (
		<div
			style={{
				position: 'absolute',
				left: 540 - w / 2,
				top: y,
				width: w,
				height: Math.round(w * aspect),
				borderRadius: 16,
				overflow: 'hidden',
				border: `3px solid ${C.blue}`,
				boxShadow: `0 24px 70px rgba(0,162,254,0.28)`,
				opacity: card,
				transform: `translateY(${(y < 1300 ? -24 : 50) * (1 - card)}px) scale(${0.97 + 0.03 * card})`, // v2 (safe-zone y): settles from above
			}}
		>
			<Img src={staticFile(src)} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
		</div>
	);
};

const END_CURVE = 'M -20 1700 C 260 1690, 420 1560, 620 1540 S 940 1500, 1100 1470';

// Branded close: logo, tagline, call to action and the apply URL. Replaces the source's plain black card.
export const BrandEndCard: React.FC<{from: number; to: number; copy: {tagline: string; cta: string; url: string}}> = ({
	from,
	to,
	copy,
}) => {
	const t = useT(from);
	const push = interpolate(t, [from, to], [1, 1.03]);
	const logo = prog(t, from + 0.1, 2.2, soft);
	const line = partial(END_CURVE, prog(t, from + 0.2, 3.6, soft));
	const underline = prog(t, from + 1.8, 1.6, soft);
	return (
		<AbsoluteFill style={{background: `radial-gradient(110% 70% at 50% 45%, ${C.bgGlow} 0%, ${C.bg} 70%)`}}>
			<AbsoluteFill style={{transform: `scale(${push})`}}>
				<Svg>
					<path
						d={END_CURVE}
						fill="none"
						stroke={C.blue}
						strokeWidth={5}
						strokeLinecap="round"
						opacity={0.35}
						strokeDasharray={line.strokeDasharray}
						strokeDashoffset={line.strokeDashoffset}
						style={glow(`${C.blue}88`, 12)}
					/>
					<line
						x1={540 - 90 * underline}
						x2={540 + 90 * underline}
						y1={1040}
						y2={1040}
						stroke={C.blue}
						strokeWidth={5}
						strokeLinecap="round"
					/>
				</Svg>
				<Img
					src={staticFile('logo-white-blue.png')}
					style={{
						position: 'absolute',
						left: 540 - 300,
						top: 700,
						width: 600,
						opacity: logo,
						transform: `scale(${0.97 + 0.03 * logo})`,
					}}
				/>
				<Kicker t={t} at={from + 1.0} y={970} text={copy.tagline} />
				<Label t={t} at={from + 2.4} x={540} y={1170} size={30} weight={700} color={C.lightGray}>
					{copy.cta}
				</Label>
				<Box t={t} at={from + 2.4} cx={540} cy={1255} w={660} h={100} size={32} label={copy.url} color={C.blue} tint />
			</AbsoluteFill>
		</AbsoluteFill>
	);
};

// Checklist row: the outline draws first (at `frameAt`), then the box fills blue, a tick draws and the label fades up (at `at`).
export const CheckRow: React.FC<{t: number; frameAt: number; at: number; x: number; y: number; label: string; size?: number}> = ({
	t,
	frameAt,
	at,
	x,
	y,
	label,
	size = 34,
}) => {
	const frame = prog(t, frameAt - M.lead, M.fade, soft);
	const fill = prog(t, at - M.lead, M.dim, soft);
	const tick = partial('M 12 25 L 21 34 L 38 15', prog(t, at - M.lead + 0.5, 1.4, soft));
	if (frame <= 0) return null;
	return (
		<>
			<svg width={50} height={50} style={{position: 'absolute', left: x, top: y - 25, overflow: 'visible', opacity: frame}}>
				<rect x={2} y={2} width={46} height={46} rx={10} fill={C.blue} fillOpacity={fill} stroke={fill > 0 ? C.blue : C.dim} strokeWidth={3} />
				{fill > 0 ? (
					<path
						d="M 12 25 L 21 34 L 38 15"
						fill="none"
						stroke={C.white}
						strokeWidth={5}
						strokeLinecap="round"
						strokeLinejoin="round"
						strokeDasharray={tick.strokeDasharray}
						strokeDashoffset={tick.strokeDashoffset}
					/>
				) : null}
			</svg>
			<Label t={t} at={at} x={x + 76} y={y} align="left" size={size}>
				{label}
			</Label>
		</>
	);
};
