import {continueRender, delayRender, Easing, interpolate, staticFile} from 'remotion';

// CFS Recovery brand tokens (see _master-cabinet/branding/). Red is never used here.
export const C = {
	bg: '#0D0D0D',
	bgGlow: '#161B22',
	blue: '#00A2FE',
	blueLight: '#04BEFA',
	white: '#F8F9FA',
	lightGray: '#E9ECEF',
	gray: '#7B7B7B',
	dim: '#4A4A4A',
	ink: '#0D0D0D',
	blueTint: 'rgba(0,162,254,0.12)',
	boxFill: '#12161C',
	grid: '#1B2027',
};

export const FONT = 'Montserrat';

// GLOBAL (Miguel, Dec 17 2026): every caption sits on a dark box behind the words, never outlined letters, never an
// outline plus a box ("always [put] the text box behind the text"). One box per line: at lineHeight 1.4 Montserrat's
// 1.22em glyph box plus 0.09em padding top and bottom fills the line, so a two-line phrase's boxes touch with no strip.
export const CAPTION_BOX: {[k: string]: string} = {
	background: 'rgba(20,20,20,0.72)',
	padding: '0.09em 0.4em',
	boxDecorationBreak: 'clone',
	WebkitBoxDecorationBreak: 'clone',
};

// Local Montserrat variable font (one file covers weights 100-900), so renders never hit the network.
const fontHandle = delayRender('Loading Montserrat');
const montserrat = new FontFace('Montserrat', `url(${staticFile('montserrat-latin.woff2')}) format('woff2')`, {
	weight: '100 900',
});
montserrat
	.load()
	.then(() => {
		(document.fonts as unknown as {add: (f: FontFace) => void}).add(montserrat);
		continueRender(fontHandle);
	})
	.catch((err) => {
		console.error(err);
		continueRender(fontHandle);
	});

export const easeOut = Easing.bezier(0.22, 1, 0.36, 1);
export const easeInOut = Easing.bezier(0.65, 0, 0.35, 1);
// v3: easeInOutSine everywhere, so motion is spread evenly instead of front-loaded.
export const soft = Easing.bezier(0.37, 0, 0.63, 1);
export const popOut = Easing.out(Easing.back(1.1));

// Motion timings in seconds. v4 (Miguel, Oct 20: slower still, and let text sit): about 5x v1.
// One move at a time; text never leaves mid-scene; holds after key lines live in the cut list.
export const M = {
	fade: 2.2, // labels, kickers
	heading: 2.0,
	out: 1.2, // fade-outs
	draw: 2.8, // box borders drawing on
	textDelay: 0.7, // box label after its border starts
	arrow: 2.2,
	bar: 3.0,
	dim: 1.8, // dimming and color changes
	pop: 1.4, // dots
	rise: 14, // px a label drifts as it fades up
	lead: 0.6, // entrances start this early so they've settled by the word they're timed to
	panel: 2.0, // split-screen divider drawing out
	xfade: 0.8, // dissolve between scenes
};

// 0 -> 1 progress between `at` and `at + dur` seconds.
export const prog = (t: number, at: number, dur = M.fade, easing = soft) =>
	interpolate(t, [at, at + dur], [0, 1], {
		extrapolateLeft: 'clamp',
		extrapolateRight: 'clamp',
		easing,
	});
