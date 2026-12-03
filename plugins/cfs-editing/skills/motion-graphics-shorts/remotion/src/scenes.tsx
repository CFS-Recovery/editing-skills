import React from 'react';
import {interpolateColors} from 'remotion';
import {getLength} from '@remotion/paths';
import {C, M, popOut, prog, soft} from './brand';
import {L} from './copy';
import {BrandEndCard, FullVideoCard} from './shared';
import {Arrow, Bar, Box, Dot, GraphicFrame, Grid, Kicker, Label, SplitPanel, Svg, partial, pointAt, useT} from './primitives';

// All cue times below are seconds in the source video, taken from the Whisper word timings.
// Entrances start M.lead early (inside the primitives), so each element has settled by its word.
// v3 pacing rule: one move at a time, nothing quicker than about a second.

type SceneProps = {from: number; to: number};

const glow = (color: string, px = 12) => ({filter: `drop-shadow(0 0 ${px}px ${color})`});

// ---------- G1: the thought spiral speeds up, catch it at the start ----------

const CURVE = (() => {
	const k = 3.4;
	const parts: string[] = [];
	for (let i = 0; i <= 120; i++) {
		const u = i / 120;
		const x = 160 + 780 * u;
		const y = 1270 - 610 * ((Math.exp(k * u) - 1) / (Math.exp(k) - 1));
		parts.push(`${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`);
	}
	return parts.join(' ');
})();
const CURVE_LEN = getLength(CURVE);
const CURVE_AREA = `${CURVE} L 940 1300 L 160 1300 Z`;

// Draw progress along the curve: slow and steady through "a single thought... a handful",
// then gently accelerating through "speeding up", finishing at 8.4s.
const curveProgress = (t: number) => {
	if (t <= 3.95) return 0;
	if (t <= 5.6) return (0.2 * (t - 3.95)) / 1.65;
	if (t >= 8.4) return 1;
	const s = (t - 5.6) / 2.8;
	const a = 0.424;
	return 0.2 + 0.8 * (a * s + (1 - a) * s * s);
};

