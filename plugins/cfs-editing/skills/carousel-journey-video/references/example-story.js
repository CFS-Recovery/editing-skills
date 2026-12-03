// 16 Adam. Copy from carousels/adam slides 01-09 only.
// Markup: [[text]] = highlight box, **text** = accent colour (red in struggle scenes, blue after the turn), \n = line break.
window.STORY={
 hud:[[1,'Before'],[2,'The virus'],[4,'The turn'],[5,'The stairs'],[7,'Now']],
 scenes:[
  {type:'hook',kicker:'Adam’s journey',nameLine:'ADAM, 55',location:'CENTRAL COAST, CALIFORNIA',
   photo:{src:'photos/hero.jpg',ar:0.557,pos:'50% 30%'},
   quote:'“I’M ENJOYING LIFE WAY BETTER THAN [[EVEN BEFORE I WAS SICK.”]]',
   fromTo:'FROM [[CRAWLING UP THE STAIRS]] TO [[LIGHT HIKES.]]'},
  {type:'bignum',kicker:'Before he got sick, he commuted',num:'2',label:'HOURS A DAY.',
   bullets:['On a stressful, dangerous highway.','He still worked out **6 or 7 times a week.**','Bad sleep, mood swings, an eye twitch. **He was at wit’s end.**'],
   quote:'“I had this idea that I was going to **push myself back into health.**”'},
  {type:'cards',kicker:'After a virus in 2024',head:'HE [[CRAWLED THE STAIRS.]]',
   cards:[{t:'Housebound',d:'and mostly on the couch.'},{t:'Burning',d:'and cramping in both thighs and both biceps.'},{t:'Spasms',d:'and twitches all over his body.'},{t:'No sleep',d:'The worry got so loud he went to the ER.'}],
   foot:'He’d hold his partner Zoe as tight as he could. **It still wasn’t enough.**'},
  {type:'list',kicker:'What he tried',head:'[[NO ANSWERS.]]',mark:'x',
   items:['The ER: **no answers**','A post-viral clinic: **rest**','A prescription, but nothing on the cause','An online course, but **still on his own**'],
   foot:'On good days, he did it all at once. **Then the symptoms came right back.**'},
  {type:'turn',head:'HE WAS\n[[NO LONGER ALONE.]]',
   body:'In mid 2025, he joined the **Recovery Academy,** then Platinum.',
   quote:'I’d walked into a community and I was no longer alone in it. I still get emotional talking about that.”',
   bullets:['Coaches who had all been through it.','Calls that turned the theory into **everyday life.**']},
  {type:'steps',kicker:'One of his first wins',head:'THE [[STAIRS.]]',
   steps:[{l:'Before',t:'He crawled or shimmied up and down them.'},{l:'Weeks 1 and 2',t:'Two or three stairs, then back down. **Only that.**'},{l:'Then',t:'Four or five. Repeat.'},{l:'Next',t:'Dishes, a bit of driving, and **even the cat boxes.**'}],
   foot:'He stopped pushing. He calls the new way **patient persistence.**'},
  {type:'beforeafter',head:'WHAT [[CHANGED]]',
   rows:[['Crawling up the stairs','Walking them, and light hikes'],['Housebound, mostly on the couch','Gardening, cooking, errands, driving'],['Pushing through workouts','Daily stretching, weights taken slowly'],['A 2-hour commute and chronic stress','A life that supports his health'],['What he calls the survival dance','What he calls a soulful dance']]},
  {type:'now',kicker:'Where he is now',photo:{src:'photos/now.jpg',ar:1.124,pos:'50% 30%'},
   head:'“THE CAST\n[[HAS COME OFF.”]]',quote:'“There’s a lot of normal in my life.”',
   body:'Gardening with Zoe on a steep hill. Stretching every day. **Concerts, restaurants, and light hikes.**'},
  {type:'end',name:'Adam',avatar:{src:'photos/avatar.jpg',ar:1,pos:'50% 40%'},kicker:'His words',
   advice:'“NOW I WANT TO BE\nIN A [[SOULFUL DANCE.”]]'}
 ]};
