'use strict';
// Every mission, step by step. Places are [x, z] on the city map; a spot on a building means its roof.
// go: reach the rings   fight: clear a crew   work: button prompts at a fixed spot   hold: guard a ring until the bar fills
// search: find the clues   tail: follow a car without being seen   chase: grab a getaway car   choice, scene: story moments
// say plays as a step begins. A line or step with when only appears if that choice was made earlier.
const cut=[['dodge','Watch the sparks!'],['fight','Pull the panel!'],['swing','Reroute the line!']];
const episodes=[
 {title:'Last light',district:'West Harbor',start:[-45,-75],
  brief:'The harbor goes dark. A maintenance channel is still open, and the woman on it is out of breath. Her name is Inez, and she is holding the only keys to the city grid.',hint:'Hold Fight for a combo. Dodge when a warning turns gold, then hit Fight to counter.',
  steps:[
   {kind:'go',title:'Reach the harbor',to:[[-60,-60],[-75,-15]],say:[['Inez','This is maintenance, harbor side. If anyone can hear me, I have company.'],['Inez','Yellow coat on the roof! Yes, you! Do not stop there, come here!']]},
   {kind:'fight',title:'Save the engineer',at:[-60,0],victim:true,crew:['scout','scout'],say:[['Inez','They want the grid keys. Please do not let them near my bag.']]},
   {kind:'fight',title:'Hold them off',at:[-60,0],victim:true,crew:['scout','shooter','scout'],say:[['Inez','That was only the first van. There is a second van!']]},
   {kind:'go',title:'Get to the substation',to:[[-60,30],[-90,30]],say:[['Inez','I’m Inez. I fix things. You break things. We should talk.'],['Inez','There is a breaker by the water. If I can get it closed, the harbor gets its lights back.']]},
   {kind:'work',title:'Close the breaker',at:[-90,0],stages:cut,say:[['Inez','I am on the other end, talking you through it. Wait for the ring, then press.']]},
   {kind:'hold',title:'Guard the breaker',at:[-90,0],time:24,crews:[['scout','scout'],['shooter','scout'],['scout','scout','shooter']],say:[['Inez','It needs time to warm up. Stay in that circle and keep them off it.']]},
   {kind:'search',title:'Find how they got in',spots:[[-82,-24,'Inez','Cut clean. They knew which cable.'],[-98,18,'Inez','Boot prints, size enormous. Paint flakes. Red.'],[-68,24,'Inez','That is a map of my grid. My own handwriting. Who gave them that?']],say:[['Inez','Lights are up! Now look around for me. This was not a robbery.']]},
   {kind:'fight',title:'Break the blockade',at:[-60,30],crew:['guard','scout','shooter'],say:[['Rivet','So you’re the bug on my windshield. Boys, get me a cloth.']]}
  ],end:'Inez is safe, but while you were fighting, someone lifted her bag. The keys are gone. She points at a flash of orange across the docks, where a very large man is loading a barge.'},

 {title:'Iron tide',district:'West Harbor',start:[-75,-45],
  brief:'His name is Rivet. He built half the cranes on this waterfront and welded himself into the armor when the yard closed. Somebody is paying him to move the grid keys tonight.',hint:'When you follow a car, stay high and keep your distance.',
  steps:[
   {kind:'search',title:'Ask around the docks',spots:[[-98,-52,'Inez','Shipping tag, no sender. Paid in advance.'],[-68,-36,'Inez','Someone tapped a rhythm into this dust. One two three. Odd.'],[-82,-6,'Inez','Loader keys. The truck is still warm. Find it!']],say:[['Inez','Rivet used to fix toys for the kids on my street. I do not understand this.']]},
   {kind:'tail',title:'Follow the loader',at:[-90,-30],time:26,say:[['Inez','There! Do not touch it. Let it take us to him.'],['Inez','Stay up high. If the driver sees yellow, we lose him.']]},
   {kind:'fight',title:'Clear the loading bay',at:[-60,60],crew:['scout','guard','scout'],say:[['Inez','He’s led us right to the bay. Say hello.']]},
   {kind:'go',title:'Climb to the crane office',to:[[-75,75]],say:[['Inez','The barge is locked to a crane. The controls are up there.']]},
   {kind:'work',title:'Lock the crane',at:[-75,75],stages:[['fight','Break the lock!'],['swing','Swing the hook clear!'],['dodge','Steam!'],['fight','Jam the gears!']]},
   {kind:'fight',title:'Hold the roof',at:[-75,75],crew:['shooter','scout','shooter','guard'],say:[['Rivet','Who touched my crane? WHO TOUCHED MY CRANE?']]},
   {kind:'fight',title:'Beat Rivet',at:[-90,60],crew:['Rivet'],say:[['Rivet','Twenty-six years I kept this harbor standing. You know what they gave me? A mug.']]},
   {kind:'choice',id:'rivet',who:'Rivet',ask:'Rivet sits down hard. The welds on his armor have split. “Go on,” he says. “Call them. Or don’t. I never asked who I was working for. That’s the truth.”',
    a:['Let him walk','Then I owe you one. Rivet pays what he owes.'],b:['Leave him for the police','Fair. Take my shoulder plate, kid. You’ll need it more than me.']}
  ],end:'A transmitter falls out of Rivet’s glove, still live. A bright voice cuts through the static. “Keys copied! Thanks, big guy. Cut the relays.”'},

 {title:'Ghost signal',district:'Midtown',start:[15,-75],
  brief:'The emergency channel is pure noise. Ambulances are driving blind. Someone called Sideband is broadcasting over every siren in the city, and she is having a wonderful time.',hint:'Follow the blue rings. Swing or push into walls to climb. Tap the alert to aim.',
  steps:[
   {kind:'go',title:'First relay',to:[[15,-45]],say:[['Inez','Three relays, three rooftops. I’ll walk you through it.']]},
   {kind:'work',title:'Restart the relay',at:[15,-45],stages:cut},
   {kind:'hold',title:'Let it find a signal',at:[15,-45],time:18,crews:[['scout','scout'],['shooter','scout']],say:[['Sideband','Ooh, a caller! You’re live on the air. What’s your name, sweetheart?'],['Inez','Do not talk to her.']]},
   {kind:'go',title:'Second relay',to:[[-15,-15],[15,-15]],say:[['Inez','That’s one. I can hear the hospitals again.']]},
   {kind:'fight',title:'Clear the roof',at:[15,-15],crew:['scout','shooter','guard'],say:[['Sideband','I sent you some fans! They’re very hands-on.']]},
   {kind:'work',title:'Restart the relay',at:[15,-15],stages:[['swing','Raise the mast!'],['dodge','It’s live!'],['fight','Seat the fuse!']]},
   {kind:'fight',title:'Clear the air',at:[0,0],crew:['drone','drone','drone'],say:[['Sideband','And now, the weather. Cloudy, with a chance of these.'],['Inez','Tap Fight near a drone to zip straight to it!']]},
   {kind:'go',title:'Last relay',to:[[15,15]]},
   {kind:'hold',title:'Trace Sideband',at:[15,15],time:22,crews:[['scout','guard'],['drone','drone'],['shooter','scout']],say:[['Inez','This is the one. Give me twenty seconds and I’ll have her address.'],['Sideband','You wouldn’t. Rude. You would?']]}
  ],end:'Three green lights. The sirens come back all at once, from every direction, like the city clearing its throat. Sideband is two blocks away, and she is laughing.'},

 {title:'Dead air',district:'Midtown',start:[-15,-45],
  brief:'Cornered, Sideband has locked the elevators in four buildings with people inside, and she’s reading their names on the air. She calls it audience participation.',hint:'Dodge her three-shot volleys. Hold Fight to close the gap.',
  steps:[
   {kind:'go',title:'Free the trapped',to:[[-15,-15],[15,15],[-45,-15],[-15,15]],people:true,clock:52,say:[['Sideband','First up is Mrs. Okafor, ninth floor! She’s been in there an hour. How are your knees, Mrs. Okafor?'],['Inez','Four roofs, four hatches. Hurry!']]},
   {kind:'tail',title:'Follow the signal van',at:[30,30],time:26,say:[['Inez','Everyone’s out. The broadcast is moving. She’s in a van!']]},
   {kind:'chase',title:'Stop the van',at:[0,60],stages:[['dodge','Feedback blast!'],['fight','Rip the dish off!'],['swing','Swing around!'],['swing','Rope the wheels!']],say:[['Sideband','Okay, this isn’t fun anymore. Driver! DRIVER!']]},
   {kind:'fight',title:'Clear the crew',at:[0,30],crew:['guard','shooter','scout','shooter'],say:[['Inez','She jumped out. She’s headed for the roof.']]},
   {kind:'work',title:'Kill the jammer',at:[-15,45],stages:[['fight','Smash the dial!'],['dodge','Feedback!'],['fight','Smash the other dial!'],['swing','Pull the antenna!']]},
   {kind:'fight',title:'Beat Sideband',at:[-15,45],crew:['Sideband','scout'],say:[['Sideband','Welcome to the show. You’re tonight’s special guest.']]},
   {kind:'choice',id:'sideband',who:'Sideband',ask:'Her visor is cracked and the grin is gone. “I just play what I’m sent,” she says. “I used to do weddings.” She holds out her headset. It still reaches every speaker in the city.',
    a:['Keep the headset, call us if he calls','You’re giving me a job? Nobody gives me a job. Okay. Okay!'],b:['Take the headset','Fine. Channel nine is the good one. Turn it up, it helps.']}
  ],end:'The radio crackles back to life, and the first clear voice on it is not a dispatcher. It’s Inez, very quiet. “The grid isn’t down. It’s being drained. All of it is running to one tower.”'},

 {title:'Hot pursuit',district:'East Heights',start:[60,-105],
  brief:'The man in the tower calls himself Crown. His couriers are carrying a backup battery the size of a car through East Heights, taken from a children’s hospital that has four hours of power left.',hint:'Bombers throw where you are heading. Get out of the circle, or dodge on gold.',
  steps:[
   {kind:'go',title:'Pick up the trail',to:[[60,-60],[90,-30],[60,0]],say:[['Inez','That battery runs a children’s ward. Get it back.'],['Inez','They split up. Stay on the next ring.']]},
   {kind:'search',title:'Find which car has it',spots:[[52,8,'Inez','Scorch marks. Something heavy sat here.'],[82,-8,'Inez','Hospital blanket. They didn’t even take the label off.'],[68,24,'Inez','Low tires, heading north. That’s our car.']]},
   {kind:'chase',title:'Stop the courier',at:[60,30],say:[['Inez','There! Grab on!']]},
   {kind:'fight',title:'Stop the crew',at:[60,60],crew:['bomber','scout','guard'],say:[['Crown','You are standing on my road.'],['Inez','Is he talking through their radios? That’s creepy.']]},
   {kind:'hold',title:'Guard the battery',at:[60,60],time:28,crews:[['scout','scout'],['bomber','shooter'],['guard','scout']],say:[['Inez','An ambulance is on the way for it. Hold that corner.']]},
   {kind:'go',title:'Escort the ambulance',to:[[90,60],[90,0],[60,-30]],clock:34,say:[['Inez','Clear the road ahead of it. Go, go!']]},
   {kind:'fight',title:'One last roadblock',at:[60,-30],crew:['guard','bomber','shooter','scout'],say:[['Crown','Kneel, and I will leave them one light. I am not unkind.']]}
  ],end:'Inez rides in the back with the battery and calls you when the ward lights come on. You can hear someone small laughing behind her. Then she says, “I can work with this. Get to the service lift. I’m sending you up.”'},

 {title:'Power trip',district:'East Heights',start:[45,-45],
  brief:'One tower is still lit. From its roof you could read by the glow. Crown stands between you and the master switch, and he has had it carpeted.',hint:'Dodge his swings and counter. At half health, watch for a five-shot volley.',
  steps:[
   {kind:'go',title:'Climb the ridge',to:[[45,15]],say:[['Crown','A city is a kingdom that forgot it had a king.'],['Inez','Do not let him monologue. Climb.']]},
   {kind:'fight',title:'Break the outer guard',at:[45,15],crew:['guard','shooter','guard'],say:[['Crown','My guard. I had uniforms made.']]},
   {kind:'work',title:'Cut the drain',at:[45,15],stages:[['fight','Break the seal!'],['dodge','Arc flash!'],['swing','Pull the main cable!'],['fight','Ground it!']],say:[['Inez','That cable is feeding his roof. Lose it.']]},
   {kind:'fight',title:'Clear the sky',at:[60,30],crew:['drone','drone','drone','drone'],say:[['Crown','You will not touch my light.']]},
   {kind:'go',title:'Up to the balcony',to:[[75,45]]},
   {kind:'hold',title:'Overload his shields',at:[75,45],time:26,crews:[['guard','scout'],['bomber','shooter'],['guard','guard']],say:[['Inez','I’m pushing everything back up his own line. Stay there and keep it open!']]},
   {kind:'fight',title:'Beat Crown',at:[45,75],crew:['Crown'],say:[['Crown','I bought this city light by light. What did you ever pay for it?']]},
   {kind:'work',title:'Throw the switch',at:[45,75],stages:[['fight','Break the glass!'],['swing','Pull!']],say:[['Inez','That’s it. That’s the one. Both hands. Look up when you do it.']]}
  ],end:'Lights sweep from the harbor to the hills. Over the radio, a thousand voices cheer. Then Inez goes quiet. “If you’re up here,” she says, “who is that on the bridge?”'},

 {title:'Copycat',district:'Midtown',start:[0,-66],
  brief:'A storm rolls in, and someone in your silhouette is swinging between substations. Every roof she touches goes dark. The papers have already decided it’s you. Inez calls her Echo.',hint:'She marks her route in rings. Keep up, and keep your eyes open.',
  steps:[
   {kind:'go',title:'Follow the trail',to:[[15,-45],[15,-15],[45,15],[15,45]],say:[['Inez','I have you on two cameras. In two different places.'],['Inez','So who is that?']]},
   {kind:'search',title:'Search her nest',spots:[[12,48,'Inez','Dozens of screens. They’re all you. Every rooftop, every night.'],[18,42,'Inez','She’s been drawing your swings. The angles are perfect.'],[12,40,'Inez','One photo isn’t of you. It’s a birthday cake with no name on it.']],say:[['Inez','Somebody’s been living up here.']]},
   {kind:'fight',title:'It’s a trap',at:[0,60],crew:['drone','drone','drone','drone'],say:[['Echo','You drop your left shoulder before you let go.'],['Inez','She’s on our channel!']]},
   {kind:'go',title:'Catch her',to:[[-30,60],[-60,30],[-60,-30],[-30,-60],[0,-60]],clock:40,say:[['Echo','Keep up. Or don’t. I have it on tape either way.']]},
   {kind:'fight',title:'Face the copies',at:[0,-60],crew:['shade','shade','shade'],say:[['Inez','Three of her? Those are projections. Projections that kick!']]},
   {kind:'hold',title:'Trace her signal',at:[0,-60],time:26,crews:[['shade','shade'],['drone','drone'],['shade','shade']],say:[['Inez','She has to be steering them from somewhere. Buy me time.']]},
   {kind:'scene',name:'nest'}
  ],end:'The trace ends on the tallest roof on the west side. A line snaps tight overhead, and a blue scarf vanishes toward it. “She wasn’t running from you,” says Inez. “She was measuring you.”'},

 {title:'Last line',district:'West Harbor',start:[15,-15],
  brief:'She trained on your footage. Every swing, every dive, every dodge. But she has only ever watched you win. She has never seen you get back up.',hint:'She slips out of long combos. Dodge on gold, then counter: that is when she can’t get away.',
  steps:[
   {kind:'go',title:'Cross the storm',to:[[0,30],[-30,0],[-30,-60]],clock:34,say:[['Echo','Four hundred hours of footage. I know what you do next.'],['Inez','Then do something new.']]},
   {kind:'fight',title:'Through her defenses',at:[-30,-60],crew:['shade','shooter','shade','shooter']},
   {kind:'work',title:'Cut her cameras',at:[-15,-45],stages:[['fight','Smash the lens!'],['dodge','Shutter flash!'],['fight','Smash the next!'],['swing','Drop the rig!']],say:[['Inez','She reads you through these. Blind her and it’s a fair fight.'],['Echo','Stop that. Stop it!']]},
   {kind:'hold',title:'Wipe the footage',at:[-15,-45],time:22,crews:[['shade','shade'],['shade','shade','shade']],say:[['Inez','Four hundred hours, deleting. Goodbye, embarrassing landings.']]},
   {kind:'go',title:'To the tallest roof',to:[[-45,-45]],say:[['Echo','Fine. Come up. I don’t need the tapes.']]},
   {kind:'fight',title:'Beat Echo',at:[-45,-45],crew:['Echo'],say:[['Echo','If I’m not better than you, what was all of it for?']]},
   {kind:'choice',id:'echo',who:'Echo',ask:'Echo sits on the ledge, visor cracked, rain running off her hood. “He never told me what to do if I lost,” she says. She sounds more curious than afraid.',
    a:['Hold out a hand','...Your left shoulder. I could help you fix that.'],b:['Leave her the door open','You’re just going? You don’t want to watch me? ...Okay.']}
  ],finale:'Two lines',end:'The storm moves out over the water. For the first time in weeks, nobody in the city is being watched. Inez says, “She kept saying he. Who’s he?”'},

 {title:'Common ground',district:'West Harbor',start:[-15,-15],
  brief:'The man who trained Echo calls himself the Conductor, and Rivet, Sideband and Crown were only ever his rehearsal. His people have come to the harbor to make sure she never says his name again.',hint:'Shields stop everything from the front. Dodge and counter, or dive on them, to break through.',
  steps:[
   {kind:'go',title:'Meet Echo at the pier',to:[[-45,-15]],join:true,when:['echo','a'],say:[['Echo','You came. People do that when they say they will?'],['Inez','The good ones.']]},
   {kind:'go',title:'Answer the call',to:[[-45,-15]],when:['echo','b'],say:[['Inez','A distress call from the pier. No name. Just someone breathing.']]},
   {kind:'go',title:'Answer the call',to:[[-45,-15]],join:true,when:['echo',undefined],say:[['Echo','I called you. I wasn’t sure how.']]},
   {kind:'fight',title:'Hold the pier',at:[-60,-30],crew:['scout','bulwark','scout'],say:[['Inez','Shields up front. Go around, go over, or make them miss.']]},
   {kind:'fight',title:'Second wave',at:[-60,-30],crew:['bomber','shooter','bulwark'],join:true,say:[['Echo','You left the door open. So I came in.','echo','b'],['Echo','More coming. Left side. I’ve got your back.'],['Echo','That is what people say, right?'],['Inez','That is exactly what people say.']]},
   {kind:'go',title:'Get the dockworkers out',to:[[-75,-45],[-90,0],[-75,15],[-60,30]],people:true,clock:48,say:[['Inez','There are night crews still on the pier. Four of them. Go!']]},
   {kind:'fight',title:'Rivet’s debt',at:[-60,60],crew:['bulwark','bulwark','guard'],cracked:true,when:['rivet','a'],say:[['Rivet','Heard you needed a can opener. Already bent their shields for you. We’re even.'],['Echo','Is he a friend?'],['Inez','We’re... workshopping it.']]},
   {kind:'fight',title:'Break the line',at:[-60,60],crew:['bulwark','bomber','guard'],when:['rivet','b'],say:[['Inez','How’s that shoulder plate Rivet gave you? Holding up?']]},
   {kind:'fight',title:'Break the line',at:[-60,60],crew:['bulwark','bomber','guard'],when:['rivet',undefined]},
   {kind:'hold',title:'Protect the witness',at:[-60,0],time:30,crews:[['scout','bomber'],['bulwark','scout'],['shooter','guard']],say:[['Inez','One of his men wants to talk. Keep him breathing until I get there.']]},
   {kind:'search',title:'What he left behind',spots:[[-52,8,'Echo','Earpiece. Still on.'],[-68,-6,'Echo','Sheet music. The rests are marked with street names.'],[-52,-22,'Echo','He’s counting. Can you hear it? He’s counting down.']]}
  ],end:'Echo holds the earpiece out so you can both hear. A calm voice, unhurried, counting backward in perfect time. “That’s him,” she says. “That’s how he says goodnight.”'},

 {title:'Countdown',district:'Midtown',start:[-60,-84],join:true,
  brief:'Five charges sit on the main lines, set to fire together. If they do, every hospital in the city loses power in the same second. Echo knows where he put them. She helped him choose.',hint:'The clock stops while you cut a charge. Let go on gold to keep your speed between them.',
  steps:[
   {kind:'work',title:'First charge',at:[-60,-30],stages:cut,clock:84,join:true,say:[['Conductor','Ladies and gentlemen. Please hold your applause until the end.'],['Echo','Harbor first. Move!']]},
   {kind:'work',title:'Second charge',at:[-30,30],stages:[['dodge','Tripwire!'],['swing','Lift the casing!'],['fight','Snip it!']],keep:true,say:[['Inez','One down. These splices are beautiful work. That worries me.']]},
   {kind:'work',title:'Third charge',at:[0,-30],stages:[['fight','Snip it!'],['fight','And the other!'],['dodge','Decoy! Back!']],keep:true,say:[['Echo','I told him hospitals were a waste of a target. He said, “Exactly.”']]},
   {kind:'work',title:'Fourth charge',at:[30,60],stages:[['swing','Pull the timer!'],['dodge','Tripwire!'],['fight','Snip it!']],keep:true,say:[['Conductor','Accelerando, please.']]},
   {kind:'work',title:'Last charge',at:[90,30],stages:[['dodge','Tripwire!'],['fight','Snip it!'],['swing','Throw it clear!'],['fight','Now!']],keep:true,say:[['Inez','One left. I can’t look. Tell me when to look.']]},
   {kind:'fight',title:'He sent collectors',at:[90,30],crew:['bulwark','shooter','bomber','scout'],say:[['Echo','They came to pick up the pieces. There aren’t any pieces.']]},
   {kind:'search',title:'Study the wiring',spots:[[82,38,'Inez','Turn it over. There. Those two loops.'],[98,22,'Inez','No. No, no. Nobody ties off like that.'],[82,22,'Inez','I tie off like that. Because he taught me.']],say:[['Inez','Bring me what’s left. I need to see how it was made.']]},
   {kind:'scene',name:'vale'}
  ],end:'Five green lights. Inez has gone very quiet. “His name is Tomás Vale,” she says finally. “He was my boss for eleven years. He was my friend. I spoke at his funeral.”'},

 {title:'Runaway',district:'East Heights',start:[45,-45],join:true,
  brief:'Tomás Vale built the city’s grid beside Inez. Everyone thought he died in the substation fire. Now he is driving its beating heart across East Heights in the back of a truck.',hint:'Swing in close and tap Grab. A full Focus meter pays for a finishing move.',
  steps:[
   {kind:'go',title:'Visit substation nine',to:[[75,-45],[90,-60]],join:true,say:[['Inez','That’s where they found his coat. I want to see it again.'],['Echo','He talks about you. Every day.']]},
   {kind:'search',title:'Look for the real story',spots:[[82,-66,'Inez','No scorch marks. There was never a fire in this room.'],[98,-52,'Inez','He left a chair facing the window. He sat here and watched us look for him.'],[82,-52,'Echo','This is where I woke up. I remember that crack in the wall.']]},
   {kind:'tail',title:'Shadow the truck',at:[90,-30],time:28,say:[['Echo','Engine. Heavy one. He’s moving it tonight.'],['Inez','Follow it. Quietly.']]},
   {kind:'chase',title:'Stop the truck',at:[60,0],stages:[['dodge','Hang on!'],['fight','Smash the roof!'],['dodge','Shots! Duck!'],['swing','Swing around!'],['fight','Kick the driver!'],['swing','Rope the wheels!']]},
   {kind:'fight',title:'Clear the escort',at:[60,30],crew:['bulwark','bomber','guard'],say:[['Echo','Escort’s here. Together this time.']]},
   {kind:'chase',title:'The second truck',at:[90,60],stages:[['swing','Swing around!'],['dodge','Hang on!'],['fight','Smash the roof!'],['dodge','Shots! Duck!'],['swing','Rope the wheels!']],say:[['Inez','It’s empty! It was a decoy. There’s another one, north!'],['Conductor','A good audience is a patient one.']]},
   {kind:'hold',title:'Shut down the core',at:[60,60],time:30,crews:[['bulwark','shooter'],['drone','drone','drone'],['bomber','guard']],say:[['Inez','That’s the real one. I have to power it down slowly or it takes the block with it.']]},
   {kind:'fight',title:'His best',at:[60,60],crew:['bulwark','bulwark','bomber','shooter'],say:[['Conductor','Splendid tempo, all of you. One more time, with feeling.']]}
  ],end:'There’s a music stand in the back of the truck, and a note in Vale’s handwriting. “Tallest roof. Bring the girl. Bring Inez, if she still has the nerve.”'},

 {title:'Final movement',district:'East Heights',start:[15,-15],join:true,
  brief:'Crown’s old tower hums like a struck string. Vale has wired himself into the grid, and he means to play the whole city as one instrument. When the piece ends, so does the power. For good.',hint:'Dodge through his rings as they turn gold. That is the opening he never rehearsed for.',
  steps:[
   {kind:'go',title:'Into the storm',to:[[30,0],[45,15]],join:true,say:[['Conductor','You swing, she follows, Inez worries. Rhythm. It was always rhythm.'],['Inez','I’m coming up the stairs. Don’t argue. I’m coming up.']]},
   {kind:'fight',title:'First movement',at:[45,15],crew:['bulwark','bomber','shooter','guard'],say:[['Sideband','Surprise, it’s me! I’m sitting on his frequency. His rings are going to drag a little. You’re welcome!','sideband','a'],['Inez','Channel nine. She was right, it does help.','sideband','b']]},
   {kind:'work',title:'Cut the first string',at:[45,15],stages:[['dodge','Live wire!'],['swing','Unhook it!'],['fight','Cut it!'],['dodge','Whiplash!']],say:[['Inez','He’s strung cables between the towers. Cut them and the note goes flat.']]},
   {kind:'fight',title:'Second movement',at:[60,30],crew:['drone','drone','drone','drone'],say:[['Echo','He built those from my hands. I hate them.']]},
   {kind:'go',title:'Up the scaffolding',to:[[75,45]]},
   {kind:'hold',title:'Cut the second string',at:[75,45],time:30,crews:[['shade','shade'],['bulwark','shooter'],['bomber','shade']],say:[['Conductor','I could make another you, Echo. I kept the notes.'],['Echo','Then you’ll need a bigger chair.']]},
   {kind:'scene',name:'stairs'},
   {kind:'fight',title:'Beat the Conductor',at:[45,75],crew:['Conductor'],say:[['Inez','Tomás. Please. Come down.'],['Conductor','I waited eleven years for you to hear it, Inez. Listen.']]},
   {kind:'work',title:'Unplug him, gently',at:[45,75],stages:[['swing','Lift the coil away!'],['dodge','Last spark!'],['fight','Pull the plug!']],say:[['Inez','Don’t hurt him. Just stop it. Please, just make it stop.']]}
  ],finale:'Encore',end:'The lights hold. Inez climbs the last stairs and sits down beside her old friend until the ambulance comes. Down in the street, someone starts to clap. Echo looks at you. “Do they always do that?” You tell her to wait until they learn her name.'}
];
// Boss turns and last words, by mission.
const radio=[
 {clear:[['Inez','You hit like a freight train.']]},
 {phase:[['Inez','He’s overheating! Watch that second swing.']],clear:[['Inez','That transmitter is still on. Shh. Listen.']]},
 {clear:[['Inez','Got her! Two blocks away!']]},
 {phase:[['Sideband','Okay. Okay! Turning up the volume.']],clear:[['Inez','Channels are clear. Well done, both of... well, you.']]},
 {clear:[['Inez','Road’s open. They made it.']]},
 {phase:[['Crown','Enough! Every light in this city is mine!']],clear:[['Inez','Look up. Look up!']]},
 {clear:[['Inez','Got it. Tallest roof on the west side.']]},
 {phase:[['Echo','You were supposed to stay down. Why don’t you stay down?']],clear:[['Inez','Let’s all go somewhere dry.']]},
 {clear:[['Inez','He’s counting. What happens at zero?']]},
 {clear:[['Inez','I need a minute.']]},
 {clear:[['Conductor','Do come up.']]},
 {phase:[['Conductor','Faster now! From the top!'],['Echo','He pauses after every ring. Hit him there!']],clear:[['Inez','It’s over. Every light is still on. Every single one.']]}
];
// Comic cutscenes: [picture, speaker, line]. before3 plays ahead of mission 3; nest, vale and stairs play partway through a mission.
const comics={
 before1:[['panel-city','','The city runs on one grid. Eleven million people, one heartbeat.'],['panel-dark','Inez','Harbor just dropped off my board. That is not a fault. Somebody turned it off.'],['panel-hero','','Nobody asked you to go. You were already on the edge of the roof.']],
 before2:[['panel-harbor','Inez','Eleven years I kept those keys on a chain around my neck. I took them off to eat a sandwich.'],['panel-rivet','','Rivet. Half the harbor owes him a favor. The other half is afraid of him.']],
 before3:[['panel-sideband','Sideband','Goooood evening! You’re listening to every station at once.'],['panel-city','Inez','She is standing on the emergency band. People are dialing for help and getting a drum solo.']],
 before5:[['panel-crown','Crown','They let it all run for free. Light, for anyone. Imagine.'],['panel-dark','Inez','Block by block, it’s all going to him. And there’s a hospital on the next block.']],
 before7:[['panel-city','','For three weeks, the lights stayed on. People started waving at the rooftops.'],['panel-echo','','Then someone waved back, and it wasn’t you.']],
 nest:[['panel-echo','Echo','Do you know you hum when you’re up high? He never noticed. I noticed.'],['panel-dark','Inez','That’s not a villain talking. That’s a lonely kid with a very good camera.']],
 before9:[['panel-roof','Echo','He showed me your videos every night. He said, “This is what the audience loves.”'],['panel-maestro','Echo','He never told me his name. He conducts. We play.'],['panel-duo','Inez','Then let’s go off script.']],
 vale:[['panel-dark','Inez','He soldered with his eyes closed. He said you could hear a bad joint.'],['panel-maestro','Inez','I thought he was being funny. He was telling me who he was.']],
 before12:[['panel-tower','Conductor','Eleven years I tuned this city, and no one ever heard the music.'],['panel-maestro','Conductor','Tonight you will all listen. And then, silence.'],['panel-roof','Echo','I know how this one ends. He wrote it for me. I would like to change it.']],
 stairs:[['panel-tower','Inez','Two hundred and six steps. I counted them. It kept me from thinking.'],['panel-duo','Echo','You don’t have to do anything up there. We’ll do it. You just be who he has to look at.']],
 ending:[['panel-dawn','','The sun came up the way it always does. This time, a lot of people were outside to see it.'],['panel-harbor','Rivet','Harbor’s hiring. I said I’d ask if you wanted your crane back. That was a joke. Rivet jokes now.','rivet','a'],['panel-sideband','Sideband','And that was the sunrise! Requests are open. No sirens. I promise.','sideband','a'],['panel-duo','Inez','I left the channel open. In case either of you wants breakfast.'],['panel-hero','','Two lines over the city. Still learning each other’s rhythm.']]
};