export const G1Momentum: React.FC<SceneProps> = ({from, to}) => {
	const t = useT(from);
	const c = L.g1;
	const Lp = curveProgress(t);
	const tip = pointAt(CURVE, CURVE_LEN * Lp);
	const d1 = pointAt(CURVE, CURVE_LEN * 0.06);
	const d2 = pointAt(CURVE, CURVE_LEN * 0.2);
	const focus = prog(t, 8.3, M.dim);
	const curveCol = interpolateColors(focus, [0, 1], [C.white, '#555A60']);
	const dotCol = interpolateColors(focus, [0, 1], [C.white, C.blue]);
	const main = partial(CURVE, Lp);
	const early = partial(CURVE, 0.2 * prog(t, 8.35, 1.6));
	const tipVisible = Lp > 0 && t < 9.4;
	const uturn = `M ${d2.x + 12} ${d2.y - 10} C ${d2.x + 120} ${d2.y - 120}, ${d2.x + 225} ${d2.y - 70}, ${d2.x + 225} 1286`;
	return (
		<GraphicFrame from={from} to={to} heading={c.heading}>
			<Svg>
				<defs>
					<linearGradient id="g1area" x1="0" y1="0" x2="0" y2="1">
						<stop offset="0%" stopColor={C.blue} stopOpacity={0.28} />
						<stop offset="100%" stopColor={C.blue} stopOpacity={0} />
					</linearGradient>
					<clipPath id="g1clip">
						<rect x={0} y={0} width={Math.max(0, tip.x)} height={1920} />
					</clipPath>
				</defs>
				<Grid t={t} at={3.85} x1={110} x2={960} ys={[1135, 970, 805, 640]} />
				<rect x={125} y={990} width={250} height={310} fill={C.blueTint} opacity={prog(t, 8.35, 1.6)} />
				<Arrow t={t} at={4.0} d="M 110 1300 L 960 1300" color={C.dim} width={3} head={14} />
				<Arrow t={t} at={4.0} d="M 110 1300 L 110 620" color={C.dim} width={3} head={14} />
				{Lp > 0 ? (
					<path d={CURVE_AREA} fill="url(#g1area)" clipPath="url(#g1clip)" opacity={1 - 0.75 * focus} />
				) : null}
				{Lp > 0 ? (
					<path
						d={CURVE}
						fill="none"
						stroke={curveCol}
						strokeWidth={6}
						strokeLinecap="round"
						strokeLinejoin="round"
						strokeDasharray={main.strokeDasharray}
						strokeDashoffset={main.strokeDashoffset}
					/>
				) : null}
				{focus > 0 ? (
					<path
						d={CURVE}
						fill="none"
						stroke={C.blue}
						strokeWidth={8}
						strokeLinecap="round"
						strokeDasharray={early.strokeDasharray}
						strokeDashoffset={early.strokeDashoffset}
						style={glow(`${C.blue}aa`, 10)}
					/>
				) : null}
				<Dot t={t} at={4.45} x={d1.x} y={d1.y} r={13} color={dotCol} />
				<Dot t={t} at={5.6} x={d2.x} y={d2.y} r={13} color={dotCol} />
				{tipVisible ? (
					<circle cx={tip.x} cy={tip.y} r={9} fill={C.white} opacity={1 - prog(t, 8.4, M.out)} style={glow(C.blueLight)} />
				) : null}
				<Arrow t={t} at={4.5} d={`M ${d1.x} 1176 L ${d1.x} ${d1.y - 18}`} color={C.dim} width={2} head={0} />
				<Arrow t={t} at={9.3} d={uturn} color={C.blue} width={5} head={20} glow />
			</Svg>
			<Label t={t} at={4.3} x={132} y={622} align="left" color={C.gray} size={24}>
				{c.yAxis}
			</Label>
			<Label t={t} at={4.3} x={960} y={1342} align="right" color={C.gray} size={24}>
				{c.xAxis}
			</Label>
			<Label t={t} at={4.45} x={d1.x + 10} y={1150} size={28}>
				{c.tag1}
			</Label>
			<Label t={t} at={7.1} x={940} y={606} align="right" size={30}>
				{c.tag3}
			</Label>
			<Box t={t} at={8.45} cx={290} cy={882} w={330} h={96} size={30} label={c.callout} color={C.blue} tint />
			<Kicker t={t} at={8.6} text={c.kicker} />
			<Label t={t} at={9.5} x={d2.x + 252} y={1250} align="left" color={C.blue} size={26}>
				{c.turnLabel}
			</Label>
		</GraphicFrame>
	);
};

// ---------- G2: anxiety in recovery vs fully thriving (built once, called back later) ----------

export const G2Anxiety: React.FC<SceneProps & {callback?: boolean}> = ({from, to, callback = false}) => {
	const t = useT(from);
	const c = L.g2;
	const tb = callback ? 999 : t; // build cues are already finished in the callback
	const appear = prog(tb, 15.0 - M.lead, M.dim);
	const shrink = prog(tb, 15.6, 1.4, soft);
	const ghostH = Math.max(8, 440 * (1 - shrink));
	const ghostCol = interpolateColors(shrink, [0, 1], [C.white, C.blue]);
	const bDim = callback ? 1 - 0.7 * prog(t, 23.3, M.dim) : 1;
	const aOutline = callback ? prog(t, 24.7, M.dim) : 0;
	return (
		<GraphicFrame from={from} to={to} heading={c.heading} instant={callback}>
			<Svg>
				<Grid t={tb} at={10.95} x1={120} x2={960} ys={[1150, 1040, 930, 820]} />
				<Arrow t={tb} at={11.0} d="M 120 1260 L 960 1260" color={C.dim} width={3} head={0} />
				<Bar t={tb} at={11.3} x={350} baseY={1260} w={300} h={440} />
				{aOutline > 0 ? (
					<rect
						x={350 - 150 - 7}
						y={1260 - 440 - 7}
						width={314}
						height={454}
						rx={10}
						fill="none"
						stroke={C.blue}
						strokeWidth={5}
						opacity={aOutline}
						style={glow(`${C.blue}99`, 14)}
					/>
				) : null}
				{appear > 0 ? (
					<g opacity={appear * bDim}>
						<rect
							x={580}
							y={1260 - ghostH}
							width={300}
							height={ghostH}
							rx={6}
							fill={C.blue}
							fillOpacity={shrink}
							stroke={ghostCol}
							strokeOpacity={1 - 0.4 * (1 - shrink)}
							strokeWidth={3}
							strokeDasharray={shrink < 1 ? '14 10' : undefined}
							style={shrink > 0.9 ? glow(`${C.blue}cc`, 14) : undefined}
						/>
					</g>
				) : null}
				{callback ? <Arrow t={t} at={25.1} d="M 350 722 L 350 798" dur={1.2} color={C.blue} width={4} head={16} /> : null}
			</Svg>
			<Label t={tb} at={12.85} x={350} y={872} color={C.ink} size={25}>
				{c.barAInside}
			</Label>
			<Label t={tb} at={11.6} x={350} y={1306} size={30}>
				{c.barALabel}
			</Label>
			<div style={{opacity: bDim}}>
				<Label t={tb} at={15.4} x={730} y={1306} size={30} color={C.blue}>
					{c.barBLabel}
				</Label>
				<Label t={tb} at={16.2} x={730} y={1206} size={36} color={C.blue}>
					{c.barBValue}
				</Label>
			</div>
			{callback ? (
				<Label t={t} at={24.9} x={350} y={690} size={32} color={C.blue}>
					{L.g2b.callout}
				</Label>
			) : (
				<Kicker t={t} at={15.34} text={c.kicker} />
			)}
		</GraphicFrame>
	);
};

