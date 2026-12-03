// On-screen words for ad 13a "The moment it clicked" (Andrea L.), from Kennedy's sheet (copy/clicked-1-labels.md).
// Draft for Miguel's feedback; FTC runs on the final.
export const CLICKED1 = {
	hook: {line1: 'Hurting all over at work.', line2: 'Then one day it clicked.'}, // line 2 is the turn, so blue (Kennedy)
	name: {name: 'Andrea L.', role: 'Client'}, // not "Thriver": she's a current client (Kennedy)
	s1: {lead: 'Before she knew', accent: 'what it was'},
	s2: {pill: 'The day it clicked'},
	s3: {lead: 'Still on', accent: 'the clock', chips: ['Aching', 'Sore'], ringBig: '1.5', ringSmall: 'hours left'},
	s5: {lead: 'Now she knows', accent: 'what it is', label: 'A new way to respond'},
	// [lead, ACCENT, rest]: "YOU" renders in the blue accent; the "?" sits right after it with no space
	end: {question: ['What could click for', 'YOU', '?'] as [string, string, string], payoff: 'Our team can talk it through with you.'},
	// one block, bottom right, on screen from frame 0 to the end (Kennedy: "it clicked" is on the thumbnail)
	smallPrint: ['Individual results vary.', 'When Andrea booked her interview,', 'she was offered a standing retreat invitation.'],
};
