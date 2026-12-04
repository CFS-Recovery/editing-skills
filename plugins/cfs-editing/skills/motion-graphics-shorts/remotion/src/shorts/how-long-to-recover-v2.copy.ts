// On-screen words for how-long-to-recover v2 (AUDIO HOLD), from Kennedy (copy-chief). Sheet: copy/how-long-to-recover-v2-labels.md.
// Brief: v2-rollout/briefs/how-long-to-recover.md. Accents are lowercase here; the kit shows them uppercase.
// Every v1 FTC Oct 20 decision stands. No numbers, durations, frequencies, doses, speeds or guarantees on screen (the
// audio has two guarantees). FTC Oct 25: labels approved; the audio hold stands until Miguel cuts the guarantee lines.

export const HLTR2 = {
	headline: {lead: 'What I think matters', accent: 'most'}, // Kennedy: curiosity headline for the opening hook card, 0 to 3.5 s (Oct 25)
	hook: {lead: 'People ask me', accent: 'this'}, // Kennedy, FTC Oct 25: cover pass 2: TitleCover over burned-in text, [[0, 1.45]]
	g1: {
		lead: 'A few',
		accent: 'factors',
		f1: "How long it's been",
		f2: 'How sick you are',
		f3: 'How it started',
		f4: 'Your triggers',
		biggest: 'The biggest one, I think',
		lens: 'Focus',
		respond: 'How you respond to symptoms',
	},
	g2: {lead: 'Reroute your', accent: 'thoughts', caption: 'How often do you do it?', from: 'A symptom', to: 'Be indifferent', kicker: 'Each time doubt creeps in, swat it away'},
	s1: {lead: 'Your pace is your', accent: 'own', line1: 'Doubt is a thought', line2: 'Thoughts come and go'},
	g3: {lead: 'Swat them', accent: 'away', caption: 'One principle I teach', t1: 'Negative thoughts', t2: 'Doubts and worries', core: 'Indifferent to them', pace: "Everyone's pace is different"},
};