// ---------- S1: split screen, Miguel's path from years ago to zero anxiety ----------

const S1_PATH = (() => {
	const parts: string[] = [];
	for (let i = 0; i <= 120; i++) {
		const u = i / 120;
		const x = 150 + 780 * u;
		const y = 600 - 220 * u + 42 * Math.sin(2 * Math.PI * 2.5 * u) * (1 - 0.35 * u);
		parts.push(`${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`);
	}
	return parts.join(' ');
})();

// "Like at this stage, I have zero anxiety (18.8)... but that was several years ago (21.6)."
// The destination shows first, then the path draws in from years ago.
export const S1Journey: React.FC<SceneProps> = ({from, to}) => {
	const t = useT(from);
	const c = L.s1;
	const draw = prog(t, 19.0, 2.8, soft);
	const pd = partial(S1_PATH, draw);
	const end = pointAt(S1_PATH, getLength(S1_PATH));
	return (
		<SplitPanel from={from} to={to} heading={c.heading}>
			<Svg height={960}>
				<Arrow t={t} at={18.9} d="M 150 700 L 930 700" color={C.dim} width={3} head={14} />
				{draw > 0 ? (
					<path
						d={S1_PATH}
						fill="none"
						stroke={C.blue}
						strokeWidth={6}
						strokeLinecap="round"
						strokeLinejoin="round"
						strokeDasharray={pd.strokeDasharray}
						strokeDashoffset={pd.strokeDashoffset}
						style={glow(`${C.blue}99`, 10)}
					/>
				) : null}
				<Dot t={t} at={18.9} x={150} y={600} r={14} color={C.white} />
				<Dot t={t} at={18.7} x={end.x} y={end.y} r={16} color={C.blue} glow />
			</Svg>
			<Label t={t} at={18.7} x={end.x + 14} y={end.y - 58} align="right" size={32} color={C.blue}>
				{c.endLabel}
			</Label>
			<Label t={t} at={20.0} x={540} y={760} size={26} color={C.lightGray}>
				{c.spanLabel}
			</Label>
			<Label t={t} at={21.0} x={150} y={652} align="left" size={28}>
				{c.startLabel}
			</Label>
		</SplitPanel>
	);
};

// ---------- G3: thoughts stay inside a manageable range ----------

const WAVE = (() => {
	const parts: string[] = [];
	for (let i = 0; i <= 200; i++) {
		const u = i / 200;
		const x = 140 + 800 * u;
		const y = 940 + 95 * Math.sin(2 * Math.PI * 3.2 * u + 0.4) + 28 * Math.sin(2 * Math.PI * 7.3 * u + 1.3);
		parts.push(`${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`);
	}
	return parts.join(' ');
})();
const WAVE_LEN = getLength(WAVE);

