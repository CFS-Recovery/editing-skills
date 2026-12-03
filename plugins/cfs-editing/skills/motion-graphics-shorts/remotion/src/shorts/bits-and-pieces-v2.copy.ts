// On-screen words for bits-and-pieces v2. Kennedy's v2 words (no longer stand-ins), from
// copy/bits-and-pieces-v2-labels.md. Accents are lowercase here; the kit shows them uppercase.
// g1.flag is empty on purpose: the flag stays unnamed (see the sheet). The builder can drop that FocusText.

export const BITS2 = {
	headline: {lead: 'Waiting for the finish', accent: 'line?'}, // Kennedy: curiosity headline for the opening hook card, 0 to 3.5 s (Oct 25)
	hook: {lead: 'Something I', accent: 'learned'}, // Kennedy, FTC Oct 25: cover pass 2: TitleCover over burned-in text, [[0, 3.85]]
	g1: {
		lead: 'Life can come',
		accent: 'back',
		flag: '', // unnamed: any name here is the "X" of the audio's "not X, Y"
		marks: 'Milestones along the way', // FTC Oct 20
		pieces: 'Bits and pieces',
		caption: 'The whole way through',
	},
	g2: {
		lead: 'Signs of',
		accent: 'progress',
		base: 'Bedridden',
		leaf1: 'Able to shower',
		leaf2: 'Regular showers',
		caption: "That's life coming back",
		leaf3: 'Outside again',
	},
	g3: {
		lead: 'Notice the',
		accent: 'firsts',
		item1: 'First calm morning',
		item2: 'First fear-free errand',
		item3: 'Forgot about symptoms', // FTC Oct 20
		cardLabel: 'Check out the full video',
	},
	end: {tagline: 'Go from surviving to thriving', cta: 'Learn more', url: 'www.cfsrecovery.co/apply'}, // v1 end, unchanged
};
