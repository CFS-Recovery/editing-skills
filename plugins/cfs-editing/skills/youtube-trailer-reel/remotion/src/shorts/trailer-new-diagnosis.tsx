import React from 'react';
import {useT} from '../primitives';
import {KitFrame} from '../kit';
import {Fork, FocusPills, LayerStack, ProgressDrop, QuestionCard, ThumbnailEnd, TrailerEdit, TrailerSegment, TrailerSplit, TwoLanes, Wall, trailerFrames, trailerHook} from '../trailer-kit';
import {TND as K} from './trailer-new-diagnosis.copy';
import {TOTAL, WORDS} from './trailer-new-diagnosis.words';

// Trailer for "What to Do When You Get a New Diagnosis on Top of CFS" (youtu.be/X-5XojEmocc).
// v2 (Miguel, Dec 3): full-screen opening with a slow push into his face, captions the whole way, red bubbles for the
// diagnoses he lists, and a cleaner outro (the CTA slide pushes in on "this video", the music resolves and everything fades
// out), under 60 s.
// Source map (public/trailer-new-diagnosis/source.mp4, 1920x1080, from copy/trailer-new-diagnosis-map.txt and the sheet):
//   on camera 0-4.50, 8.13-16.22 (burned-in subtitle at the bottom, rows 990+), 20.81-29.11, 33.58-37.87, 41.79-43.25,
//   46.42-48.92, 53.72-55.89. Stock B-roll 4.50-8.13, 16.22-20.81, 29.11-33.58, 37.87-41.79, 43.25-46.42, 48.92-53.72.
//   Face: centre column 965 (vertical.mp4 made with CX=965), head top row 190, eyes row 360, chin row 530.
// Trailer = his cold open, 0 to 53.765 (the end of "we're going to get to that in this video", cut in the silence before
// "And"), then 5.6 s on the CTA slide. Audio: public/trailer-new-diagnosis/mix.wav (scripts/trailer/audio.py: his voice
// untouched plus the science bed, final chord at 53.91, fade from 57.57).

type P = {from: number; to: number};
const SRC = 'trailer-new-diagnosis/source.mp4';
const SPLIT_Y0 = 100; // first source row in the splits: his hair clears the logo, his eyes sit at frame y 260

// ---------- G1: the progress line, then the new diagnosis drops onto it ----------
const G1: React.FC<P> = ({from, to}) => {
	const t = useT(from);
	return (
		<KitFrame from={from} to={to} lead={K.g1.lead} accent={K.g1.accent}>
			<ProgressDrop t={t} from={from} line={K.g1.line} card={K.g1.card} cardAt={6.62} /> {/* "new diagnosis" */}
		</KitFrame>
	);
};

// ---------- S1: him on top; the diagnoses he lists come into focus as red bubbles ----------
const S1: React.FC<P> = ({from, to}) => {
	const t = useT(from);
	return (
		<TrailerSplit from={from} to={to} src={SRC} lead={K.s1.lead} accent={K.s1.accent} y0={SPLIT_Y0}>
			<FocusPills
				t={t}
				from={from}
				y0={165}
				tone="red"
				items={[
					{at: 8.6, label: K.s1.pill1}, // "mast cell activation"
					{at: 10.48, label: K.s1.pill2}, // "thyroid"
					{at: 11.9, label: K.s1.pill3}, // "a long name"
				]}
			/>
		</TrailerSplit>
	);
};

// ---------- G2: the second illness lowers onto what you already have ----------
const G2: React.FC<P> = ({from, to}) => {
	const t = useT(from);
	return (
		<KitFrame from={from} to={to} lead={K.g2.lead} accent={K.g2.accent}>
			<LayerStack t={t} from={from} top={K.g2.top} base={K.g2.base} names={K.g2.names} topAt={16.96} layerAt={17.96} baseAt={19.52} namesAt={20.6} />
		</KitFrame>
	);
};

// ---------- S2: his question splits into two paths ----------
const S2: React.FC<P> = ({from, to}) => {
	const t = useT(from);
	return (
		<TrailerSplit from={from} to={to} src={SRC} lead={K.s2.lead} accent={K.s2.accent} y0={SPLIT_Y0}>
			<Fork t={t} from={from} left={K.s2.left} right={K.s2.right} leftAt={26.6} rightAt={27.5} /> {/* "nervous system", "or is it" */}
		</TrailerSplit>
	);
};