export const G3Range: React.FC<SceneProps> = ({from, to}) => {
	const t = useT(from);
	const c = L.g3;
	const w = prog(t, 28.2, 3.8, soft);
	const wd = partial(WAVE, w);
	const tip = pointAt(WAVE, WAVE_LEN * w);
	const band = prog(t, 30.4, 1.8, soft);
	const top = prog(t, 27.8 - M.lead, 1.6);
	const half = 150 * band;
	return (
		<GraphicFrame from={from} to={to} heading={c.heading}>
			<Svg>
				{top > 0 ? (
					<g opacity={top}>
						<rect x={120} y={560} width={840} height={230} fill="rgba(255,255,255,0.025)" />
						<line x1={120} x2={960} y1={790} y2={790} stroke={C.dim} strokeWidth={2} strokeDasharray="10 12" />
					</g>
				) : null}
				{band > 0 ? (
					<g opacity={band}>
						<rect x={120} y={940 - half} width={840} height={half * 2} fill={C.blueTint} />
						<line x1={120} x2={960} y1={940 - half} y2={940 - half} stroke={C.blue} strokeWidth={3} strokeDasharray="16 12" />
						<line x1={120} x2={960} y1={940 + half} y2={940 + half} stroke={C.blue} strokeWidth={3} strokeDasharray="16 12" />
					</g>
				) : null}
				<Arrow t={t} at={26.6} d="M 120 1300 L 960 1300" color={C.dim} width={3} head={0} />
				{w > 0 ? (
					<path
						d={WAVE}
						fill="none"
						stroke={C.white}
						strokeWidth={6}
						strokeLinecap="round"
						strokeLinejoin="round"
						strokeDasharray={wd.strokeDasharray}
						strokeDashoffset={wd.strokeDashoffset}
					/>
				) : null}
				{w > 0 && w < 1 ? <circle cx={tip.x} cy={tip.y} r={9} fill={C.white} style={glow(C.blueLight)} /> : null}
			</Svg>
			<Label t={t} at={27.9} x={120} y={612} align="left" color={C.gray} size={24}>
				{c.topZone}
			</Label>
			<Label t={t} at={27.0} x={120} y={1340} align="left" color={C.gray} size={26}>
				{c.baseline}
			</Label>
			<Label t={t} at={30.7} x={120} y={752} align="left" color={C.blue} size={32}>
				{c.band}
			</Label>
			<Kicker t={t} at={26.8} text={c.kicker} />
		</GraphicFrame>
	);
};

// ---------- S2: split screen, something tiny turns racing thoughts around ----------

export const S2Tiny: React.FC<SceneProps> = ({from, to}) => {
	const t = useT(from);
	const c = L.s2;
	const sq = prog(t, 34.9 - M.lead, M.pop, popOut);
	return (
		<SplitPanel from={from} to={to} heading={c.heading}>
			<Svg height={960}>
				<Arrow t={t} at={34.1} d="M 540 398 L 540 528" dur={1.4} color={C.dim} width={3} head={0} />
				{sq > 0 ? (
					<rect
						x={540 - 22 * sq}
						y={560 - 22 * sq}
						width={44 * sq}
						height={44 * sq}
						rx={6}
						fill={C.blue}
						style={glow(C.blue, 16)}
					/>
				) : null}
			</Svg>
			<Box t={t} at={33.4} cx={540} cy={330} w={600} h={130} size={40} label={c.bigBox} />
			<Label t={t} at={34.7} x={590} y={560} align="left" size={30} color={C.blue}>
				{c.tinyLabel}
			</Label>
		</SplitPanel>
	);
};

// ---------- G4: something small turns the train of thought around ----------

const BreathDot: React.FC<{t: number; at: number; x: number}> = ({t, at, x}) => {
	const ring = prog(t, 36.7 - M.lead);
	const fill = prog(t, at - M.lead, M.pop);
	const breathe = t > 38.6 ? 1 + 0.1 * Math.sin((2 * Math.PI * (t - 38.6)) / 3.2) : 1;
	return (
		<g transform={`translate(${x} 1062) scale(${breathe})`}>
			<circle r={22} fill="none" stroke={C.blue} strokeWidth={3} opacity={ring} />
			<circle r={22 * fill} fill={C.blue} style={glow(`${C.blue}99`, 10)} />
		</g>
	);
};

