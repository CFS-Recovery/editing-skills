import React from 'react';
import {AbsoluteFill, Audio, interpolate, OffthreadVideo, Sequence, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, FONT, prog, soft} from '../brand';
import {useT} from '../primitives';
import {blueGlow, CapChunk, CAP_Y, captionLines, CapLine, clamp, P, Seg, Window} from './adkit';

// Shared pieces for the Oct 30 client re-cuts of the feature ads (12b v10, 12c v5, 12d v5, 12e v5). Everything here is
// feature-12b-v9.tsx's approach (Miguel on v9: "this is amazing"), lifted out so four ads use one copy:
// - ONE block of clients, hard cuts between them, spliced into Miguel's voice at one sentence end (`at`): the feature lines,
//   then the same people again in the same order saying what they can do now (wins, about half the length);
// - a name card "Academy member" on every client, "Individual results vary." from the first client to the end;
// - captions on every spoken word that never cross a cut (CutCaptions);
// - the v9 Hook: his head sits below the headline.
// No `composition` export: Root only registers ads.

export type Insert = {at: number; dur: number; src: string; srcIn: number};
export type Client = {clip: string; name: string; print?: string[]};

// ---------- time maps: every insert shares one splice point, so this is v9's shifter ----------
export const blockTime = (inserts: Insert[]) => {
	// v1 voice time -> final time. A cue at the splice lands after the block; `shEnd` keeps a scene end before it.
	const sh = (t: number) => t + inserts.filter((i) => i.at <= t + 1e-6).reduce((a, i) => a + i.dur, 0);
	const shEnd = (t: number) => t + inserts.filter((i) => i.at < t - 1e-6).reduce((a, i) => a + i.dur, 0);
	// final time -> v1 voice time (inside the block: the splice point), for scenes that the block splits
	const unsh = (t: number) => {
		let d = 0;
		for (const i of inserts) {
			const s0 = i.at + d;
			if (t < s0) break;
			if (t < s0 + i.dur) return i.at;
			d += i.dur;
		}
		return t - d;
	};
	// every cutaway's start and end, final seconds
	const cuts = (() => {
		let d = 0;
		return inserts.flatMap((ins) => {
			const a = ins.at + d;
			d += ins.dur;
			return [a, a + ins.dur];
		});
	})();
	return {sh, shEnd, unsh, cuts};
};

