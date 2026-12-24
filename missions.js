'use strict';
// Every mission, step by step. Places are [x, z] on the city map; a spot on a building means its roof.
// go: reach the rings   fight: clear a crew   work: button prompts at a fixed spot   hold: guard a ring until the bar fills
// search: find the clues   tail: follow a car without being seen   chase: grab a getaway car   choice, scene: story moments
// when: [choice, value] or [choice, '!value'] for everyone else.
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
   {kind:'scene',name:'hello'},
   {kind:'go',title:'Get to the substation',to:[[-60,30],[-90,30]],say:[['Inez','Testing. I’m Inez. I fix things. You break things.'],['Skyhook','I also do noodles.'],['Inez','What?'],['Skyhook','Nothing. Where’s the breaker?']]},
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
   {kind:'scene',name:'mug'},
   {kind:'fight',title:'Beat Rivet',at:[-90,60],crew:['Rivet'],say:[['Skyhook','For what it’s worth, it’s a good mug.'],['Rivet','It chips.']]},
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
   {kind:'scene',name:'onair'},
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
   {kind:'scene',name:'taps'},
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
   {kind:'choice',id:'dinner',who:'Nana Jo',ask:'Your phone is buzzing. It is Nana, on the kitchen line. The ambulance is two blocks out, and there is time for one sentence.',
    a:['“I’m not going to make it. I’m sorry.”','Well. Thank you for ringing, love. I’ll save you a slice.'],b:['“Ten minutes! I’m ten minutes away!”','Ten minutes! I’ll light the candles, then.']},
   {kind:'go',title:'Escort the ambulance',to:[[90,60],[90,0],[60,-30]],clock:34,say:[['Inez','Clear the road ahead of it. Go, go!']]},
   {kind:'fight',title:'One last roadblock',at:[60,-30],crew:['guard','bomber','shooter','scout'],say:[['Crown','Kneel, and I will leave them one light. I am not unkind.'],['Skyhook','I missed cake for this. You have no idea how unkind I am.']]},
   {kind:'scene',name:'cake'}
  ],paper:['CHILDREN’S WARD SAVED','By ambulance crews. Skyhook also present. By Vera Pike'],end:'Inez calls when the ward lights come on. You can hear someone small laughing behind her. You eat the cake standing up. “He has to feed that tower through one cable,” Inez is saying in your ear. “One. I can work with one.”'},

 {title:'Power trip',district:'East Heights',start:[45,-45],
  brief:'One tower is still lit. From its roof you could read by the glow. Crown stands between you and the master switch, and he has had it carpeted.',hint:'Dodge his swings and counter. At half health, watch for a five-shot volley.',
  steps:[
   {kind:'go',title:'Climb the ridge',to:[[45,15]],say:[['Crown','A city is a kingdom that forgot it had a king.'],['Skyhook','Did you write that down first? It sounded written down.'],['Inez','Do not let him monologue. Climb.']]},
   {kind:'fight',title:'Break the outer guard',at:[45,15],crew:['guard','shooter','guard'],say:[['Crown','My guard. I had uniforms made.'],['Skyhook','They’re nice! I sewed mine during a power cut.']]},
   {kind:'work',title:'Cut the drain',at:[45,15],stages:[['fight','Break the seal!'],['dodge','Arc flash!'],['swing','Pull the main cable!'],['fight','Ground it!']],say:[['Inez','That cable is feeding his roof. Lose it.']]},
   {kind:'fight',title:'Clear the sky',at:[60,30],crew:['drone','drone','drone','drone'],say:[['Crown','You will not touch my light.']]},
   {kind:'go',title:'Up to the balcony',to:[[75,45]],say:[['Inez','Can I ask you something? Why do you do this?'],['Skyhook','I heard somebody knocking once.'],['Inez','And?'],['Skyhook','And that’s why.']]},
   {kind:'hold',title:'Overload his shields',at:[75,45],time:26,crews:[['guard','scout'],['bomber','shooter'],['guard','guard']],say:[['Inez','I’m pushing everything back up his own line. Stay there and keep it open!']]},
   {kind:'scene',name:'offer'},
   {kind:'fight',title:'Beat Crown',at:[45,75],crew:['Crown'],say:[['Crown','I bought this city light by light. What did you ever pay for it?'],['Skyhook','You’d be surprised.']]},
   {kind:'choice',id:'crown',who:'Crown',ask:'His crown has rolled to the edge. He is holding out a black account book. “Every payment,” he says. “I was not the first name in it. I was the third.” Somebody paid for Rivet, and Sideband, and all of this. Who should read it?',
    a:['Send it to Vera Pike','The press. How cruel. How thorough.'],b:['Give it to Inez','The engineer. Yes. She will see it. She will wish she had not.']},
   {kind:'work',title:'Throw the switch',at:[45,75],stages:[['fight','Break the glass!'],['swing','Pull!']],say:[['Inez','That’s it. That’s the one. Both hands. Look up when you do it.']]}
  ],paper:['LET THERE BE LIGHT','City celebrates. Pike column cut for space.'],end:'Lights sweep from the harbor to the hills. Over the radio, a thousand voices cheer. Somewhere on Alder Street, your grandmother is out on the fire escape banging a saucepan. Then Inez goes quiet. “If you’re up here,” she says, “who is that on the bridge?”'},

 {title:'Copycat',district:'Midtown',start:[0,-66],
  brief:'A storm rolls in, and someone in your silhouette is swinging between substations. Every roof she touches goes dark. The Ledger has already decided it’s you. Inez calls her Echo.',hint:'She marks her route in rings. Keep up, and keep your eyes open.',
  steps:[
   {kind:'go',title:'Follow the trail',to:[[15,-45],[15,-15],[45,15],[15,45]],say:[['Vera Pike','I’ve had an account book through my letterbox. I’m still angry with you. But thank you.','crown','a'],['Inez','Crown’s book has wiring orders in it. My splices. I do not like that.','crown','b'],['Inez','I have you on two cameras. In two different places.'],['Skyhook','I can’t even be on time in one.'],['Inez','So who is that?']]},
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
   {kind:'choice',id:'witness',who:'Echo',ask:'The man who wanted to talk is about nineteen. His hands won’t keep still. “He’ll know it was me,” he says. Echo is watching you to see what people do now.',
    a:['Let him go home, no names','You let him go. He said thank you. He said it twice.'],b:['Ask him to tell the others','He said he’d try. He was shaking, and he said he’d try.']},
   {kind:'search',title:'What he left behind',spots:[[-52,8,'Echo','Earpiece. Still on.'],[-68,-6,'Echo','Sheet music. The rests are marked with street names.'],[-52,-22,'Echo','He’s knocking on something. Can you hear it? Knock, knock, knock. Then he counts.']]},
   {kind:'scene',name:'names'}
  ],paper:['TWO OF THEM?','Dockworkers: “They came back for us. Both of them.” By Vera Pike'],end:'Echo holds the earpiece out so you can both hear. Three slow knocks, and a calm voice counting backward in perfect time. “That’s him,” she says. “That’s how he says goodnight.” The hair stands up on your arms. You have heard that knock before.'},

 {title:'Countdown',district:'Midtown',start:[-60,-84],join:true,
  brief:'Five charges sit on the main lines, set to fire together. If they do, every hospital in the city loses power in the same second, including the one on Seventh. Echo knows where he put them. She helped him choose.',hint:'The clock stops while you cut a charge. Let go on gold to keep your speed between them.',
  steps:[
   {kind:'work',title:'First charge',at:[-60,-30],stages:cut,clock:84,join:true,say:[['Inez','Crown’s book showed me his junctions. I’ve slowed the first timer for you.','crown','b'],['Vera Pike','My readers have been ringing in junction boxes all night. They’re keeping people clear.','crown','a'],['Echo','Harbor first. Move!']]},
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
   {kind:'search',title:'Look for the real story',spots:[[82,-66,'Inez','Dents. On the inside of the door. He was knocking the whole time.'],[98,-52,'Inez','The cable duct’s been forced. He got out. He got out, and he never called me.'],[82,-52,'Echo','The payphone across the street. The receiver’s still hanging off. Somebody dropped it. Somebody small.']]},
   {kind:'scene',name:'chair'},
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
   {kind:'fight',title:'First movement',at:[45,15],crew:['bomber','shooter'],when:['witness','b'],say:[['Echo','Half of them just put their shields down. The one from the pier told them to.'],['Sideband','Surprise, it’s me! I’m sitting on his frequency. His rings are going to drag a little.','sideband','a'],['Skyhook','Evening, everyone! We’re the opening act!']]},
   {kind:'fight',title:'First movement',at:[45,15],crew:['bulwark','bomber','shooter','guard'],when:['witness','!b'],say:[['Echo','The one from the pier unlocked the stairwell for Inez. He left a note. It says thank you. Again.','witness','a'],['Sideband','Surprise, it’s me! I’m sitting on his frequency. His rings are going to drag a little. You’re welcome!','sideband','a'],['Inez','Channel nine. She was right, it does help.','sideband','b'],['Skyhook','Evening, everyone! We’re the opening act!']]},
   {kind:'work',title:'Cut the first string',at:[45,15],stages:[['dodge','Live wire!'],['swing','Unhook it!'],['fight','Cut it!'],['dodge','Whiplash!']],say:[['Inez','He’s strung cables between the towers. Cut them and the note goes flat.']]},
   {kind:'fight',title:'Second movement',at:[60,30],crew:['drone','drone','drone','drone'],say:[['Echo','He built those from my hands. I hate them.']]},
   {kind:'go',title:'Up the scaffolding',to:[[75,45]],say:[['Vera Pike','This is Vera Pike, on the roof of the Ledger. I pulled the call from that night. I listened to it, finally. All four minutes.'],['Echo','What did she sound like?'],['Vera Pike','...Like you.']]},
   {kind:'hold',title:'Cut the second string',at:[75,45],time:30,crews:[['shade','shade'],['bulwark','shooter'],['bomber','shade']],say:[['Conductor','I could make another you, Echo. I kept the notes.'],['Echo','Then you’ll need a bigger chair.'],['Skyhook','Two jokes! She’s on fire!']]},
   {kind:'scene',name:'stairs'},
   {kind:'scene',name:'nine'},
   {kind:'fight',title:'Beat the Conductor',at:[45,75],crew:['Conductor'],say:[['Inez','So that’s what you couldn’t say. Later. We’ll do it later. Right now, stop him.','truth','b'],['Rivet','Harbor crew’s holding the generators. Take your time, kid.','rivet','a'],['Mr. Bell','This is Bell’s Noodles! I have soup for four hundred on the sidewalk! Win faster!','t_bell','a'],['Nana Jo','Walter’s clip, love. It held a bus.','t_jo','a'],['Echo','He pauses after every ring. That’s where I’ll be.']]},
   {kind:'scene',name:'came'},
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
 'Somebody knock?','I was in the neighborhood. I’m always in the neighborhood.','One of you is standing on my foot.','Let’s all take a breath. I need one.','I’ve got soup going cold, so quickly, please.',
 'Somebody call for a person in a coat?','I can hear you. I’m on it.','This is my lunch break, you know.','Hi! Put that down. Hi!','Do any of you have a day job? Can I have it?',
 'Okay. Knees bent. Try to look tall.','I had a really good line for this. It’s gone.','Everybody be cool. I’m not, but you should be.','You picked my block? On soup night?','Coming in! Mind the scarf!'
];
const aftermath=[
 ['Mrs. Okafor','Is that you, dear? You’re on my balcony again.'],['Dario','That was SO cool. Do it again. Do the flip.'],['Vera Pike','Witnesses say our hero “tripped, but in a good way.”'],
 ['Mr. Bell','Table four has been waiting since Tuesday, Sam.'],['Nana Jo','There’s a plate in the oven, love. It’s been there a while. Bring a hammer.'],['Vera Pike','One saved, one lamppost ruined. The Ledger sends its invoice.'],
 ['Inez','Nice work. Also you are standing on my cable.'],['Nana Jo','You left the good scarf on my radiator. The red one. It’s dry now.'],['Mr. Bell','A customer says the soup came in through the window. Explain the window, Sam.'],
 ['Vera Pike','A witness describes our hero as “sweaty but polite.” We print the facts.'],['Inez','I’ve named a breaker after you. It trips a lot.']
];
// Cutscenes. film.js explains the format. before3 plays ahead of mission 3; the named ones play partway through.
const comics={
 before1:[
  ['street//high','','My name is Sam Calloway. I deliver noodles. I’m late for nearly everything.',{snd:'steps'}],
  ['street//front','','Three years ago I was late with an order, and I took the short way, past substation nine.'],
  ['door//wide','','',{t:2.6,snd:'knock'}],
  ['door//close','','Somebody was knocking. From the inside.',{snd:'knock'}],
  ['door/walk/walk','','I thought, somebody should look into that. Then I kept walking. The soup was getting cold.',{snd:'steps'}],
  ['ledger|ENGINEER LOST IN SUBSTATION FIRE|Police seek a passer-by who may have heard him knocking|panel-dark','','They never found out who walked past that door.'],
  ['kitchen/two/wide','Nana Jo','Kettle’s going, love.'],
  ['kitchen/two/jo','Nana Jo','If you can hear it, Sam, it’s yours to answer. Your grandad used to say that. About everything, but mostly the kettle.'],
  ['kitchen/two/sam','','She had no idea. I didn’t sleep for a week.'],
  ['door/after/wide','','So I went back.',{snd:'steps'}],
  ['door/after/reel','','In the ash there was a line reel. It hums, whenever something is about to go wrong.',{snd:'hum'}],
  ['roof/solo/back','','I sewed a coat. I’ve been trying to answer that door ever since.'],
  ['roof/solo/front','','',{t:3.4,title:['Last light','Mission 1'],snd:'boom'}]],
 hello:[
  ['pier/meet/two','Inez','You are bleeding on my schematics.'],
  ['pier/meet/two','Skyhook','Sorry. Is that bad for them?'],
  ['pier/inez/inez','Inez','I have kept this grid alive for fourteen years. Nobody has ever come when I called. I call a number and a machine thanks me for my patience.'],
  ['pier/meet/two','Skyhook','I heard you, so I came. That’s the whole system.'],
  ['pier/inez/inez','Inez','...That is a terrible system. Give me your hand, I’ll wire you a radio.']],
 before2:[
  ['news/type/keys','','',{t:2.2,snd:'type'}],
  ['news/type/face','Vera Pike','I have one simple question for our friend in the yellow coat. Who asked?'],
  ['ledger|WHO ASKED FOR THIS?|Masked stranger wrecks two vans at the harbor. By Vera Pike|panel-hero','','Nobody, Vera. Nobody ever asks. They just knock.'],
  ['pier/inez/water','','The next night, on the docks.'],
  ['pier/inez/inez','Inez','Eleven years I worked under the man who built this grid, and three without him. I took the keys off once. To eat a sandwich.'],
  ['pier/rivet/rivet','','',{t:3.2,title:['Iron tide','Mission 2'],snd:'metal'}]],
 mug:[
  ['pier/mug/face','Rivet','Twenty-six years. You know what they gave me when they shut the yard? This.'],
  ['pier/mug/face','Rivet','It says TEAM.'],
  ['pier/rivet/rivet','Rivet','Four hundred of us. I knocked on every office in that building. Every one. You could hear them in there, being quiet.'],
  ['pier/mug/face','Rivet','Then a man called who’d listen. He pays in advance. I don’t need to know his name. He knew mine.',{snd:'knock'}]],
 before3:[
  ['ledger|SKYHOOK SINKS PIER|Vigilante now has a name. City now has a repair bill|panel-harbor','','She named me! It’s a terrible article. I cut it out anyway.'],
  ['bell/mad/wide','Mr. Bell','Two hours for one soup, Sam!',{snd:'bell'}],
  ['bell/mad/bell','Mr. Bell','It is hot soup! Hot is the whole idea of it!'],
  ['bell/mad/sam','','I can stop a crane with my hands. I cannot look that man in the eye.'],
  ['studio//wide','Sideband','Goooood evening, city!',{snd:'riser'}],
  ['studio//face','Sideband','You’re listening to every station at once. Somebody out there is dialing for an ambulance. They’re getting a drum solo.'],
  ['studio//low','','',{t:3,title:['Ghost signal','Mission 3'],snd:'boom'}]],
 onair:[
  ['studio//wide','Sideband','You turned two of them back on. Do you know how long it took me to get two million people to listen?'],
  ['studio//face','Sideband','I did weddings for nine years. You could play the best song in the world, and they’d talk right over it.'],
  ['studio//low','Sideband','Then a client rings up and says, how would you like it if nobody could turn you off?'],
  ['studio//face','Skyhook','And you said yes?'],
  ['studio//face','Sideband','Sweetheart, I said it before he finished the question.']],
 before4:[
  ['kitchen/two/wide','Nana Jo','You look tired, love. You look like somebody’s been throwing you at things.'],
  ['kitchen/two/sam','Sam','Work’s been busy.'],
  ['kitchen/two/jo','Nana Jo','Mm. Your grandad used to come in like that. He’d say, “Busy, Jo.” And I’d find roof tar on the towels.'],
  ['kitchen/two/sam','','I told her it was work. That’s not a lie. It’s just not the part she’d want to hear.'],
  ['studio//wide','Sideband','And now, a little audience participation!',{title:['Dead air','Mission 4',1.6],snd:'boom',t:4.4}]],
 taps:[
  ['studio//low','Sideband','Hello? Yes. Yes, I know they got the elevators open.',{snd:'ring'}],
  ['studio//face','Sideband','No, I’m not nervous. Why would I be nervous?'],
  ['chair/vale/back','','',{t:2.8,snd:'knock'}],
  ['studio//face','Sideband','...I hate it when he does that. He just knocks on something. Three times. Then he counts.'],
  ['studio//low','Sideband','Okay. Okay! Big finish. Lights!']],
 before5:[
  ['throne//wide','Crown','They let it all run for free. Light, for anyone. Imagine.'],
  ['throne//face','Crown','I grew up under a street lamp that never worked. I wrote to the city about it. I was eight. I wrote every week for a year.'],
  ['throne//face','Crown','Now they may write to me.'],
  ['kitchen/two/jo','Nana Jo','Seven o’clock, mind. Seventy-four only happens the once.'],
  ['kitchen/two/sam','Sam','I’ll be there. I’ve written it on my hand.'],
  ['pier/inez/inez','Inez','They have taken a battery. The big one, from the children’s hospital. It has four hours left without it.',{title:['Hot pursuit','Mission 5',1.4],snd:'boom'}]],
 cake:[
  ['kitchen/cake/late','','Eleven o’clock.',{t:3,snd:'door'}],
  ['kitchen/cake/plate','','One slice. She’d lit the candle for me. It had burned most of the way down.'],
  ['kitchen/cake/late','','There was a note. “You rang. That’s the bit I’ll keep.”',{if:['dinner','a']}],
  ['kitchen/cake/late','','There was a note. “Ten minutes, you said. I waited up for eleven of them.”',{if:['dinner','b']}],
  ['kitchen/cake/late','','There was a note. “Couldn’t wait up. Eat something.”',{if:['dinner',undefined]}],
  ['kitchen/cake/plate','','Across town, forty-one kids had their lights on. I told the cake about it.']],
 before6:[
  ['throne//over','','One tower still lit. All of it, going to one man.'],
  ['shop/reel/wide','Inez','I can send it back up his own line. Somebody has to be standing at the other end.'],
  ['shop/reel/inez','Inez','It could kill you. I want to be sure you heard that part.'],
  ['roof/solo/hero','Skyhook','I heard it. That’s sort of my whole problem.'],
  ['throne//wide','','',{t:3,title:['Power trip','Mission 6'],snd:'boom'}]],
 offer:[
  ['throne/two/over','Crown','You are a delivery person.'],
  ['throne//face','Crown','I have people who look into things. You earn nine an hour and tips. You owe two months on a scooter you crashed.'],
  ['throne//face','Crown','Every lamp in this city could answer to you. You would never be late again. You could simply stop the clocks.'],
  ['throne/two/over','Skyhook','That’s a really good offer.'],
  ['throne/two/over','Skyhook','Did anyone ever fix that street lamp?'],
  ['throne//face','Crown','...No.'],
  ['throne/two/over','Skyhook','I’ll do it after this. I promise.']],
 before7:[
  ['dawn/crowd/crowd','','For three weeks the lights stayed on. People started waving at the rooftops. I got good at waving back.',{snd:'crowd'}],
  ['street/bell/shop','Mr. Bell','You are a good kid. You are a terrible courier. I will need the bag back by Friday.'],
  ['roof/solo/wide','','Then one night somebody waved at a rooftop, and someone waved back.'],
  ['nest//wide','','And it wasn’t me.',{t:3.4,title:['Copycat','Mission 7',.9],snd:'boom'}]],
 nest:[
  ['nest//screens','Inez','They are all you. Every rooftop. Every night. Four hundred hours.'],
  ['nest//wide','Echo','You hum when you’re up high. Did you know that? He never noticed. I noticed.'],
  ['nest//cake','Inez','There’s one that isn’t you. It’s a birthday cake. There’s no name on it.'],
  ['nest//face','Echo','I don’t know when mine is. I thought if I kept the picture, I might remember.'],
  ['nest//face','Inez','That is not a villain talking. That is a lonely kid with a very good camera.'],
  ['nest//wide','Echo','Alder Street in five. Four. Three.',{snd:'knock'}],
  ['black//card','','Then the lights went out at home.',{t:2.6,snd:'boom'}]],
 before8:[
  ['ledger|SKYHOOK CUT THE POWER|The Ledger has the photographs. By Vera Pike|panel-echo','Vera Pike','I take no pleasure in being right.'],
  ['ward//window','','Nana was on the stairs when it went dark.',{snd:'rain'}],
  ['ward//wide','','A broken wrist. She says it’s nothing. She’d called me while she was lying there. I have the message. It’s four seconds long.'],
  ['bin/drop/wide','','I was across town being a hero.',{snd:'door'}],
  ['bin//close','','So that’s that. No coat, no reel, no Skyhook. Let somebody else hear it.'],
  ['bin//wide','','',{t:3,title:['Last line','Mission 8'],snd:'rain'}]],
 ward:[
  ['ward//wide','Nana Jo','You’re on time. I don’t like it.',{snd:'rain'}],
  ['ward//sam','Sam','I quit my other job, Nana.'],
  ['ward//jo','Nana Jo','Seven letters. “Refuses to stay down.”'],
  ['ward//sam','Sam','Nana.'],
  ['ward//jo','Nana Jo','You left a red scarf on my radiator in March. I’ve known since March.'],
  ['ward//jo','Nana Jo','You told me ten minutes on my birthday, and you were three hours. That’s the only part I’m cross about. Don’t tell me ten minutes.',{if:['dinner','b']}],
  ['ward//jo','Nana Jo','You rang me on my birthday to say you weren’t coming. Do you know how long your grandad took to learn that? Nineteen years.',{if:['dinner','a']}],
  ['ward//sam','Sam','You called me. You were on the stairs and you called me and I wasn’t there.'],
  ['ward//jo','Nana Jo','I fell on some stairs, Sam. Stairs do that. And a girl from the fourth floor heard me, and she came.'],
  ['ward//jo','Nana Jo','It doesn’t always have to be you. But somebody always has to be the one who comes.'],
  ['ward//wide','Nana Jo','Now. There’s a bin behind that noodle shop, and they collect at ten.']],
 coat:[
  ['bin//wide','','Nine fifty-one.',{snd:'steps'}],
  ['bin/hum/close','','It smelled of old broth. The scarf was wet.'],
  ['bin/hum/reel','','And under all of it, very quietly, the reel was humming.',{snd:'hum'}],
  ['bin/hum/reel','Sam','I know. I can hear it.'],
  ['bin/empty/hero','','',{t:3.2,snd:'boom'}]],
 before9:[
  ['ledger|WE HAD THE WRONG ONE|A correction, on page one, where it belongs. By Vera Pike|panel-lift','','She still asked who asked. But she spelled my name right.'],
  ['roof/duo/wide','Echo','He showed me your videos every night. He said, “This is what the audience loves.”'],
  ['roof/duo/echo','Echo','He never told me his name. He conducts. We play.'],
  ['roof/duo/hero','Skyhook','What happens when you stop playing?'],
  ['roof/duo/echo','Echo','I don’t know. I’m the first one who stopped.'],
  ['tower//wide','','',{t:3.2,title:['Common ground','Mission 9'],snd:'boom'}]],
 names:[
  ['roof/sit/wide','Echo','He counts us to sleep. Backward, from nine. I used to like it.'],
  ['roof/sit/echo','Echo','I asked him what happens at zero. He said, “That’s when you find out who’s coming.”',{snd:'knock'}],
  ['roof/sit/hero','','Nine minutes. Three knocks.'],
  ['door//close','','I knew that knock.',{t:3,snd:'knock'}]],
 before10:[
  ['kitchen/echo/wide','Nana Jo','And who’s this? Does she eat? She looks like nobody’s asked her. Sit. Both of you, sit.'],
  ['kitchen/echo/echo','Echo','Is there something I have to give you afterward?'],
  ['kitchen/echo/jo','Nana Jo','Yes, love. The bowl.'],
  ['kitchen/echo/over','','She had four helpings. On the way home she didn’t say anything for six blocks. Then she said, “Can we go back on Sunday?”'],
  ['tower//rise','Conductor','Ladies and gentlemen. Please hold your applause until the end.',{title:['Countdown','Mission 10',2],snd:'boom',t:5}]],
 vale:[
  ['shop/reel/inez','Inez','Two loops and a half hitch. Nobody ties off like that. I tie off like that.'],
  ['shop/then/wide','Inez','He soldered with his eyes closed. He said you could hear a bad joint.'],
  ['shop/then/vale','Conductor','Listen. There. Did you hear it? It’s asking for help.'],
  ['shop//chair','Inez','I gave the speech at his funeral. I kept his chair for two years.'],
  ['shop//inez','Inez','His name is Tomás Vale. He built this grid. And he is supposed to be dead behind the door of substation nine.'],
  ['door//close','','I know that door. I know exactly how it sounds.',{snd:'knock'}]],
 before11:[
  ['news//wide','Vera Pike','Three years I’ve kept this file open. An engineer, a locked door, and two people nobody ever found.'],
  ['news//face','Vera Pike','Somebody walked past. And somebody called it in.'],
  ['door/phone/phone','Vera Pike','One call, from the payphone across the street. A kid’s voice. “There’s a man knocking.” Then the line went dead.',{snd:'ring'}],
  ['news//face','Vera Pike','I know, because it came to this desk. And I put it on hold.'],
  ['door//wide','','',{t:3,title:['Runaway','Mission 11'],snd:'boom'}]],
 chair:[
  ['chair/coat/empty','Inez','A chair. His coat. A window with a very good view of his own fire.'],
  ['chair/vale/back','Conductor','One minute.',{snd:'knock'}],
  ['chair/vale/face','Conductor','I had a wonderful idea, you see. I would sit here, quite safe, and count how long it took for anyone to come.'],
  ['chair//window','Conductor','Nine minutes I had knocked. An hour I watched. Two days, until the funeral.'],
  ['chair/vale/face','Conductor','You gave a lovely speech, Inez.'],
  ['chair/echo/back','Echo','That’s what he told me, every night. Nobody came. Nobody came. Nobody came.']],
 before12:[
  ['tower//rise','Conductor','I kept two million people warm. And when I knocked, not one of them came.',{snd:'thunder'}],
  ['tower//face','Conductor','The city cannot hear one man. But it will hear silence.'],
  ['roof/trio/inez','Inez','He built it, so he can switch it off. All of it. And without the keys, nobody alive can switch it on again.'],
  ['roof/trio/echo','Echo','I know how this one ends. He wrote it for me. I’d like to change it.'],
  ['street/sad/front','','He built all of this because nobody answered. And the nobody was me.'],
  ['tower//wide','','',{t:3.4,title:['Final movement','Mission 12'],snd:['boom','thunder']}]],
 stairs:[
  ['stairs//back','Inez','Two hundred and six steps. I counted them. It kept me from thinking.',{snd:'steps'}],
  ['stairs//inez','Inez','You told me the truth when it cost you something. So I’ll walk in there next to you.',{if:['truth','a']}],
  ['stairs//inez','Inez','You’ve been wanting to say something since substation nine. Say it after. But say it.',{if:['truth','b']}],
  ['stairs//echo','Echo','Vera Pike said the kid on the phone sounded like me.'],
  ['stairs//front','Skyhook','Echo...'],
  ['stairs//echo','Echo','I don’t remember being little. I remember smoke. I thought everyone started with smoke.'],
  ['stairs//back','Echo','Come on. He hates it when people are late.']],
 nine:[
  ['tower/all/over','Conductor','There they are. The student. The instrument. And the audience of one, who left before the end.',{snd:'thunder'}],
  ['tower//face','Conductor','I saw a courier through the glass. A bag. Then I saw its back. Shall I tell them, or will you?',{if:['truth','b']}],
  ['tower/all/echo','Inez','They told me themselves, Tomás.',{if:['truth','a']}],
  ['tower/all/over','Skyhook','It was me. I heard you, and I kept walking. There hasn’t been a day I didn’t hear it.'],
  ['tower//face','Conductor','Nine minutes. I counted every one. Would you like to know what I made of them?'],
  ['tower//wide','Conductor','Listen.',{t:3,snd:['riser','thunder']}]],
 came:[
  ['tower/fallen/low','Conductor','It doesn’t change anything. Nobody came.'],
  ['tower/fallen/echo','Echo','Somebody came.'],
  ['door/phone/phone','Echo','There was a kid on that street. She called the paper, and they put her on hold.',{snd:'ring'}],
  ['door//close','Echo','So she went in. Through the cable duct. It was hot, and she couldn’t see, and she followed the knocking.',{snd:'knock'}],
  ['tower/fallen/echo','Echo','I pulled you out. That’s why I don’t remember. That’s the smoke.'],
  ['tower/fallen/low','Echo','You knew. You named me for it. “Because you came back.”'],
  ['tower/bare/face','Conductor','...You were hurt. You didn’t know your own name. I told myself it was kinder not to say.'],
  ['tower/bare/face','Conductor','And if one person came, then it wasn’t a lesson. It was only a fire. And I had already lost everything to it.'],
  ['tower/fallen/low','Inez','You had someone who came for you, Tomás. And you taught her that no one ever does.'],
  ['tower/fallen/low','Inez','You called me three times that night. My phone was in my coat. I’ve never told anyone that. I’m telling you.',{if:['t_inez','a']}],
  ['tower/fallen/echo','Echo','I’d do it again. That’s the bit you never got.']],
 ending:[
  ['dawn//sky','','The sun came up the way it always does.',{t:4}],
  ['dawn/crowd/crowd','','This time, a lot of people were outside to see it.',{snd:'crowd'}],
  ['news/type/keys','','',{t:2,snd:'type'}],
  ['ledger|WE DID.|All year this column has asked who asked for Skyhook. An answer. By Vera Pike|panel-duo','Vera Pike','Mrs. Okafor, ninth floor. Four dockworkers. A children’s ward. A man who knocked for nine minutes, and the child who answered.'],
  ['news//face','Vera Pike','And one editor, who put her on hold. I’ve printed my name with the rest.'],
  ['pier/mug/face','Rivet','Harbor’s hiring. They gave me a new mug. It says “RIVET.” I’m fine. There’s something in my visor.',{if:['rivet','a']}],
  ['studio//face','Sideband','And that was the sunrise! Requests are open. No sirens. I promise.',{if:['sideband','a']}],
  ['shop/mask/wide','Inez','I visit him on Thursdays. He asked if he could hear the reel. I said, when you’ve earned it.'],
  ['bell/night/door','Mr. Bell','The back door? I leave it open. All night. That way, if somebody needs something, they do not even have to knock.',{if:['t_bell','a']}],
  ['bell//bell','Mr. Bell','Fine! You are hired again! But the window is not a door, Sam!'],
  ['kitchen/sunday/wide','','Sunday. Six bowls. Inez brought a pie.',{snd:'bell'}],
  ['kitchen/sunday/echo','Echo','It’s my birthday. I decided. You can just decide.',{if:['name','a']}],
  ['kitchen/sunday/echo','Echo','It’s Wren’s birthday. That’s me. I’m still getting used to it.',{if:['name','b']}],
  ['kitchen/sunday/echo','Echo','I washed the bowl. I practiced.'],
  ['kitchen/sunday/jo','Nana Jo','You’re late, love.'],
  ['dawn/solo/back','','It still hums. It always will.',{snd:'hum'}],
  ['dawn/solo/front','','If you can hear it, it’s yours.',{t:5,title:['Skyhook','The end, for now',1.8]}]],

 // The neighbors.
 bell1:[
  ['bell/mad/wide','Mr. Bell','Three orders! Three! Gone off the scooter while you were “tying your shoe!”',{snd:'bell'}],
  ['bell/mad/bell','Mr. Bell','Do you know what I sell? I sell soup. Do you know what a soup place is with no soup? It is a room!'],
  ['bell//sam','','I was not tying my shoe. I was on a crane.',{title:['Table six','Mr. Bell',.8]}]],
 bell1b:[
  ['bell/kid/kid','Dario','It wasn’t for me. The elevator’s out in our building. There’s people on nine who can’t do the stairs.'],
  ['bell/kid/bell','Mr. Bell','...Which building?'],
  ['bell/serve/kid','Dario','Alder and Seventh.'],
  ['bell/serve/bell','Mr. Bell','Mrs. Okafor gets the wonton. No scallions. Sam! Why are you standing there? People are hungry!'],
  ['bell/serve/wide','','He never wrote it down anywhere. I looked in the books once. There’s a page that just says “Table six.” There is no table six.']],
 bell2:[
  ['bell/night/wide','Mr. Bell','When the harbor closed, four hundred families stopped paying. What was I going to do? Stop cooking?'],
  ['bell/night/bell','Mr. Bell','So I borrowed. From a man with a very nice coat. Now he would like the shop.'],
  ['bell/night/door','','',{t:2.6,title:['The other kitchen','Mr. Bell'],snd:'boom'}]],
 bell2b:[
  ['bell/serve/bell','Mr. Bell','It is paid. All of it. Four hundred envelopes, under the door. Some of them are only coins.'],
  ['bell/night/door','Mr. Bell','That door, I never lock it. Since the fire at the substation. I heard about the man knocking, and I thought, not here. Here, nobody has to knock.'],
  ['bell/night/bell','Mr. Bell','Take soup. You are thin. The person in the yellow coat is also thin. I see things, Sam.']],
 jo1:[
  ['kitchen/ring/wide','Nana Jo','Forty years he was up on those lines. Walter Calloway. He signed every one he strung, the vain old goat.'],
  ['kitchen/ring/photo','Nana Jo','W.C., scratched on the bracket. He thought it was very funny. I’ve never seen one. You can’t see them from down here.'],
  ['kitchen/ring/sam','','I can see them from up there.',{title:['Alder Street','Nana Jo',.6]}]],
 jo1b:[
  ['kitchen/two/sam','Sam','I found three of them, Nana. A friend took pictures.'],
  ['kitchen/two/jo','Nana Jo','A friend. Mm. What’s that one say, under the letters?'],
  ['kitchen/two/sam','Sam','“If you can hear it, it’s yours.”'],
  ['kitchen/two/jo','Nana Jo','That’s not about kettles.'],
  ['kitchen/two/jo','Nana Jo','He taught a boy up there, you know. Skinny thing. Soldered with his eyes shut. Tommy something.']],
 jo2:[
  ['ward//jo','Nana Jo','I never told you how he went. I said it was his heart. Well. It was, in a way.'],
  ['kitchen/ring/photo','Nana Jo','There was a storm. A line came down across Alder with a bus under it. He held it up. By hand. Eleven minutes, till they got everybody off.'],
  ['ward//sam','Sam','Why didn’t you tell me?'],
  ['ward//jo','Nana Jo','Because you’d have gone and bought a coat.',{title:['Walt’s last line','Nana Jo',1.4]}]],
 jo2b:[
  ['kitchen/ring/wide','Nana Jo','That’s his clip. That’s his, that’s the dent from the bus.'],
  ['kitchen/ring/jo','Nana Jo','I was so angry with him, Sam. Thirty people went home, and I was angry for ten years.'],
  ['kitchen/ring/jo','Nana Jo','You wear it. And you come home. He did the first part beautifully.']],
 pike1:[
  ['news//wide','Vera Pike','Crown’s people pay cash for something called “the client.” I have a source who’ll meet me tonight. Alone.'],
  ['news/phone/face','Vera Pike','No, I don’t need a photographer. No, I don’t need a yellow idiot either.'],
  ['roof/solo/hero','','She said that part very loudly. On an open channel. I think she knew.',{title:['Off the record','Vera Pike',1]}]],
 pike1b:[
  ['news/two/two','Vera Pike','You’re shorter than I wrote.'],
  ['news/two/two','Skyhook','You’re nicer than you write.'],
  ['news/two/face','Vera Pike','I’m not. Sit down. People keep falling off buildings for this story, and I want to know who’s pushing.'],
  ['news/two/face','Vera Pike','Somebody paid Rivet, and Sideband, and Crown. Same bank. Same day. The account belongs to a dead man.']],
 pike2:[
  ['news//face','Vera Pike','Two people. The one who called, and the one who walked past. I’ve got a witness on the second.'],
  ['news/sam/face','Vera Pike','A courier. Orange jacket. A noodle bag. You work at Bell’s, don’t you, kid?'],
  ['news/sam/two','','I’d only come up to deliver her dinner.',{title:['The passer-by','Vera Pike',1.2],snd:'boom'}]],
 pike2b:[
  ['news/two/two','Skyhook','It was me. I walked past that door. Print it, if you want.',{if:['pike','a']}],
  ['news/two/face','Vera Pike','...I’ve written nine hundred columns asking who asked for you. And the whole time you were trying to pay that off.',{if:['pike','a']}],
  ['news/two/two','Skyhook','I can’t tell you who it was.',{if:['pike','b']}],
  ['news/two/face','Vera Pike','No. But you went very still when I said “noodle bag.”',{if:['pike','b']}],
  ['news/two/face','Vera Pike','A kid called this desk that night. I was on deadline. I said, “Can you hold?” She held for four minutes.',{snd:'ring'}],
  ['news/two/face','Vera Pike','So I’m not going to print who walked past. Not till I print who picked up the phone and didn’t listen.']],
 echo1:[
  ['roof/duo/echo','Echo','Inez says I need a hobby. I looked it up. It’s when you do something and nobody’s hurt.'],
  ['roof/duo/hero','Skyhook','Okay. What do you like?'],
  ['roof/duo/echo','Echo','...I watched you save a dog once. Nine times.',{title:['How to be a person','Echo',1.2]}]],
 echo1b:[
  ['roof/sit/wide','Echo','He licked my visor.'],
  ['roof/sit/echo','Echo','It had no tactical value.'],
  ['roof/sit/hero','Skyhook','How do you feel?'],
  ['roof/sit/echo','Echo','I want to do it nine times.']],
 echo2:[
  ['nest/bare/face','Echo','I found my first tape. Day one. He says, “Do you know your name?” And I say no.'],
  ['nest/bare/screens','Echo','There’s a noise on it. A machine, and a bell. I think it’s a hospital. I think there’s a record.'],
  ['nest/bare/face','Echo','Will you come? I don’t want to read it by myself.',{title:['The name','Echo',.8]}]],
 echo2b:[
  ['roof/sit/echo','Echo','Wren Adair. Fourteen. Smoke inhalation. “Brought in by an older man who would not give his name.”'],
  ['roof/sit/hero','Skyhook','Fourteen. Three years ago.'],
  ['roof/sit/echo','Echo','He took me to a hospital, and he waited. And then he took me home with him. I don’t know if that’s good or bad.'],
  ['roof/sit/hero','Skyhook','It can be both.'],
  ['roof/sit/wide','Echo','I’m keeping Echo. I’ve had her longer. But I like knowing.',{if:['name','a']}],
  ['roof/sit/wide','Echo','Wren. Wren. It’s small, isn’t it? I like that it’s small.',{if:['name','b']}]],
 inez1:[
  ['shop//wide','Inez','My tools are gone. His tools. Somebody walked in here and took only his.'],
  ['shop//chair','Inez','I gave away the desk. I gave away the coat hooks. I could not do the chair.'],
  ['shop//inez','Inez','It is only a soldering iron. I would like it back very much.',{title:['The chair','Inez',.8]}]],
 inez1b:[
  ['shop/mask/wide','Inez','There’s a tape in the lid. He was always recording. Fault noises, mostly.'],
  ['shop/then/vale','Conductor','Test nine. The reel hums a full second before the fault. A second, Inez! Think what you could do with a second!'],
  ['shop/then/inez','Inez','You could say sorry in a second.'],
  ['shop/mask/sam','','She played it eleven times. On my back, the reel was humming along.',{snd:'hum'}]],
 inez2:[
  ['shop//inez','Inez','I am writing down what I will say to him. I have nine drafts. Eight are only shouting.'],
  ['shop//wide','Inez','There is something I need from the old exchange. A log. I need to see it before I look him in the face.',{title:['Three missed calls','Inez',1]}]],
 inez2b:[
  ['shop/mask/inez','Inez','Nine-oh-one. Nine-oh-three. Nine-oh-six. All to me.',{snd:'ring'}],
  ['shop/mask/inez','Inez','It was my niece’s party. My phone was in my coat. I saw it at midnight, and I thought, I’ll ring him tomorrow.'],
  ['shop/mask/sam','Skyhook','You didn’t know.'],
  ['shop/mask/inez','Inez','No. And neither did you. That is what I’m going to tell him. Draft ten.']]
};
const reelNames={hello:['The radio',1],mug:['The mug',2],onair:['On the air',3],taps:['Three taps',4],cake:['One slice',5],offer:['Crown’s offer',6],nest:['Echo’s nest',7],ward:['The ward',8],coat:['The coat',8],names:['Backward from nine',9],vale:['Vale',10],chair:['The chair',11],stairs:['The stairs',12],nine:['Nine minutes',12],came:['Somebody came',12],ending:['Ending',12]};
