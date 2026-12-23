'use strict';
// Every mission, step by step. Places are [x, z] on the city map; a spot on a building means its roof.
// go: reach the rings   fight: clear a crew   work: button prompts at a fixed spot   hold: guard a ring until the bar fills
// search: find the clues   tail: follow a car without being seen   chase: grab a getaway car   choice, scene: story moments
// plain: Sam without the suit, so no swinging.   lift: the prompts hold up a falling mast.
// say plays as a step begins. A line or step with when only appears if that choice was made earlier.
// paper: the front page after a mission, [headline, line under it].
const cut=[['dodge','Watch the sparks!'],['fight','Pull the panel!'],['swing','Reroute the line!']];
const episodes=[
 {title:'Last light',district:'West Harbor',start:[-45,-75],
  brief:'The harbor goes dark with Sam Calloway halfway through a delivery. On a maintenance channel, a woman named Inez is out of breath. She is holding the only keys to the city grid, and she has company.',hint:'Hold Fight for a combo. Dodge when a warning turns gold, then hit Fight to counter.',
  steps:[
   {kind:'go',title:'Reach the harbor',to:[[-60,-60],[-75,-15]],say:[['Inez','This is maintenance, harbor side. If anyone can hear me, I have company.'],['Skyhook','I can hear you. That makes it mine.'],['Inez','Yellow coat on the roof! Yes, you! Do not stop there, come here!']]},
   {kind:'fight',title:'Save the engineer',at:[-60,0],victim:true,crew:['scout','scout'],say:[['Skyhook','Evening, gentlemen. Is this the line for the harbor cruise?'],['Inez','They want the grid keys. Please do not let them near my bag.']]},
   {kind:'fight',title:'Hold them off',at:[-60,0],victim:true,crew:['scout','shooter','scout'],say:[['Inez','That was only the first van. There is a second van!'],['Skyhook','Of course there is. Who brings one van?']]},
   {kind:'go',title:'Get to the substation',to:[[-60,30],[-90,30]],say:[['Inez','I’m Inez. I fix things. You break things. We should talk.'],['Skyhook','I also do noodles.'],['Inez','What?'],['Skyhook','Nothing. Where’s the breaker?']]},
   {kind:'work',title:'Close the breaker',at:[-90,0],stages:cut,say:[['Inez','I am on the other end, talking you through it. Wait for the ring, then press.'],['Skyhook','What happens if I press early?'],['Inez','You will be very briefly the brightest thing in the harbor.']]},
   {kind:'hold',title:'Guard the breaker',at:[-90,0],time:24,crews:[['scout','scout'],['shooter','scout'],['scout','scout','shooter']],say:[['Inez','It needs time to warm up. Stay in that circle and keep them off it.'],['Skyhook','Stand still and get hit. I’ve trained for this. I work in food delivery.']]},
   {kind:'search',title:'Find how they got in',spots:[[-82,-24,'Inez','Cut clean. They knew which cable.'],[-98,18,'Inez','Boot prints, size enormous. Paint flakes. Red.'],[-68,24,'Inez','That is a map of my grid. My own handwriting. Who gave them that?']],say:[['Inez','Lights are up! Now look around for me. This was not a robbery.']]},
   {kind:'fight',title:'Break the blockade',at:[-60,30],crew:['guard','scout','shooter'],say:[['Rivet','So you’re the bug on my windshield. Boys, get me a cloth.'],['Skyhook','Is that your real size, or are there more of you in there?']]}
  ],paper:['WHO ASKED FOR THIS?','Masked stranger wrecks two vans at the harbor. By Vera Pike'],end:'Inez is safe, but while you were fighting, someone lifted her bag. The keys are gone. She points at a flash of orange across the docks, where a very large man is loading a barge. In your own bag, one order of noodles is now two hours late.'},

 {title:'Iron tide',district:'West Harbor',start:[-75,-45],
  brief:'His name is Rivet. He built half the cranes on this waterfront and welded himself into the armor when the yard closed. Somebody is paying him to move the grid keys tonight.',hint:'When you follow a car, stay high and keep your distance.',
  steps:[
   {kind:'search',title:'Ask around the docks',spots:[[-98,-52,'Inez','Shipping tag, no sender. Paid in advance.'],[-68,-36,'Inez','Someone tapped a rhythm into this dust. One two three. Odd.'],[-82,-6,'Inez','Loader keys. The truck is still warm. Find it!']],say:[['Inez','Rivet used to fix toys for the kids on my street. I do not understand this.'],['Skyhook','People get tired. That’s usually it.']]},
   {kind:'tail',title:'Follow the loader',at:[-90,-30],time:26,say:[['Inez','There! Do not touch it. Let it take us to him.'],['Skyhook','I’m a bright yellow person following a truck. What could go wrong?'],['Inez','Stay up high. If the driver sees yellow, we lose him.']]},
   {kind:'fight',title:'Clear the loading bay',at:[-60,60],crew:['scout','guard','scout'],say:[['Skyhook','Delivery! It’s me. I’m the delivery.']]},
   {kind:'go',title:'Climb to the crane office',to:[[-75,75]],say:[['Nana Jo','Sam? It’s Nana. You’re not answering, so I’ll talk to the machine. Your dinner’s on the table.'],['Inez','The barge is locked to a crane. The controls are up there.']]},
   {kind:'work',title:'Lock the crane',at:[-75,75],stages:[['fight','Break the lock!'],['swing','Swing the hook clear!'],['dodge','Steam!'],['fight','Jam the gears!']]},
   {kind:'fight',title:'Hold the roof',at:[-75,75],crew:['shooter','scout','shooter','guard'],say:[['Rivet','Who touched my crane? WHO TOUCHED MY CRANE?'],['Skyhook','It was open! It said pull!']]},
   {kind:'fight',title:'Beat Rivet',at:[-90,60],crew:['Rivet'],say:[['Rivet','Twenty-six years I kept this harbor standing. You know what they gave me? A mug.'],['Skyhook','Was it at least a good mug?'],['Rivet','It said “TEAM.”']]},
   {kind:'choice',id:'rivet',who:'Rivet',ask:'Rivet sits down hard. The welds on his armor have split. “Go on,” he says. “Call them. Or don’t. I never asked who I was working for. That’s the truth.”',
    a:['Let him walk','Then I owe you one. Rivet pays what he owes.'],b:['Leave him for the police','Fair. Take my shoulder plate, kid. You’ll need it more than me.']}
  ],paper:['SKYHOOK SINKS PIER','Vigilante now has a name. City now has a repair bill. By Vera Pike'],end:'A transmitter falls out of Rivet’s glove, still live. A bright voice cuts through the static. “Keys copied! Thanks, big guy. Cut the relays.” When you finally get home, there is a cold plate on the table with a bowl turned over it, and the light left on.'},

 {title:'Ghost signal',district:'Midtown',start:[15,-75],
  brief:'The emergency channel is pure noise. Ambulances are driving blind. Someone called Sideband is broadcasting over every siren in the city. Also, table six wants their soup.',hint:'Follow the blue rings. Swing or push into walls to climb. Tap the alert to aim.',
  steps:[
   {kind:'go',title:'Deliver the soup',to:[[0,-60],[30,-54]],clock:36,say:[['Mr. Bell','Thirty minutes or it is free, Sam! Do you know who pays when it is free? I pay!'],['Skyhook','On my way, Mr. Bell! Taking the... shortcut.'],['Inez','Who is Mr. Bell?'],['Skyhook','A supervillain. Give me half a minute.']]},
   {kind:'go',title:'First relay',to:[[15,-45]],say:[['Inez','Three relays, three rooftops. I’ll walk you through it.'],['Skyhook','They tipped two dollars! Okay. Relays. Go.']]},
   {kind:'work',title:'Restart the relay',at:[15,-45],stages:cut},
   {kind:'hold',title:'Let it find a signal',at:[15,-45],time:18,crews:[['scout','scout'],['shooter','scout']],say:[['Sideband','Ooh, a caller! You’re live on the air. What’s your name, sweetheart?'],['Skyhook','Long-time listener, first-time puncher.'],['Inez','Do not talk to her.']]},
   {kind:'go',title:'Second relay',to:[[-15,-15],[15,-15]],say:[['Inez','That’s one. I can hear the hospitals again.']]},
   {kind:'fight',title:'Clear the roof',at:[15,-15],crew:['scout','shooter','guard'],say:[['Sideband','I sent you some fans! They’re very hands-on.'],['Skyhook','I’ll sign one each. Form a line.']]},
   {kind:'work',title:'Restart the relay',at:[15,-15],stages:[['swing','Raise the mast!'],['dodge','It’s live!'],['fight','Seat the fuse!']]},
   {kind:'fight',title:'Clear the air',at:[0,0],crew:['drone','drone','drone'],say:[['Sideband','And now, the weather. Cloudy, with a chance of these.'],['Inez','Tap Fight near a drone to zip straight to it!']]},
   {kind:'go',title:'Last relay',to:[[15,15]],say:[['Nana Jo','It’s me again, love. There’s a fool in a yellow coat on the news. I hope their grandmother knows.']]},
   {kind:'hold',title:'Trace Sideband',at:[15,15],time:22,crews:[['scout','guard'],['drone','drone'],['shooter','scout']],say:[['Inez','This is the one. Give me twenty seconds and I’ll have her address.'],['Sideband','You wouldn’t. Rude. You would?']]}
  ],paper:['DEAD AIR, LIVE DANGER','Where was Skyhook for the first two hours? By Vera Pike'],end:'Three green lights. The sirens come back all at once, from every direction, like the city clearing its throat. Sideband is two blocks away, and she is laughing.'},

 {title:'Dead air',district:'Midtown',start:[-15,-45],
  brief:'Cornered, Sideband has locked the elevators in four buildings with people inside, and she’s reading their names on the air. She calls it audience participation. One of the names is a neighbor of yours.',hint:'Dodge her three-shot volleys. Hold Fight to close the gap.',
  steps:[
   {kind:'go',title:'Free the trapped',to:[[-15,-15],[15,15],[-45,-15],[-15,15]],people:true,clock:52,say:[['Sideband','First up is Mrs. Okafor, ninth floor! She’s been in there an hour. How are your knees, Mrs. Okafor?'],['Skyhook','She taught me to ride a bike. Inez, which roof?'],['Inez','Four roofs, four hatches. Hurry!']]},
   {kind:'tail',title:'Follow the signal van',at:[30,30],time:26,say:[['Inez','Everyone’s out. The broadcast is moving. She’s in a van!'],['Skyhook','Everybody’s got a van. I’ve got a bus pass.']]},
   {kind:'chase',title:'Stop the van',at:[0,60],stages:[['dodge','Feedback blast!'],['fight','Rip the dish off!'],['swing','Swing around!'],['swing','Rope the wheels!']],say:[['Sideband','Okay, this isn’t fun anymore. Driver! DRIVER!']]},
   {kind:'fight',title:'Clear the crew',at:[0,30],crew:['guard','shooter','scout','shooter'],say:[['Inez','She jumped out. She’s headed for the roof.'],['Skyhook','Why is it always the roof? Nobody ever flees to a nice café.']]},
   {kind:'work',title:'Kill the jammer',at:[-15,45],stages:[['fight','Smash the dial!'],['dodge','Feedback!'],['fight','Smash the other dial!'],['swing','Pull the antenna!']]},
   {kind:'fight',title:'Beat Sideband',at:[-15,45],crew:['Sideband','scout'],say:[['Sideband','Welcome to the show. You’re tonight’s special guest.'],['Skyhook','Do I get a mug? I know a guy who collects them.']]},
   {kind:'choice',id:'sideband',who:'Sideband',ask:'Her visor is cracked and the grin is gone. “I just play what I’m sent,” she says. “I used to do weddings.” She holds out her headset. It still reaches every speaker in the city.',
    a:['Keep the headset, call us if he calls','You’re giving me a job? Nobody gives me a job. Okay. Okay!'],b:['Take the headset','Fine. Channel nine is the good one. Turn it up, it helps.']}
  ],paper:['FOUR ELEVATORS, NO ANSWERS','Rescued woman, 81, calls Skyhook “a lovely kid.” This reporter does not. By Vera Pike'],end:'The radio crackles back to life, and the first clear voice on it is not a dispatcher. It’s Inez, very quiet. “The grid isn’t down. It’s being drained. All of it is running to one tower.”'},

 {title:'Hot pursuit',district:'East Heights',start:[60,-105],
  brief:'The man in the tower calls himself Crown. His couriers are carrying a backup battery the size of a car through East Heights, taken from a children’s hospital that has four hours of power left. You were supposed to be at dinner an hour ago.',hint:'Bombers throw where you are heading. Get out of the circle, or dodge on gold.',
  steps:[
   {kind:'go',title:'Pick up the trail',to:[[60,-60],[90,-30],[60,0]],say:[['Nana Jo','Seven o’clock, you said. It’s only the once a year, Sam. I made the cake myself.'],['Skyhook','...I’ll be there, Nana. I’ll be a bit late.'],['Inez','That battery runs a children’s ward. They split up. Stay on the next ring.']]},
   {kind:'search',title:'Find which car has it',spots:[[52,8,'Inez','Scorch marks. Something heavy sat here.'],[82,-8,'Inez','Hospital blanket. They didn’t even take the label off.'],[68,24,'Inez','Low tires, heading north. That’s our car.']]},
   {kind:'chase',title:'Stop the courier',at:[60,30],say:[['Skyhook','Courier to courier? You’re giving us all a bad name!']]},
   {kind:'fight',title:'Stop the crew',at:[60,60],crew:['bomber','scout','guard'],say:[['Crown','You are standing on my road.'],['Skyhook','Is there a toll? I’ve got two dollars.']]},
   {kind:'hold',title:'Guard the battery',at:[60,60],time:28,crews:[['scout','scout'],['bomber','shooter'],['guard','scout']],say:[['Inez','An ambulance is on the way for it. Hold that corner.'],['Skyhook','What time is it?'],['Inez','Ten past nine. Why?'],['Skyhook','No reason.']]},
   {kind:'go',title:'Escort the ambulance',to:[[90,60],[90,0],[60,-30]],clock:34,say:[['Inez','Clear the road ahead of it. Go, go!']]},
   {kind:'fight',title:'One last roadblock',at:[60,-30],crew:['guard','bomber','shooter','scout'],say:[['Crown','Kneel, and I will leave them one light. I am not unkind.'],['Skyhook','I missed cake for this. You have no idea how unkind I am.']]}
  ],paper:['CHILDREN’S WARD SAVED','By ambulance crews. Skyhook also present. By Vera Pike'],end:'Inez calls when the ward lights come on. You can hear someone small laughing behind her. You get home at eleven. There’s one slice left, with a candle in it, burned all the way down. “I can work with this,” Inez is saying in your ear. “Get to the service lift. I’m sending you up.”'},

 {title:'Power trip',district:'East Heights',start:[45,-45],
  brief:'One tower is still lit. From its roof you could read by the glow. Crown stands between you and the master switch, and he has had it carpeted.',hint:'Dodge his swings and counter. At half health, watch for a five-shot volley.',
  steps:[
   {kind:'go',title:'Climb the ridge',to:[[45,15]],say:[['Crown','A city is a kingdom that forgot it had a king.'],['Skyhook','Did you write that down first? It sounded written down.'],['Inez','Do not let him monologue. Climb.']]},
   {kind:'fight',title:'Break the outer guard',at:[45,15],crew:['guard','shooter','guard'],say:[['Crown','My guard. I had uniforms made.'],['Skyhook','They’re nice! I sewed mine during a power cut.']]},
   {kind:'work',title:'Cut the drain',at:[45,15],stages:[['fight','Break the seal!'],['dodge','Arc flash!'],['swing','Pull the main cable!'],['fight','Ground it!']],say:[['Inez','That cable is feeding his roof. Lose it.']]},
   {kind:'fight',title:'Clear the sky',at:[60,30],crew:['drone','drone','drone','drone'],say:[['Crown','You will not touch my light.']]},
   {kind:'go',title:'Up to the balcony',to:[[75,45]],say:[['Inez','Can I ask you something? Why do you do this?'],['Skyhook','I heard somebody knocking once.'],['Inez','And?'],['Skyhook','And that’s why.']]},
   {kind:'hold',title:'Overload his shields',at:[75,45],time:26,crews:[['guard','scout'],['bomber','shooter'],['guard','guard']],say:[['Inez','I’m pushing everything back up his own line. Stay there and keep it open!']]},
   {kind:'fight',title:'Beat Crown',at:[45,75],crew:['Crown'],say:[['Crown','I bought this city light by light. What did you ever pay for it?'],['Skyhook','You’d be surprised.']]},
   {kind:'work',title:'Throw the switch',at:[45,75],stages:[['fight','Break the glass!'],['swing','Pull!']],say:[['Inez','That’s it. That’s the one. Both hands. Look up when you do it.']]}
  ],paper:['LET THERE BE LIGHT','City celebrates. Pike column cut for space.'],end:'Lights sweep from the harbor to the hills. Over the radio, a thousand voices cheer. Somewhere on Alder Street, your grandmother is out on the fire escape banging a saucepan. Then Inez goes quiet. “If you’re up here,” she says, “who is that on the bridge?”'},

 {title:'Copycat',district:'Midtown',start:[0,-66],
  brief:'A storm rolls in, and someone in your silhouette is swinging between substations. Every roof she touches goes dark. The Ledger has already decided it’s you. Inez calls her Echo.',hint:'She marks her route in rings. Keep up, and keep your eyes open.',
  steps:[
   {kind:'go',title:'Follow the trail',to:[[15,-45],[15,-15],[45,15],[15,45]],say:[['Inez','I have you on two cameras. In two different places.'],['Skyhook','I can’t even be on time in one.'],['Inez','So who is that?']]},
   {kind:'search',title:'Search her nest',spots:[[12,48,'Inez','Dozens of screens. They’re all you. Every rooftop, every night.'],[18,42,'Inez','She’s been drawing your swings. The angles are perfect.'],[12,40,'Inez','One photo isn’t of you. It’s a birthday cake with no name on it.']],say:[['Inez','Somebody’s been living up here.']]},
   {kind:'fight',title:'It’s a trap',at:[0,60],crew:['drone','drone','drone','drone'],say:[['Echo','You drop your left shoulder before you let go.'],['Skyhook','Everyone’s a critic. Wait, who said that?'],['Inez','She’s on our channel!']]},
   {kind:'go',title:'Catch her',to:[[-30,60],[-60,30],[-60,-30],[-30,-60],[0,-60]],clock:40,say:[['Echo','Keep up. Or don’t. I have it on tape either way.']]},
   {kind:'fight',title:'Face the copies',at:[0,-60],crew:['shade','shade','shade'],say:[['Inez','Three of her? Those are projections. Projections that kick!'],['Skyhook','Great. I’m about to lose a fight to my own highlights.']]},
   {kind:'hold',title:'Trace her signal',at:[0,-60],time:26,crews:[['shade','shade'],['drone','drone'],['shade','shade']],say:[['Inez','She has to be steering them from somewhere. Buy me time.'],['Echo','Alder Street goes dark next. You always look at Alder Street. Why?'],['Skyhook','...Inez. Hurry.']]},
   {kind:'scene',name:'nest'}
  ],paper:['SKYHOOK CUT THE POWER','The Ledger has the photographs. By Vera Pike'],end:'The trace ends on the tallest roof on the west side. A blue scarf vanishes toward it. “She wasn’t running from you,” says Inez. “She was measuring you.” But you aren’t listening. Behind you, one street at a time, the lights are going out toward Alder Street, and home.'},

 {title:'Last line',district:'West Harbor',start:[-3,-52],
  brief:'The coat is in the bin behind the noodle shop. The reel is in there with it. For the first night in a year, Sam Calloway is on time.',hint:'Echo slips out of long combos. Dodge on gold, then counter: that is when she can’t get away.',
  steps:[
   {kind:'go',title:'Walk to the hospital',to:[[-3,-34],[3,-8]],plain:true,say:[['Mr. Bell','You are early. Sam? You are never early. What is wrong?'],['Nana Jo','Bring the crossword, love. And don’t run. There’s ice.']]},
   {kind:'scene',name:'ward',plain:true},
   {kind:'go',title:'Go back for the coat',to:[[3,-36],[-3,-52]],plain:true,say:[['Inez','Yellow, I don’t know if you can hear this. You haven’t answered in two days.'],['Inez','She’s on the west side. She’s taking the whole grid down. I’ll just... keep the channel open.']]},
   {kind:'scene',name:'coat'},
   {kind:'go',title:'Cross the storm',to:[[-30,0],[-30,-60]],clock:34,say:[['Skyhook','Inez. I can hear you.'],['Inez','You’re late.'],['Skyhook','I know. I’m working on it.'],['Echo','Four hundred hours of footage. I know what you do next.']]},
   {kind:'fight',title:'Through her defenses',at:[-30,-60],crew:['shade','shooter','shade','shooter']},
   {kind:'work',title:'Cut her cameras',at:[-15,-45],stages:[['fight','Smash the lens!'],['dodge','Shutter flash!'],['fight','Smash the next!'],['swing','Drop the rig!']],say:[['Inez','She reads you through these. Blind her and it’s a fair fight.'],['Echo','Stop that. Stop it!']]},
   {kind:'hold',title:'Wipe the footage',at:[-15,-45],time:22,crews:[['shade','shade'],['shade','shade','shade']],say:[['Inez','Four hundred hours, deleting. Goodbye, embarrassing landings.'],['Skyhook','Keep the one with the pigeon.']]},
   {kind:'go',title:'To the tallest roof',to:[[-45,-45]],say:[['Echo','I watched you quit. I have it on tape. Why did you come back?'],['Skyhook','You never got that part on film?']]},
   {kind:'fight',title:'Beat Echo',at:[-45,-45],crew:['Echo'],say:[['Echo','If I’m not better than you, what was all of it for?']]},
   {kind:'work',title:'Hold up the mast',at:[-45,-45],lift:true,stages:[['fight','Get under it!'],['swing','Brace!'],['fight','Push!'],['fight','It won’t move! Push!'],['dodge','Your arms are going!'],['fight','Somebody is under here. PUSH!'],['swing','Now! Hook it!']],say:[['Inez','The radio mast is coming down! She’s under it!'],['Echo','Leave me. That’s what you do when someone loses.'],['Skyhook','No. I did that once.']]},
   {kind:'choice',id:'echo',who:'Echo',ask:'The mast crashes down where she was. Echo sits on the ledge, visor cracked, rain running off her hood. “He never told me what to do if I lost,” she says. She sounds more curious than afraid. “He never said someone would pick it up.”',
    a:['Hold out a hand','...Your left shoulder. I could help you fix that.'],b:['Leave her the door open','You’re just going? You don’t want to watch me? ...Okay.']}
  ],finale:'Two lines',paper:['WE HAD THE WRONG ONE','A correction, on page one, where it belongs. By Vera Pike'],end:'The storm moves out over the water. For the first time in weeks, nobody in the city is being watched. Inez says, “She kept saying he. Who’s he?” And at the hospital on Seventh, your grandmother finishes the crossword without you, and doesn’t mind a bit.'},

 {title:'Common ground',district:'West Harbor',start:[-15,-15],
  brief:'The man who trained Echo calls himself the Conductor, and Rivet, Sideband and Crown were only ever his rehearsal. His people have come to the harbor to make sure she never says his name again.',hint:'Shields stop everything from the front. Dodge and counter, or dive on them, to break through.',
  steps:[
   {kind:'go',title:'Meet Echo at the pier',to:[[-45,-15]],join:true,when:['echo','a'],say:[['Echo','You came. People do that when they say they will?'],['Skyhook','I’m usually late. But yeah.']]},
   {kind:'go',title:'Answer the call',to:[[-45,-15]],when:['echo','b'],say:[['Inez','A distress call from the pier. No name. Just someone breathing.'],['Skyhook','I can hear it. Going.']]},
   {kind:'go',title:'Answer the call',to:[[-45,-15]],join:true,when:['echo',undefined],say:[['Echo','I called you. I wasn’t sure how.']]},
   {kind:'fight',title:'Hold the pier',at:[-60,-30],crew:['scout','bulwark','scout'],say:[['Skyhook','Shields? Now they bring shields?'],['Inez','Go around, go over, or make them miss.']]},
   {kind:'fight',title:'Second wave',at:[-60,-30],crew:['bomber','shooter','bulwark'],join:true,say:[['Echo','You left the door open. So I came in.','echo','b'],['Echo','More coming. Left side. I’ve got your back.'],['Echo','That is what people say, right?'],['Inez','That is exactly what people say.']]},
   {kind:'go',title:'Get the dockworkers out',to:[[-75,-45],[-90,0],[-75,15],[-60,30]],people:true,clock:48,say:[['Inez','There are night crews still on the pier. Four of them. Go!'],['Echo','Why do you talk so much when you fight?'],['Skyhook','If I stop, I notice how scared I am.'],['Echo','Oh. ...Nice weather.'],['Skyhook','There you go. You’re a natural.']]},
   {kind:'fight',title:'Rivet’s debt',at:[-60,60],crew:['bulwark','bulwark','guard'],cracked:true,when:['rivet','a'],say:[['Rivet','Heard you needed a can opener. Already bent their shields for you. We’re even.'],['Echo','Is he a friend?'],['Inez','We’re... workshopping it.']]},
   {kind:'fight',title:'Break the line',at:[-60,60],crew:['bulwark','bomber','guard'],when:['rivet','b'],say:[['Inez','How’s that shoulder plate Rivet gave you? Holding up?'],['Skyhook','It says TEAM on the inside. I’m not crying, you’re crying.']]},
   {kind:'fight',title:'Break the line',at:[-60,60],crew:['bulwark','bomber','guard'],when:['rivet',undefined]},
   {kind:'hold',title:'Protect the witness',at:[-60,0],time:30,crews:[['scout','bomber'],['bulwark','scout'],['shooter','guard']],say:[['Inez','One of his men wants to talk. Keep him breathing until I get there.']]},
   {kind:'search',title:'What he left behind',spots:[[-52,8,'Echo','Earpiece. Still on.'],[-68,-6,'Echo','Sheet music. The rests are marked with street names.'],[-52,-22,'Echo','He’s knocking on something. Can you hear it? Knock, knock, knock. Then he counts.']]}
  ],paper:['TWO OF THEM?','Dockworkers: “They came back for us. Both of them.” By Vera Pike'],end:'Echo holds the earpiece out so you can both hear. Three slow knocks, and a calm voice counting backward in perfect time. “That’s him,” she says. “That’s how he says goodnight.” The hair stands up on your arms. You have heard that knock before.'},

 {title:'Countdown',district:'Midtown',start:[-60,-84],join:true,
  brief:'Five charges sit on the main lines, set to fire together. If they do, every hospital in the city loses power in the same second, including the one on Seventh. Echo knows where he put them. She helped him choose.',hint:'The clock stops while you cut a charge. Let go on gold to keep your speed between them.',
  steps:[
   {kind:'work',title:'First charge',at:[-60,-30],stages:cut,clock:84,join:true,say:[['Conductor','Ladies and gentlemen. Please hold your applause until the end.'],['Echo','Harbor first. Move!']]},
   {kind:'work',title:'Second charge',at:[-30,30],stages:[['dodge','Tripwire!'],['swing','Lift the casing!'],['fight','Snip it!']],keep:true,say:[['Inez','One down. These splices are beautiful work. That worries me.']]},
   {kind:'work',title:'Third charge',at:[0,-30],stages:[['fight','Snip it!'],['fight','And the other!'],['dodge','Decoy! Back!']],keep:true,say:[['Echo','I told him hospitals were a waste of a target. He said, “Exactly.”']]},
   {kind:'work',title:'Fourth charge',at:[30,60],stages:[['swing','Pull the timer!'],['dodge','Tripwire!'],['fight','Snip it!']],keep:true,say:[['Conductor','Accelerando, please.'],['Skyhook','That means faster. I looked it up. I hate that I looked it up.']]},
   {kind:'work',title:'Last charge',at:[90,30],stages:[['dodge','Tripwire!'],['fight','Snip it!'],['swing','Throw it clear!'],['fight','Now!']],keep:true,say:[['Inez','One left. I can’t look. Tell me when to look.']]},
   {kind:'fight',title:'He sent collectors',at:[90,30],crew:['bulwark','shooter','bomber','scout'],say:[['Echo','They came to pick up the pieces. There aren’t any pieces.'],['Skyhook','That was a joke! Echo made a joke!']]},
   {kind:'search',title:'Study the wiring',spots:[[82,38,'Inez','Turn it over. There. Those two loops.'],[98,22,'Inez','No. No, no. Nobody ties off like that.'],[82,22,'Inez','I tie off like that. Because he taught me.']],say:[['Inez','Bring me what’s left. I need to see how it was made.']]},
   {kind:'scene',name:'vale'}
  ],paper:['FIVE SECONDS TO SPARE','Every hospital in the city stayed lit. Somebody counted. By Vera Pike'],end:'Five green lights. Inez has gone very quiet. “His name is Tomás Vale,” she says finally. “He was my boss for eleven years. He was my friend. I spoke at his funeral. He died in the fire at substation nine.” You were there. You have never told anyone you were there.'},

 {title:'Runaway',district:'East Heights',start:[45,-45],join:true,
  brief:'Tomás Vale built the city’s grid beside Inez. Everyone thought he died behind a jammed door at substation nine, knocking, while somebody walked past. Now he is driving the grid’s heart across East Heights in the back of a truck.',hint:'Swing in close and tap Grab. A full Focus meter pays for a finishing move.',
  steps:[
   {kind:'go',title:'Visit substation nine',to:[[75,-45],[90,-60]],join:true,say:[['Inez','That’s where they found his coat. I want to see it again. ...Yellow? You’ve gone quiet.'],['Skyhook','Just watching my step.'],['Echo','You’re not. Your breathing changed.']]},
   {kind:'search',title:'Look for the real story',spots:[[82,-66,'Inez','Dents. On the inside of the door. He was knocking the whole time.'],[98,-52,'Inez','The cable duct’s been forced. He got out. He got out, and he never called me.'],[82,-52,'Echo','There’s a chair in the window across the street. He sat there to see who would come. He told me nobody did.']]},
   {kind:'choice',id:'truth',who:'Inez',ask:'Inez is holding your line reel up to the light. “This is Tomás’s. He built this, there’s only one. It was in here with him.” She looks at you, at the bag, at the coat. “Where did you get it?” In your head, someone is still knocking.',
    a:['“I was outside that door.”','You heard him. ...No. Don’t stop talking. Tell me all of it. I’m still here.'],b:['“I found it.”','...Found it. Okay. Okay. Let’s just get the truck.']},
   {kind:'tail',title:'Shadow the truck',at:[90,-30],time:28,say:[['Echo','Engine. Heavy one. He’s moving it tonight.'],['Inez','Follow it. Quietly.']]},
   {kind:'chase',title:'Stop the truck',at:[60,0],stages:[['dodge','Hang on!'],['fight','Smash the roof!'],['dodge','Shots! Duck!'],['swing','Swing around!'],['fight','Kick the driver!'],['swing','Rope the wheels!']]},
   {kind:'fight',title:'Clear the escort',at:[60,30],crew:['bulwark','bomber','guard'],say:[['Echo','Escort’s here. Together this time.']]},
   {kind:'chase',title:'The second truck',at:[90,60],stages:[['swing','Swing around!'],['dodge','Hang on!'],['fight','Smash the roof!'],['dodge','Shots! Duck!'],['swing','Rope the wheels!']],say:[['Inez','It’s empty! It was a decoy. There’s another one, north!'],['Conductor','A good audience is a patient one.']]},
   {kind:'hold',title:'Shut down the core',at:[60,60],time:30,crews:[['bulwark','shooter'],['drone','drone','drone'],['bomber','guard']],say:[['Inez','That’s the real one. I have to power it down slowly or it takes the block with it.'],['Inez','For what it’s worth, you came back. Most people don’t come back.','truth','a']]},
   {kind:'fight',title:'His best',at:[60,60],crew:['bulwark','bulwark','bomber','shooter'],say:[['Conductor','I saw a courier through the glass that night. A bag. A bowl of soup. Then I saw their back.'],['Conductor','I have wondered ever since what flavor it was.'],['Skyhook','...Wonton.']]}
  ],paper:['DEAD MAN DRIVING','Engineer Vale is alive. So who left him there? By Vera Pike'],end:'There’s a music stand in the back of the truck, and a note in Vale’s handwriting. “Tallest roof. Bring the girl. Bring Inez, if she still has the nerve. And bring the courier. I believe we’ve met.”'},

 {title:'Final movement',district:'East Heights',start:[15,-15],join:true,
  brief:'Crown’s old tower hums like a struck string. Vale has wired himself into the grid, and he means to play the whole city as one instrument, until somebody listens. When the piece ends, so does the power. For good.',hint:'Dodge through his rings as they turn gold. That is the opening he never rehearsed for.',
  steps:[
   {kind:'go',title:'Into the storm',to:[[30,0],[45,15]],join:true,say:[['Nana Jo','I know you’re busy, love. I can see you from the window. Mind the lightning. I’m not worried. I’m a bit worried.'],['Conductor','You swing, she follows, Inez worries. Rhythm. It was always rhythm.'],['Inez','I’m coming up the stairs. Don’t argue. I’m coming up.']]},
   {kind:'fight',title:'First movement',at:[45,15],crew:['bulwark','bomber','shooter','guard'],say:[['Sideband','Surprise, it’s me! I’m sitting on his frequency. His rings are going to drag a little. You’re welcome!','sideband','a'],['Inez','Channel nine. She was right, it does help.','sideband','b'],['Skyhook','Evening, everyone! We’re the opening act!']]},
   {kind:'work',title:'Cut the first string',at:[45,15],stages:[['dodge','Live wire!'],['swing','Unhook it!'],['fight','Cut it!'],['dodge','Whiplash!']],say:[['Inez','He’s strung cables between the towers. Cut them and the note goes flat.']]},
   {kind:'fight',title:'Second movement',at:[60,30],crew:['drone','drone','drone','drone'],say:[['Echo','He built those from my hands. I hate them.']]},
   {kind:'go',title:'Up the scaffolding',to:[[75,45]],say:[['Vera Pike','This is Vera Pike, on the roof of the Ledger. I’ve asked one question all year. I think I’m looking at the answer.']]},
   {kind:'hold',title:'Cut the second string',at:[75,45],time:30,crews:[['shade','shade'],['bulwark','shooter'],['bomber','shade']],say:[['Conductor','I could make another you, Echo. I kept the notes.'],['Echo','Then you’ll need a bigger chair.'],['Skyhook','Two jokes! She’s on fire!']]},
   {kind:'scene',name:'stairs'},
   {kind:'fight',title:'Beat the Conductor',at:[45,75],crew:['Conductor'],say:[['Conductor','Has your friend told you, Inez? Who it was that walked away?'],['Inez','Yes, Tomás. They told me themselves.','truth','a'],['Inez','...No. Told me what?','truth','b'],['Skyhook','It was me, Inez. I heard him and I kept walking. I’m sorry. I’ll say it all day. But let me stop him first.','truth','b'],['Skyhook','It was me at the door. I’ve been trying to answer it ever since.','truth',undefined],['Conductor','I knocked for nine minutes. Listen to what I made of it.']]},
   {kind:'work',title:'Get him out',at:[45,75],stages:[['swing','Lift the coil away!'],['dodge','Last spark!'],['fight','Knock. Knock. Knock.'],['fight','Open the door!']],say:[['Inez','He’s wired in. He can’t get out. Please don’t hurt him.'],['Skyhook','Mr. Vale? I can hear you. I’m late. I’m really, really late. But I’m here.']]}
  ],finale:'Encore',paper:['WE DID.','All year this column has asked who asked for Skyhook. An answer. By Vera Pike'],end:'The lights hold. Inez climbs the last stairs and sits down beside her old friend until the ambulance comes. He looks at the reel on your shoulder for a long time. “It hums,” he says. “I could never work out why.” Down in the street, someone starts to clap. Echo looks at you. “Do they always do that?” You tell her to wait until they learn her name.'}
];
// Boss turns and last words, by mission.
const radio=[
 {clear:[['Inez','You hit like a freight train.'],['Skyhook','You should see me with stairs.']]},
 {phase:[['Inez','He’s overheating! Watch that second swing.']],clear:[['Inez','That transmitter is still on. Shh. Listen.']]},
 {clear:[['Inez','Got her! Two blocks away!']]},
 {phase:[['Sideband','Okay. Okay! Turning up the volume.']],clear:[['Inez','Channels are clear. Well done, both of... well, you.']]},
 {clear:[['Inez','Road’s open. They made it.']]},
 {phase:[['Crown','Enough! Every light in this city is mine!']],clear:[['Inez','Look up. Look up!']]},
 {clear:[['Inez','Got it. Tallest roof on the west side.'],['Skyhook','That’s the wrong way. I have to go home.']]},
 {phase:[['Echo','You were supposed to stay down. Why don’t you stay down?'],['Skyhook','Somebody’s knocking.']],clear:[['Inez','Let’s all go somewhere dry.']]},
 {clear:[['Inez','He’s counting. What happens at zero?']]},
 {clear:[['Inez','I need a minute.']]},
 {clear:[['Conductor','Do come up.']]},
 {phase:[['Conductor','Faster now! From the top!'],['Echo','He pauses after every ring. Hit him there!']],clear:[['Inez','It’s over. Every light is still on. Every single one.']]}
];
// Free roam chatter: quips when a crime comes in, and voices from Sam's other life afterwards. Read in order, then again.
const quips=[
 'Somebody call for a person in a coat?','I can hear you. I’m on it.','This is my lunch break, you know.','Hi! Put that down. Hi!','Do any of you have a day job? Can I have it?',
 'Okay. Knees bent. Try to look tall.','I had a really good line for this. It’s gone.','Everybody be cool. I’m not, but you should be.','You picked my block? On soup night?','Coming in! Mind the scarf!'
];
const aftermath=[
 ['Mr. Bell','Table four has been waiting since Tuesday, Sam.'],['Nana Jo','There’s a plate in the oven, love. It’s been there a while. Bring a hammer.'],['Vera Pike','One saved, one lamppost ruined. The Ledger sends its invoice.'],
 ['Inez','Nice work. Also you are standing on my cable.'],['Nana Jo','You left the good scarf on my radiator. The red one. It’s dry now.'],['Mr. Bell','A customer says the soup came in through the window. Explain the window, Sam.'],
 ['Vera Pike','A witness describes our hero as “sweaty but polite.” We print the facts.'],['Inez','I’ve named a breaker after you. It trips a lot.']
];
// Comic cutscenes: [picture, speaker, line]. No speaker means Sam is telling it. before3 plays ahead of mission 3; the named ones play partway through.
// A picture written ledger|headline|line|photo is a newspaper front page.
const comics={
 before1:[['panel-sam','','My name is Sam Calloway. I deliver noodles. I’m late for nearly everything.'],
  ['panel-door','','Three years ago I was late with an order, and I heard knocking. It came from behind the door of substation nine.'],
  ['panel-door','','I thought, somebody should look into that. Then I kept walking. The soup was getting cold.'],
  ['ledger|ENGINEER LOST IN SUBSTATION FIRE|Police seek a passer-by who may have heard him knocking|panel-dark','','They never found out who walked past that door.'],
  ['panel-kitchen','Nana Jo','If you can hear it, Sam, it’s yours to answer. That’s all being good is. The rest is just manners.'],
  ['panel-bin','','She was talking about the kettle. But I went back. In the ash there was a line reel, and it hums whenever something is about to go wrong.'],
  ['panel-hero','','So I sewed a coat. I’ve been trying to answer that door ever since.'],
  ['panel-dark','Inez','Hello? This is maintenance. The harbor just went dark. If anyone can hear me...']],
 before2:[['ledger|WHO ASKED FOR THIS?|Masked stranger wrecks two vans at the harbor. By Vera Pike|panel-hero','Vera Pike','I have one simple question for our friend in the yellow coat. Who asked?'],
  ['panel-sam','','Nobody, Vera. Nobody ever asks. They just knock.'],
  ['panel-harbor','Inez','Eleven years I kept those keys on a chain around my neck. I took them off to eat a sandwich.'],
  ['panel-rivet','','Rivet. Half the harbor owes him a favor. The other half is afraid of him.']],
 before3:[['ledger|SKYHOOK SINKS PIER|Vigilante now has a name. City now has a repair bill|panel-harbor','','She named me! It’s a terrible article. I cut it out anyway.'],
  ['panel-sam','Mr. Bell','Two hours for one soup, Sam! It is hot soup! Hot is the whole idea of it!'],
  ['panel-sideband','Sideband','Goooood evening! You’re listening to every station at once.'],
  ['panel-city','Inez','She is standing on the emergency band. People are dialing for help and getting a drum solo.']],
 before4:[['panel-kitchen','Nana Jo','You look tired, love. You look like somebody’s been throwing you at things.'],
  ['panel-kitchen','','I told her it was work. That’s not a lie. It’s just not the part she’d want to hear.']],
 before5:[['panel-crown','Crown','They let it all run for free. Light, for anyone. Imagine.'],
  ['panel-dark','Inez','Block by block, it’s all going to him. And there’s a hospital on the next block.'],
  ['panel-kitchen','','It’s Nana’s birthday. Seven o’clock. I said I’d be there. I wrote it on my hand.']],
 before7:[['panel-city','','For three weeks the lights stayed on. People started waving at the rooftops. I got good at waving back.'],
  ['panel-sam','Mr. Bell','You are a good kid. You are a terrible courier. I will need the bag back by Friday.'],
  ['panel-echo','','Then somebody waved at the rooftops, and someone waved back, and it wasn’t me.']],
 nest:[['panel-echo','Echo','Do you know you hum when you’re up high? He never noticed. I noticed.'],
  ['panel-dark','Inez','That’s not a villain talking. That’s a lonely kid with a very good camera.'],
  ['panel-dark','','Then the lights went out on Alder Street. Nana was on the stairs.']],
 before8:[['ledger|SKYHOOK CUT THE POWER|The Ledger has the photographs. By Vera Pike|panel-echo','Vera Pike','I take no pleasure in being right.'],
  ['panel-sam','','A broken wrist. She says it’s nothing. She said it from a hospital bed, with her good coat folded on the chair.'],
  ['panel-bin','','I was across town being a hero when she fell. She was calling me. I have the message. It’s four seconds long.'],
  ['panel-bin','','So that’s that. No coat, no reel, no Skyhook. Let somebody else hear it.']],
 ward:[['panel-kitchen','Nana Jo','You’re on time. I don’t like it.'],
  ['panel-sam','','I told her I’d quit my other job. She did three clues of the crossword before she answered.'],
  ['panel-kitchen','Nana Jo','Seven letters. “Refuses to stay down.” You left a red scarf on my radiator in March, Sam. I’ve known since March.'],
  ['panel-kitchen','Nana Jo','I fell on some stairs. Stairs do that. A girl from the fourth floor heard me and came. Somebody always has to be the one who comes.'],
  ['panel-sam','Nana Jo','Now. There’s a bin behind that noodle shop, and they collect at ten.']],
 coat:[['panel-bin','','It smelled of old broth. The scarf was wet. And under all of it, very quietly, the reel was humming.'],
  ['panel-hero','','I know. I can hear it.']],
 before9:[['ledger|WE HAD THE WRONG ONE|A correction, on page one, where it belongs. By Vera Pike|panel-lift','','She still asked who asked. But she spelled my name right.'],
  ['panel-roof','Echo','He showed me your videos every night. He said, “This is what the audience loves.”'],
  ['panel-maestro','Echo','He never told me his name. He conducts. We play.'],
  ['panel-duo','Inez','Then let’s go off script.']],
 before10:[['panel-kitchen','Nana Jo','And who’s this? Does she eat? She looks like nobody’s asked her. Sit. Both of you, sit.'],
  ['panel-kitchen','Echo','Is there something I have to give you afterward?'],
  ['panel-kitchen','Nana Jo','Yes, love. The bowl.'],
  ['panel-roof','','She had four helpings. On the way home she didn’t say anything for six blocks. Then she said, “Can we go back on Sunday?”']],
 vale:[['panel-dark','Inez','He soldered with his eyes closed. He said you could hear a bad joint.'],
  ['panel-maestro','Inez','I thought he was being funny. He was telling me who he was.'],
  ['panel-door','','Substation nine. I know that door. I know exactly how it sounds.']],
 before12:[['panel-tower','Conductor','I kept eleven million people warm, and when I knocked, not one of them came.'],
  ['panel-door','Conductor','So I sat across the street and I waited, to see how long it would take. Do you know what I learned? The city can’t hear one man. But it will hear silence.'],
  ['panel-sam','','He built all of this because nobody answered. And the nobody was me.'],
  ['panel-roof','Echo','I know how this one ends. He wrote it for me. I would like to change it.']],
 stairs:[['panel-tower','Inez','Two hundred and six steps. I counted them. It kept me from thinking.'],
  ['panel-duo','Inez','You told me the truth when it cost you something. So I’ll walk in there next to you.','truth','a'],
  ['panel-duo','Inez','You’ve been wanting to say something since substation nine. Say it after. But say it.','truth','b'],
  ['panel-duo','Echo','You don’t have to do anything up there. We’ll do it. You just be who he has to look at.']],
 ending:[['panel-dawn','','The sun came up the way it always does. This time, a lot of people were outside to see it.'],
  ['ledger|WE DID.|All year this column has asked who asked for Skyhook. An answer. By Vera Pike|panel-duo','Vera Pike','Mrs. Okafor, ninth floor. Four dockworkers. A children’s ward. Every one of us, every time we knocked.'],
  ['panel-harbor','Rivet','Harbor’s hiring. They gave me a new mug. It says “RIVET.” I’m fine. There’s something in my visor.','rivet','a'],
  ['panel-sideband','Sideband','And that was the sunrise! Requests are open. No sirens. I promise.','sideband','a'],
  ['panel-sam','Mr. Bell','Fine! You are hired again! But the window is not a door, Sam!'],
  ['panel-kitchen','','Sunday. Six bowls. Inez brought a pie. Echo gave hers back washed. She’d practiced.'],
  ['panel-kitchen','Nana Jo','You’re late, love.'],
  ['panel-hero','','It still hums. It always will. If you can hear it, it’s yours.']]
};
const reelNames={ending:['Ending',12],nest:['Echo’s nest',7],ward:['The ward',8],coat:['The coat',8],vale:['Vale',10],stairs:['The stairs',12]};