// ---------- the edit: a per-segment dissolve, so the block can cut in quickly ----------
export type Seg2 = Seg & {xf?: number};
const FadeIn: React.FC<{frames: number; children: React.ReactNode}> = ({frames, children}) => {
	const frame = useCurrentFrame();
	const opacity = frames <= 0 ? 1 : interpolate(frame, [0, frames], [0, 1], {...clamp, easing: soft});
	return <AbsoluteFill style={{opacity}}>{children}</AbsoluteFill>;
};
export const BlockEdit: React.FC<{voice: string; segments: Seg2[]; overlays?: React.ReactNode}> = ({voice, segments, overlays}) => {
	const {fps} = useVideoConfig();
	return (
		<AbsoluteFill style={{backgroundColor: '#000'}}>
			<Audio src={staticFile(voice)} />
			{segments.map(({src: [a, b], scene: SceneC}, i) => {
				const f0 = Math.round(a * fps);
				const f1 = Math.round(b * fps);
				const next = segments[i + 1];
				const tail = next ? Math.round((next.xf ?? 0.8) * fps) : 0; // stay up while the next one dissolves in
				const xf = Math.round((segments[i].xf ?? 0.8) * fps);
				return (
					<Sequence key={i} from={f0} durationInFrames={f1 - f0 + tail}>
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

// Scenes are written in v1 voice time. A scene the block splits picks up where it left off; the block's dissolve in is 0.12 s,
// hard cuts between clients.
export type Base = {a: number; b: number; scene: React.FC<P>};
export const blockSegments = (base: Base[], inserts: Insert[], cuts: React.FC<P>[], tail: [number, number], tailScene: React.FC<P>): Seg2[] => {
	const {sh, shEnd} = blockTime(inserts);
	const out: Seg2[] = [];
	const block = (at: number) => {
		let a = shEnd(at);
		inserts.forEach((ins, n) => {
			if (Math.abs(ins.at - at) > 1e-6) return;
			out.push({src: [a, a + ins.dur], scene: cuts[n], xf: a === shEnd(at) ? 0.12 : 0});
			a += ins.dur;
		});
	};
	const ats = [...new Set(inserts.map((i) => i.at))];
	for (const s of base) {
		let a = s.a;
		const startXf = out.length && ats.some((at) => Math.abs(at - s.a) < 1e-6) ? 0.12 : undefined;
		for (const at of ats.filter((x) => x > s.a + 1e-6 && x < s.b - 1e-6)) {
			out.push({src: [sh(a), shEnd(at)], scene: s.scene, xf: a === s.a ? startXf : 0.12});
			block(at);
			a = at;
		}
		out.push({src: [sh(a), shEnd(s.b)], scene: s.scene, xf: a === s.a ? startXf : 0.12});
		if (ats.some((at) => Math.abs(at - s.b) < 1e-6)) block(s.b);
	}
	out.push({src: tail, scene: tailScene});
	return out;
};

// ---------- the client cutaway: full screen, a slow push-in, a name card ----------
export const NameCard: React.FC<{t: number; at: number; name: string; role: string}> = ({t, at, name, role}) => {
	const p = prog(t, at + 0.05, 0.35, soft);
	return (
		<div style={{position: 'absolute', left: 44, top: 742, opacity: p, transform: `translateX(${(1 - p) * -14}px)`, fontFamily: FONT}}>
			<div style={{display: 'flex', alignItems: 'stretch', gap: 14}}>
				<div style={{width: 5, borderRadius: 3, background: C.blue, boxShadow: blueGlow(0.6, 12)}} />
				<div style={{padding: '10px 20px 10px 16px', borderRadius: 12, background: 'rgba(13,13,13,0.72)', boxShadow: 'inset 0 0 0 1.5px rgba(255,255,255,0.12)'}}>
					<div style={{fontWeight: 800, fontSize: 38, color: C.white, lineHeight: 1.1}}>{name}</div>
					<div style={{fontWeight: 600, fontSize: 26, color: C.blueLight, letterSpacing: '0.06em', textTransform: 'uppercase', marginTop: 2}}>{role}</div>
				</div>
			</div>
		</div>
	);
};
// Miguel, Oct 30: "Academy member" for everyone. Audio is in the voice track (level-matched), so the video plays muted.
export const makeCutaway = (inserts: Insert[], clients: Client[], n: number): React.FC<P> => {
	const Cut: React.FC<P> = ({from, to}) => {
		const t = useT(from);
		const ins = inserts[n];
		const card = clients.find((c) => ins.src.includes(c.clip)) ?? clients[n];
		const z = interpolate(t, [from, to], [1.0, 1.04], clamp);
		return (
			<AbsoluteFill style={{background: '#000'}}>
				<AbsoluteFill style={{transform: `scale(${z})`, transformOrigin: '50% 40%'}}>
					<OffthreadVideo src={staticFile(ins.src)} startFrom={Math.round(ins.srcIn * 30)} muted style={{width: 1080, height: 1080}} />
				</AbsoluteFill>
				<AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,0) 62%, rgba(0,0,0,0.35) 100%)'}} />
				<NameCard t={t} at={from} name={card.name} role="Academy member" />
			</AbsoluteFill>
		);
	};
	return Cut;
};

// Small print, bottom right: the results line from the first cutaway through to the end. No perk lines (Miguel, Oct 30).
// `lines` adds a line for a clip that needs one while it plays (12c's weekday line on the message clips).
export const PrintStack: React.FC<{inserts: Insert[]; results: string; lines?: Record<string, string[]>}> = ({inserts, results, lines = {}}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const t = frame / fps;
	const first = inserts[0].at;
	if (t < first) return null;
	let d = 0;
	let extra: string[] = [];
	let at = first;
	for (const ins of inserts) {
		const a = ins.at + d;
		if (t >= a - 0.05 && t < a + ins.dur + 0.3) {
			extra = Object.entries(lines).find(([k]) => ins.src.includes(k))?.[1] ?? [];
			at = a;
		}
		d += ins.dur;
	}
	return (
		<div style={{position: 'absolute', right: 30, bottom: 22, maxWidth: 1000, textAlign: 'right', whiteSpace: 'nowrap', fontFamily: FONT, fontWeight: 600, fontSize: 28, lineHeight: 1.25, color: 'rgba(233,236,239,0.86)', textShadow: '0 2px 8px rgba(0,0,0,0.9)'}}>
			{extra.map((l) => (
				<div key={l} style={{opacity: prog(t, at - 0.05, 0.15, soft)}}>
					{l}
				</div>
			))}
			<div style={{opacity: interpolate(t, [first, first + 0.12], [0, 1], {...clamp, easing: soft})}}>{results}</div>
		</div>
	);
};

// ---------- captions that never cross a cut (v9) ----------
// adkit's Captions look and grouping, with three changes: chunks are grouped into lines only within one stretch between
// cuts, a line ends at the next cut, and a line that starts right after a cut waits until the quick dissolve has mostly played.
export const CutCaptions: React.FC<{captions: CapChunk[]; cuts: number[]}> = ({captions, cuts}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const t = frame / fps;
	const lines = React.useMemo(() => {
		const stretch = (c: CapChunk) => cuts.filter((x) => x <= c.words[0].s + 1e-6).length;
		const groups: CapChunk[][] = [];
		for (const c of captions) (groups[stretch(c)] ??= []).push(c);
		return groups.filter(Boolean).flatMap((g) => captionLines(g));
	}, [captions, cuts]);
	const span = (l: CapLine, k: number) => {
		const next = lines[k + 1];
		let end = next && next.s - l.e < 0.8 ? next.s - 0.02 : l.e + 0.4;
		const nextCut = cuts.find((c) => c > l.s + 1e-6);
		if (nextCut !== undefined) end = Math.min(end, nextCut);
		const prevCut = [...cuts].reverse().find((c) => c <= l.s + 1e-6);
		const start = Math.max(l.s - 0.05, prevCut !== undefined ? prevCut + 0.1 : -1);
		return [start, end];
	};
	const i = lines.findIndex((l, k) => {
		const [a, b] = span(l, k);
		return t >= a && t < b;
	});
	if (i < 0) return null;
	const line = lines[i];
	const [a] = span(line, i);
	const p = line.s < 0.1 ? 1 : interpolate(t, [a, a + 0.17], [0, 1], clamp);
	return (
		<div
			style={{
				position: 'absolute',
				left: 80,
				right: 80,
				top: CAP_Y,
				transform: 'translateY(-50%)',
				opacity: p,
				textAlign: 'center',
				fontFamily: FONT,
				fontWeight: 700,
				fontSize: 46,
				lineHeight: 1.2,
				color: C.white,
				whiteSpace: 'nowrap',
				WebkitTextStroke: '5px rgba(13,13,13,0.85)',
				paintOrder: 'stroke fill',
				textShadow: '0 2px 12px rgba(0,0,0,0.75)',
			}}
		>
			{line.text}
		</div>
	);
};

// ---------- the v9 Hook: his head sits clear of the headline ----------
// The picture drops `drop` px and the top `wallRows` rows of the source stretch up behind the headline (the planks or the wall
// behind him carry on). Use only where the source has plain background in its top rows.
export const DropHook: React.FC<P & {clip: string; drop: number; wallRows?: number; line1: string; line2: string}> = ({from, to, clip, drop, wallRows = 40, line1, line2}) => {
	const t = useT(from);
	const pulse = 0.5 + 0.5 * Math.sin(t * Math.PI * 1.4);
	const lines = [
		{text: line1, color: C.white, shadow: '0 4px 18px rgba(0,0,0,0.75)'},
		{text: line2, color: C.blue, shadow: `0 4px 18px rgba(0,0,0,0.75), ${blueGlow(0.35 + 0.25 * pulse, 26)}`},
	];
	return (
		<AbsoluteFill style={{background: '#000'}}>
			<div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: wallRows, transform: `scaleY(${(drop + 2) / wallRows})`, transformOrigin: '50% 0%', filter: 'blur(1.5px)'}}>
				<Window from={from} to={to} src={clip} srcAt={from} x={0} y={0} w={1080} h={wallRows} left={0} top={0} />
			</div>
			<Window from={from} to={to} src={clip} srcAt={from} x={0} y={drop} w={1080} h={1080 - drop} left={0} top={0} zoom={[1, 1.04]} origin="50% 0%" />
			<AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(13,13,13,0.92) 0%, rgba(13,13,13,0.8) 12%, rgba(13,13,13,0.45) 20%, rgba(13,13,13,0) 34%)'}} />
			<div style={{position: 'absolute', left: 30, right: 30, top: 34, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, textAlign: 'center', fontFamily: FONT}}>
				{lines.map(({text, color, shadow}) => (
					<div key={text} style={{fontWeight: 900, fontSize: 52, lineHeight: 1.12, color, whiteSpace: 'nowrap', textTransform: 'uppercase', letterSpacing: '-0.01em', textShadow: shadow}}>
						{text}
					</div>
				))}
			</div>
		</AbsoluteFill>
	);
};