// ---------- G3: the wall keeps building, brick by brick, the whole scene ----------
const G3: React.FC<P> = ({from, to}) => {
	const t = useT(from);
	return (
		<KitFrame from={from} to={to} lead={K.g3.lead} accent={K.g3.accent}>
			<Wall
				t={t}
				from={from}
				layFrom={29.5}
				layTo={37.3}
				lines={[
					{at: 31.4, label: K.g3.line1}, // "all the work you've done"
					{at: 33.82, label: K.g3.line2}, // "all the momentum"
					{at: 35.64, label: K.g3.caption}, // "to improve that system"
				]}
			/>
		</KitFrame>
	);
};

// ---------- G4: your doctors' lane and your nervous system lane, running side by side ----------
const G4: React.FC<P> = ({from, to}) => {
	const t = useT(from);
	return (
		<KitFrame from={from} to={to} lead={K.g4.lead} accent={K.g4.accent}>
			<TwoLanes
				t={t}
				from={from}
				laneA={{
					at: 38.04, // "your doctors"
					title: K.g4.laneA,
					subAt: 39.42, // "medical side"
					sub: K.g4.laneASub,
					chips: [
						{at: 40.94, label: K.g4.chip1}, // "biomarkers"
						{at: 43.18, label: K.g4.chip2}, // "blood tests"
						{at: 44.28, label: K.g4.chip3}, // "scans"
					],
				}}
				laneB={{at: 45.26, title: K.g4.laneB, tag: K.g4.laneBTag}} // "your nervous system work keeps on going"
				togetherAt={47.38} // "right alongside it"
			/>
		</KitFrame>
	);
};

// ---------- E1: the one thing about appointments stays a question (his caption says the rest) ----------
const E1: React.FC<P> = ({from, to}) => {
	const t = useT(from);
	return (
		<KitFrame from={from} to={to} lead={K.e1.lead} accent={K.e1.accent}>
			<QuestionCard t={t} from={from} label={K.e1.card} />
		</KitFrame>
	);
};

// ---------- END: the CTA slide pushes in on "this video": the thumbnail is already on it, then the CTA ----------
const End: React.FC<P> = ({from, to}) => {
	const t = useT(from);
	return (
		<KitFrame from={from} to={to} lead={K.end.lead} accent={K.end.accent} instantHeading>
			<ThumbnailEnd t={t} thumb="trailer-new-diagnosis/thumb.png" instant thumbAt={54.8} cta={K.end.cta} ctaAt={54.9} ctaSub={K.end.ctaSub} subAt={55.5} />
		</KitFrame>
	);
};

const Hook = trailerHook({vertical: 'trailer-new-diagnosis/vertical.mp4', ...K.hook});

export const TND_SEGMENTS: TrailerSegment[] = [
	{src: [0, 4.5], scene: Hook}, //              full screen, slow push into his face, headline for 3.5 s
	{src: [4.5, 8.13], scene: G1}, //             B-roll: doctor's office -> progress line + new diagnosis card
	{src: [8.13, 16.22], scene: S1}, //           split: mast cell, thyroid, a long name in red (covers the burned-in subtitle)
	{src: [16.22, 23.62], scene: G2}, //          B-roll: woman -> layered on top
	{src: [23.62, 29.11], scene: S2}, //          split: nervous system or something else?
	{src: [29.11, 37.87], scene: G3}, //          B-roll: pen -> the wall keeps building
	{src: [37.87, 48.92], scene: G4}, //          B-roll: doctor, tubes, scans -> two lanes side by side
	{src: [48.92, 53.4], scene: E1}, //           B-roll: appointment -> the one thing stays a question
	{src: [53.4, TOTAL], scene: End, push: 1.4}, // push-in on "this video" -> thumbnail and CTA, fade to black
];
export const tndFrames = (fps: number) => trailerFrames(TND_SEGMENTS, fps);
export const TrailerNewDiagnosis: React.FC = () => <TrailerEdit audio="trailer-new-diagnosis/mix.wav" segments={TND_SEGMENTS} words={WORDS} />;

export const composition = {id: 'TrailerNewDiagnosis', component: TrailerNewDiagnosis, frames: tndFrames};