export const G4TurnAround: React.FC<SceneProps> = ({from, to}) => {
	const t = useT(from);
	const c = L.g4;
	const cont = prog(t, 39.5 - M.lead);
	return (
		<GraphicFrame from={from} to={to} heading={c.heading}>
			<Svg>
				<Arrow t={t} at={36.4} d="M 540 664 L 540 842" dur={1.4} color={C.white} width={4} head={18} />
				<BreathDot t={t} at={36.75} x={430} />
				<BreathDot t={t} at={37.1} x={540} />
				<BreathDot t={t} at={37.5} x={650} />
				{cont > 0 ? (
					<rect
						x={140}
						y={812}
						width={800}
						height={306}
						rx={18}
						fill="none"
						stroke={C.blue}
						strokeWidth={3}
						strokeDasharray="18 12"
						opacity={cont}
						transform={`translate(540 965) scale(${0.97 + 0.03 * cont}) translate(-540 -965)`}
					/>
				) : null}
				<Arrow t={t} at={40.6} d="M 942 965 C 1030 965, 1030 600, 868 600" color={C.blue} width={5} head={20} glow />
			</Svg>
			<Box t={t} at={36.1} cx={540} cy={600} w={640} h={120} size={36} label={c.topBox} toColor={C.blue} colorAt={40.9} />
			<Box t={t} at={36.7} cx={540} cy={925} w={700} h={150} size={46} label={c.mainBox} color={C.blue} tint />
			<Kicker t={t} at={38.3} text={c.kicker} />
			<Label t={t} at={39.7} x={540} y={1162} color={C.blue} size={32}>
				{c.container}
			</Label>
			<Label t={t} at={41.0} x={975} y={782} align="right" color={C.blue} size={26}>
				{c.returnLabel}
			</Label>
		</GraphicFrame>
	);
};

// ---------- G5: the earlier you catch it, the smaller the fix (plus the full-video card) ----------

export const G5Earlier: React.FC<SceneProps> = ({from, to}) => {
	const t = useT(from);
	const c = L.g5;
	const earlyCol = interpolateColors(prog(t, 43.6, M.dim), [0, 1], [C.white, C.blue]);
	return (
		<GraphicFrame from={from} to={to} heading={c.heading}>
			<Svg>
				<Grid t={t} at={42.65} x1={120} x2={960} ys={[960, 860, 760, 660]} />
				<Arrow t={t} at={42.7} d="M 120 1060 L 960 1060" color={C.dim} width={3} head={0} />
				<Bar t={t} at={42.75} x={260} baseY={1060} w={210} h={110} toColor={C.blue} colorAt={43.6} />
				<Bar t={t} at={42.95} x={540} baseY={1060} w={210} h={290} dimAt={44.6} />
				<Bar t={t} at={43.15} x={820} baseY={1060} w={210} h={500} dimAt={44.6} />
				<Arrow t={t} at={43.9} d="M 260 868 L 260 932" dur={1.2} color={C.blue} width={4} head={16} />
			</Svg>
			<Label t={t} at={42.9} x={120} y={508} align="left" color={C.gray} size={24}>
				{c.yAxis}
			</Label>
			<Label t={t} at={42.9} x={260} y={1100} size={30} color={earlyCol}>
				{c.bar1}
			</Label>
			<Label t={t} at={43.1} x={540} y={1100} size={30} dimAt={44.6}>
				{c.bar2}
			</Label>
			<Label t={t} at={43.3} x={820} y={1100} size={30} dimAt={44.6}>
				{c.bar3}
			</Label>
			<Label t={t} at={43.7} x={260} y={836} size={30} color={C.blue}>
				{c.callout}
			</Label>
			<Kicker t={t} at={44.42} y={1180} text={c.kicker} />
			<Label t={t} at={45.0} x={540} y={1286} size={28} weight={700}>
				{c.cardLabel}
			</Label>
			<FullVideoCard t={t} at={44.9} src="full-video-thumb.png" />
		</GraphicFrame>
	);
};

// ---------- End card ----------

export const EndCard: React.FC<SceneProps> = (p) => <BrandEndCard {...p} copy={L.end} />;
