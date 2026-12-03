import React from 'react';
import {AbsoluteFill, interpolate, OffthreadVideo, Sequence, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, FONT, prog, soft} from '../brand';
import {useT} from '../primitives';
import {blueGlow, Captions, clamp, EndCard, FadeOut, P, pop, Seg, SquareEdit, TopShade} from './adkit';
import {CLICKED1 as K} from './clicked-1.copy';
import {CAPTIONS} from './clicked-1-v3.captions';
import {NameCard} from './clients-block-kit';

// Ad 13 "The moment it clicked", v3 (Oct 30 night): a replacement for Andrea L.'s v2 (out/clicked-1-v2.mp4, which stays as built).
// One person, one contiguous passage, her own voice the whole way: Anita H., 34.2 s of the YouTube interview (tgxgq3GV5NM, source
// 896.78 to 930.94 s, one stretch in measured silence, passes scripts/ads/clipcheck.py: public/testimonials/k-anita-turn.mp4).
// Partial fit: she was working from the floor but mostly housebound, not "functional or working" (CLEARED-PEOPLE.md, 13).
// Words on screen are only Kennedy's existing ones that still fit her story, unchanged: line 2 of the hook ("Then one day it clicked."),
// the closing question and the payoff. Line 1 ("Hurting all over at work.") and the scene labels were about Andrea and are gone,
// and nothing new is written. Name card "Academy member"; "Individual results vary." from frame 0; no perk line; captions on every
// word; music through the whole video (scripts/ads/mix_bed.py); one slow push-in, no cut to herself. NOT CLEARED: record, tier, written
// paid permission and an FTC pass are open (ads/booked-call-mechanism/CLEARED-PEOPLE-LOCAL.md).
// scripts/ads/render_chunked.sh Clicked1V3 clicked-1/mix-v3.wav clicked-1-v3.mp4 1205
const MIX = 'clicked-1/mix-v3.wav';
const CLIP = 'testimonials/k-anita-turn.mp4';
const VOICE_END = 34.176;
const END = VOICE_END + 6.0;
const Q_AT = 31.1; // her "this can be me if I do this and this and this"

const Main: React.FC<P> = ({from, to}) => {
	const t = useT(from);
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const z = interpolate(frame / fps, [0, to - from], [1.0, 1.1], clamp);
	const pulse = 0.5 + 0.5 * Math.sin(t * Math.PI * 1.4);
	const head = 1 - prog(t, 5.0, 0.8, soft);
	return (
		<AbsoluteFill style={{background: '#000'}}>
			<AbsoluteFill style={{transform: `scale(${z})`, transformOrigin: '50% 42%'}}>
				<OffthreadVideo src={staticFile(CLIP)} startFrom={Math.round(from * fps)} muted style={{width: 1080, height: 1080}} />
			</AbsoluteFill>
			<AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,0) 62%, rgba(0,0,0,0.35) 100%)'}} />
			<AbsoluteFill style={{opacity: head, background: 'linear-gradient(180deg, rgba(13,13,13,0.9) 0%, rgba(13,13,13,0.7) 10%, rgba(13,13,13,0) 22%)'}} />
			<div style={{position: 'absolute', left: 30, right: 30, top: 34, textAlign: 'center', fontFamily: FONT, opacity: head}}>
				<div style={{fontWeight: 900, fontSize: 52, lineHeight: 1.12, color: C.blue, whiteSpace: 'nowrap', textTransform: 'uppercase', letterSpacing: '-0.01em', textShadow: `0 4px 18px rgba(0,0,0,0.75), ${blueGlow(0.35 + 0.25 * pulse, 26)}`}}>{K.hook.line2}</div>
			</div>
			{t < 5.6 ? <NameCard t={t} at={0.2} name="Anita H." role="Academy member" /> : null}
			<TopShade t={t} at={Q_AT} />
		</AbsoluteFill>
	);
};

const End: React.FC<P> = ({from, to}) => {
	const t = useT(from);
	return <EndCard from={from} to={to} t={t} payoff={K.end.payoff} />;
};

// The kit's Question, copied so a rest that starts with punctuation ("?") sits right after the accent word (as clicked-1.tsx).
const Question: React.FC<{at: number; parts: [string, string, string]; size?: number}> = ({at, parts, size = 74}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const t = at + frame / fps;
	const q = pop(t, at + 0.25, 0.9);
	const beat = (0.5 + 0.5 * Math.sin((t - at - 1.2) * Math.PI * 1.2)) * prog(t, at + 0.6, 1.0, soft);
	const [lead, accent, rest] = parts;
	const gap = /^[?!.,]/.test(rest) ? '' : ' ';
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
			{lead} <span style={{color: C.blue, textShadow: blueGlow(0.45 + 0.4 * beat, 22 + 22 * beat)}}>{accent}</span>
			{gap}
			{rest}
		</div>
	);
};

const SmallPrint: React.FC = () => (
	<div style={{position: 'absolute', right: 30, bottom: 22, textAlign: 'right', fontFamily: FONT, fontWeight: 600, fontSize: 28, lineHeight: 1.2, color: 'rgba(233,236,239,0.86)', textShadow: '0 2px 8px rgba(0,0,0,0.9)', whiteSpace: 'nowrap'}}>
		Individual results vary.
	</div>
);

const SEGMENTS: Seg[] = [
	{src: [0, VOICE_END], scene: Main},
	{src: [VOICE_END, END], scene: End},
];

const Overlays: React.FC = () => {
	const {fps} = useVideoConfig();
	const total = Math.round(END * fps);
	const at = (s: number) => Math.round(s * fps);
	return (
		<>
			<Captions captions={CAPTIONS} />
			<SmallPrint />
			<Sequence from={at(Q_AT)} durationInFrames={total - at(Q_AT)}>
				<Question at={Q_AT} parts={K.end.question} />
			</Sequence>
			<FadeOut />
		</>
	);
};

export const Clicked1V3: React.FC = () => <SquareEdit voice={MIX} segments={SEGMENTS} overlays={<Overlays />} />;

export const composition = {id: 'Clicked1V3', component: Clicked1V3, frames: (fps: number) => Math.round(END * fps)};
