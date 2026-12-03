// On-screen words for the "Same activity, different outcomes" ad, v2 (Oct 30), from Kennedy's sheet
// (copy/two-people-ad-labels.md, "v2 (Oct 30)"). Draft for Miguel's feedback; FTC runs on the final.
export const TWOPEOPLE = {
	hook: {line1: 'The exact same short walk.', line2: 'Why is only one wiped out?', tags: ['Short walk', 'Grocery run', 'Ordinary day']},
	s1: {
		lead: 'Same activity,',
		accent: 'two outcomes',
		activity: 'Short walk',
		left: 'Totally fine',
		right: 'Wiped out for days',
		threshold: 'Threshold',
		caption: 'Different thresholds',
		dayLeft: 'Day 1',
		days: ['Day 1', 'Day 2', 'Day 3'],
	},
	s2: {
		lead: 'Might come from',
		accent: 'high alert',
		chips: ['Fatigue', 'Brain fog', 'Racing heart', 'Weird symptoms'],
		testsTitle: 'Test results',
		tests: [
			['Blood work', 'Normal'],
			['Scans', 'Normal'],
			['Checkups', 'Normal'],
		] as [string, string][],
	},
	s3: {lead: 'Your own', accent: 'settings', sliders: ['Cognitive capacity', 'Physical capacity', 'Emotional capacity'], close: 'Each one can be retrained'},
	s4: {name: 'Miguel Bautista', role: 'Founder', credential: 'Recovered from 50+ symptoms and hospitalization.'},
	s5: {labels: ['clients', 'countries']},
	s6: {chipBig: '100+ hours', chipSmall: 'of filmed case studies'},
	// The question sits over the poster from 55.4 and carries across the cut into the end card. "YOUR" renders in the blue accent.
	end: {question: ['Where’s', 'YOUR', 'threshold today?'] as [string, string, string], payoff: 'Our team can help you find it.'},
	disclaimer: 'Individual results vary.',
};
