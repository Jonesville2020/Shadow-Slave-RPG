// The helpers only name fields; every scene and outcome below is individually authored.
const choice = (id, label, stat, target, success, failure, tag) => ({ id, label, stat, target, success, failure, tag });
const scene = (title, text, choices) => ({ title, text, choices });
const ending = (id, title, label, text, stat, target, tag, required) => ({ id, title, label, text, stat, target, tag, required });

export const nightmares = [
  {
    id: 'drowned-line', title: 'The Drowned Line',
    opening: 'You wake in a rail carriage sunk to its windows. A lantern burns in the next car and something taps beneath the floor.',
    objective: 'Reach the dry tunnel mouth before the tide fills the train.',
    stages: [
      scene('The Tilted Car', 'Water runs through the door seams. A passenger clings to a luggage rack above the rising water.', [
        choice('rack', 'Lift the passenger down', 'Strength', 9, 'You lower the passenger safely.', 'The rack buckles and the passenger scrambles down unaided.', 'rescue'),
        choice('timetable', 'Read the soaked timetable', 'Intellect', 9, 'You find a mark for the service tunnel.', 'The ink runs before you can make it out.', 'study'),
        choice('window', 'Kick out the high window', 'Strength', 10, 'The glass falls outward, admitting air.', 'The reinforced pane holds against your kick.', 'force'),
        choice('underseat', 'Crawl below the seats past the tapping', 'Agility', 10, 'You cross without disturbing the floor.', 'A seat shifts with a loud scrape.', 'stealth')
      ]),
      scene('The Lantern Car', 'A lantern swings over a flooded aisle. Beyond it, a conductor holds a rusted brake wheel while water surges through a torn coupling.', [
        choice('conductor', 'Brace the conductor against the current', 'Endurance', 10, 'Together you hold long enough for others to pass.', 'The current forces you both to let go.', 'rescue'),
        choice('wheel', 'Examine the brake linkage', 'Perception', 10, 'You trace the cable toward the rear car.', 'Spray hides the linkage from view.', 'study'),
        choice('coupling', 'Wrench the torn coupling apart', 'Strength', 11, 'The separated cars settle against the tunnel wall.', 'The metal refuses to yield.', 'force'),
        choice('lantern', 'Shade the lantern and slip past', 'Agility', 9, 'You pass in the rocking shadows.', 'Your sleeve catches and rattles the lamp.', 'stealth')
      ]),
      scene('The Sluice', 'The last carriage rests beside a maintenance platform. A closed sluice blocks the tunnel mouth; voices call from a boat caught behind a grate.', [
        choice('boat', 'Free the boat from the grate', 'Strength', 11, 'The boat drifts clear with its crew aboard.', 'A snagged rope snaps before you can free it.', 'rescue'),
        choice('gauge', 'Read the sluice pressure gauge', 'Intellect', 10, 'You identify the moment the pressure will ease.', 'The needle spins too wildly to read.', 'study'),
        choice('gate', 'Force the sluice handwheel', 'Endurance', 12, 'The gate rises a handspan.', 'The seized wheel throws you back.', 'force'),
        choice('drain', 'Slip into the narrow inspection drain', 'Agility', 11, 'You reach the other side unseen.', 'A loose stone clatters into the water.', 'stealth')
      ])
    ],
    endings: [
      ending('walkway','High Walk','Climb the maintenance walkway','You climb above the water and follow the walkway into daylight.', 'Agility',9,'stealth',0),
      ending('float','Driftwood Passage','Ride a broken door through the sluice','You float through the gap and wash ashore outside.', 'Endurance',10,'force',0),
      ending('ladder','Signal Ladder','Scale the signal ladder','You reach a ventilation shaft and emerge beside the tracks.', 'Strength',10,'force',0),
      ending('passengers','Last Car Out','Guide the passengers to the walkway','You lead the remaining passengers to dry ground before the tunnel floods.', 'Social',11,'rescue',1),
      ending('boatcrew','Boat Against the Current','Tow the trapped boat out','You tow the boat through the sluice, bringing its crew to safety.', 'Strength',12,'rescue',2),
      ending('signal','Warning Bell','Send a warning along the line','You ring the track bell and escape as a distant train stops short of the flood.', 'Perception',11,'rescue',1),
      ending('pressure','Equalized','Time the sluice to the pressure','You open the sluice at slack pressure and leave through the emptied channel.', 'Intellect',11,'study',1),
      ending('map','Forgotten Platform','Follow the service markings','You trace old platform marks to a sealed stair and find its outside latch.', 'Perception',12,'study',2),
      ending('brakes','Brake Release','Release the cable from the platform','You release the brakes, letting the train roll clear of the sluice before you climb out.', 'Intellect',12,'study',1),
      ending('smash','Broken Sluice','Break the gate with a rail','You lever the gate apart and swim through the widening opening.', 'Strength',13,'force',2),
      ending('drain','Unseen Outlet','Follow the inspection drain','You squeeze through the drain and surface beyond the embankment.', 'Agility',12,'stealth',1),
      ending('shadow','Quiet Crossing','Cross beneath the hunting shapes','You swim under the platform shadows and reach shore without attracting the tapping things.', 'Will',13,'stealth',2)
    ]
  },
  {
    id:'bellwood', title:'Forest of Hollow Bells', opening:'You wake beneath trees hung with bronze bells. A child calls from somewhere ahead; each gust sets a different path ringing.', objective:'Leave the forest before the evening wind begins.',
    stages:[
      scene('The First Chime','A bridge of roots crosses a ravine. A traveler is pinned beneath a fallen bell on the near bank.',[
        choice('lift','Lift the bell from the traveler','Strength',10,'The traveler rolls free.','The bell shifts but remains too heavy.','rescue'),
        choice('pitch','Listen to the bell pitches','Perception',9,'You notice the windward bells ring first.','Overlapping notes obscure the pattern.','study'),
        choice('root','Break a root to make a handhold','Strength',9,'The exposed wood gives you a firm grip.','The root splinters uselessly.','force'),
        choice('moss','Cross on the mossy underside','Agility',11,'You cross without shaking the bells.','A hanging root rings against bronze.','stealth')]),
      scene('The Bell Maker','A hut stands open beside a rack of unfinished bells. Inside, an old craftsperson shelters a child from shards falling through the roof.',[
        choice('roof','Hold up the roof beam','Endurance',11,'The pair move clear of the falling shards.','The beam slips and they retreat deeper inside.','rescue'),
        choice('mold','Inspect the bell molds','Intellect',10,'A scratched diagram shows how the clappers are fitted.','Soot hides the useful markings.','study'),
        choice('rack','Topple the unstable rack away from the door','Strength',10,'The rack crashes safely into the clearing.','It catches on a stump and stays upright.','force'),
        choice('hedge','Move through the hedge without touching branches','Agility',10,'You circle the hut silently.','A twig snaps against a bell.','stealth')]),
      scene('The Wind Gap','At the forest edge, a wall of bells blocks a narrow gap. A family waits beneath it with a cart and a frightened mule.',[
        choice('mule','Calm the mule for the crossing','Social',10,'The mule stands still while the family approaches.','The mule shies away from your hand.','rescue'),
        choice('wind','Watch the wind in the canopy','Perception',11,'A lull travels visibly toward the gap.','The shifting leaves reveal no clear lull.','study'),
        choice('post','Pull down a bell post','Strength',12,'A section falls clear of the gap.','The post bends but stays rooted.','force'),
        choice('thread','Thread between the hanging bells','Agility',12,'You find a silent passage.','A bell brushes your shoulder and sounds.','stealth')])
    ],
    endings:[
      ending('run','Windward Sprint','Run through the gap','You dash through the bells and reach the open meadow.', 'Endurance',10,'force',0),
      ending('burrow','Fox Burrow','Crawl beneath the bell wall','You crawl through an animal tunnel and emerge beyond the trees.', 'Agility',10,'stealth',0),
      ending('ridge','Stone Ridge','Climb over the rocky edge','You climb the ridge and descend into a quiet valley.', 'Strength',11,'force',0),
      ending('family','Cart Road','Lead the family and cart through','You guide the family to the meadow, keeping the cart on the narrow trail.', 'Social',11,'rescue',1),
      ending('child','Child Returned','Carry the lost child to the waiting family','You reunite the child with their family outside the forest.', 'Endurance',12,'rescue',2),
      ending('maker','Bell Maker Rescued','Help the craftsperson leave the hut','You escort the injured maker out before the roof gives way.', 'Strength',12,'rescue',1),
      ending('lull','Between Gusts','Cross during a lull','You judge the wind and cross the gap while the bells are still.', 'Perception',11,'study',1),
      ending('clappers','Mute the Wall','Remove the clappers along a route','You unhook enough clappers to leave by a silent corridor.', 'Intellect',12,'study',2),
      ending('harmonic','Answering Note','Sound a bell to mask your crossing','You strike a low bell and cross beneath its long fading note.', 'Perception',12,'study',1),
      ending('clear','Fallen Posts','Tear down a path through the wall','You topple the posts and walk out over scattered bronze.', 'Strength',13,'force',2),
      ending('crawl','Under the Canopy','Creep out below the hanging bells','You crawl beneath the lowest bells to the open meadow.', 'Agility',12,'stealth',1),
      ending('decoy','A Distant Ring','Set a distant bell swinging and slip away','The distant ringing masks your footsteps as you leave by the opposite edge.', 'Agility',13,'stealth',2)
    ]
  },
  {
    id:'salt-mine', title:'The Salt Below', opening:'You wake in a salt mine with a lamp and a splitting headache. The lift chain shudders above and miners shout beyond a cave-in.', objective:'Get out before the brine reaches the workings.',
    stages:[
      scene('White Dust','A fallen beam blocks a side gallery. A miner calls from behind it while brine seeps across the floor.',[
        choice('beam','Raise the beam for the miner','Strength',10,'The miner crawls out.','The beam drops before the miner can pass.','rescue'),
        choice('seep','Inspect the direction of the seep','Perception',9,'You find where the brine enters the gallery.','Salt dust hides the seep beneath a puddle.','study'),
        choice('cart','Drive a cart into the rubble','Strength',11,'The cart scatters loose stones.','The cart jams against the larger rocks.','force'),
        choice('dust','Move past the collapse without stirring dust','Agility',10,'You pass with the air clear.','A shower of salt dust betrays your movement.','stealth')]),
      scene('The Pump Room','A hand pump clatters beside a cracked pipe. Two miners argue over whether to leave a worker trapped below the grating.',[
        choice('grating','Help haul the worker through the grating','Strength',11,'The worker reaches the pump room.','The grating catches and the worker retreats.','rescue'),
        choice('pipe','Trace the pipes to their valves','Intellect',10,'You identify the drain line.','The corroded labels crumble in your hands.','study'),
        choice('pump','Force the pump handle down','Endurance',11,'The pump pushes a surge of brine away.','The handle kicks back under pressure.','force'),
        choice('shaft','Slide down the shadowed service shaft','Agility',10,'You reach the far side without a sound.','Your lamp knocks against the shaft wall.','stealth')]),
      scene('The Lift','The lift cage hangs crooked above a rising pool. A ladder and a loaded ore bucket share the shaft.',[
        choice('cage','Steady the cage for the waiting miners','Endurance',12,'The miners board without tipping it.','The cage swings out of reach.','rescue'),
        choice('counterweight','Study the counterweight markings','Intellect',11,'You recognize the bucket release.','The worn marks give no useful clue.','study'),
        choice('chain','Pull the lift chain by hand','Strength',12,'The cage rises a short distance.','The chain slides through your hands.','force'),
        choice('ladder','Climb behind the moving cage','Agility',11,'You pass the cage without shaking it.','A loose rung rattles in the shaft.','stealth')])
    ],
    endings:[
      ending('ladder','Rung by Rung','Climb the shaft ladder','You climb through the headframe into cold daylight.', 'Endurance',10,'force',0),
      ending('bucket','Ore Bucket','Ride the ore bucket upward','You ride the bucket to the surface and leap clear.', 'Agility',11,'stealth',0),
      ending('vent','Air Shaft','Squeeze through the ventilation shaft','You crawl out through a hillside vent.', 'Agility',10,'stealth',0),
      ending('miners','Full Cage','Raise the miners in the cage','You reach the surface with the waiting miners aboard.', 'Strength',12,'rescue',1),
      ending('injured','Shoulder to Shoulder','Carry the injured worker up','You bring the injured worker up the ladder and out of the mine.', 'Endurance',13,'rescue',2),
      ending('warn','Evacuation Call','Warn the lower galleries','Your shouted warning reaches the galleries; you and the answering miners escape by the lift.', 'Social',12,'rescue',1),
      ending('drain','Open Drain','Divert brine into the drain','You open the drain and walk out through the emptied incline.', 'Intellect',11,'study',1),
      ending('balance','Balanced Lift','Release the counterweight correctly','You balance the cage against the ore bucket and ride it safely up.', 'Intellect',12,'study',2),
      ending('map','Survey Passage','Follow the survey marks','You follow the old marks to a forgotten surface adit.', 'Perception',12,'study',1),
      ending('break','Rubble Ramp','Break through the collapsed incline','You clear a steep passage and climb out ahead of the brine.', 'Strength',13,'force',2),
      ending('quiet','Silent Shaft','Climb while the cage masks your movement','You slip past the moving cage and emerge unnoticed at the headframe.', 'Agility',12,'stealth',1),
      ending('dark','Unlit Gallery','Travel the unlit smuggler passage','You follow a narrow dark passage to an opening beyond the mine fence.', 'Perception',13,'stealth',2)
    ]
  },
  {
    id:'kiln-fort', title:'The Kiln Rampart', opening:'You wake in a fortress built around enormous clay kilns. The walls glow with heat and the garrison is evacuating as a kiln breaks open.', objective:'Reach the outer fields before the hot walls collapse.',
    stages:[
      scene('Potters Yard','Kiln smoke pours into a crowded yard. A potter struggles to free a handcart beneath fallen shelves.',[
        choice('cart','Help the potter pull the cart free','Strength',10,'The cart rolls clear with its water jars.','The shelf wedges the cart tighter.','rescue'),
        choice('smoke','Watch where the smoke flows','Perception',9,'You spot a draft toward the outer wall.','The smoke changes direction too quickly.','study'),
        choice('shelf','Smash the burning shelf','Strength',10,'The shelf breaks away from the doorway.','The blows scatter hot fragments.','force'),
        choice('awning','Slip beneath the low awning','Agility',9,'You avoid the crowd and reach the wall.','An awning pole clatters down.','stealth')]),
      scene('The Fire Walk','A narrow walkway crosses the kiln chamber. A guard holds a rope for people crossing above the glowing floor.',[
        choice('rope','Take the rope and steady the crossing','Endurance',11,'Several people cross while you hold it.','The rope burns your hands and slips.','rescue'),
        choice('vents','Examine the vent levers','Intellect',10,'You find which lever draws heat upward.','The lever symbols are obscured by soot.','study'),
        choice('door','Break the jammed furnace door','Strength',11,'The door swings into a cooling alcove.','The door remains stuck against its frame.','force'),
        choice('crawl','Crawl beneath the walkway railing','Agility',11,'You pass below the thickest smoke.','Your boot strikes a loose rail.','stealth')]),
      scene('The Outer Rampart','The main gate is barred against the heat. Beyond the parapet lie fields, and a cistern overflows beside a cracked spillway.',[
        choice('bar','Help the gate crew lift the bar','Strength',12,'The crew gets the bar onto its hooks.','The bar slips back into place.','rescue'),
        choice('spillway','Inspect the cistern spillway','Intellect',11,'You find a drain that reaches outside the wall.','The water hides the drain opening.','study'),
        choice('hinge','Strike the weakened gate hinge','Strength',12,'The hinge tears from the stone.','The hinge holds despite the cracks.','force'),
        choice('parapet','Cross the parapet behind the smoke','Agility',12,'You reach the far corner unobserved.','A loose tile falls into the yard.','stealth')])
    ],
    endings:[
      ending('wall','Clay Stair','Descend the outer wall stair','You descend the exposed stair and reach the fields.', 'Agility',10,'stealth',0),
      ending('gate','Gate Dash','Push through the main gate','You squeeze through the gate and run beyond the hot walls.', 'Endurance',11,'force',0),
      ending('water','Cistern Drop','Follow the cistern overflow','You slide down the wet overflow and land outside the rampart.', 'Agility',10,'stealth',0),
      ending('potters','Water Cart','Escort the potters and their water cart','You guide the potters and their water supply safely into the fields.', 'Social',11,'rescue',1),
      ending('garrison','Open Gate','Help the garrison evacuate','You hold the gate while the remaining garrison escapes, then follow them out.', 'Endurance',13,'rescue',2),
      ending('guard','Rope Line','Bring the stranded guard across','You return for the guard and both leave the fortress together.', 'Strength',12,'rescue',1),
      ending('vent','Cooling Draft','Open the upper vents','You vent the heat upward and escape across the cooled walkway.', 'Intellect',11,'study',1),
      ending('drain','Spillway Key','Open the cistern drain','You release the drain and follow its channel beneath the wall.', 'Intellect',12,'study',2),
      ending('kiln','Kiln Schedule','Use the cooling kiln as a corridor','You follow the marked firing schedule to a cooling kiln and exit through its fuel door.', 'Perception',12,'study',1),
      ending('breach','Rampart Breach','Bring down the cracked gatepost','You break the weakened post and escape through the breach.', 'Strength',13,'force',2),
      ending('smoke','Smoke Cover','Use the smoke to cross the parapet','You cross the parapet concealed by smoke and climb down outside.', 'Agility',12,'stealth',1),
      ending('chimney','Cold Chimney','Climb the unused chimney','You slip up the cold chimney and descend its outer maintenance ladder.', 'Endurance',13,'stealth',2)
    ]
  },
  {
    id:'clockwork-orchard', title:'Orchard of Gears', opening:'You wake among metal fruit trees whose branches turn with audible gears. A harvest bell rings as a brass picker rolls toward you.', objective:'Leave the walled orchard before the harvest machines close its exits.',
    stages:[
      scene('Picking Rows','A picker extends hooked arms into the trees. A gardener is caught by a sleeve on its slowly turning axle.',[
        choice('sleeve','Cut the gardener free','Agility',9,'The gardener pulls clear.','The sleeve tears too slowly and the gardener ducks back.','rescue'),
        choice('axle','Watch the axle cycle','Perception',10,'You see the pause between each rotation.','The interlocking arms hide the cycle.','study'),
        choice('hook','Bend a picker hook aside','Strength',10,'The hook twists away from the row.','The spring snaps the hook back.','force'),
        choice('rows','Move between rows as the picker turns','Agility',10,'The machinery passes without noticing you.','A dropped fruit rings against metal.','stealth')]),
      scene('The Cider House','Copper pipes feed a press inside the cider house. A worker trapped behind the press bangs on the housing.',[
        choice('press','Pull the worker from behind the press','Strength',11,'The worker escapes the moving press.','The press shifts and forces you back.','rescue'),
        choice('pipes','Trace the pipes to the pressure tank','Intellect',10,'You find the pressure release.','The pipes disappear behind a sealed panel.','study'),
        choice('wheel','Jam the press wheel with a beam','Strength',11,'The wheel stops turning.','The beam splinters under the wheel.','force'),
        choice('barrels','Hide behind the rolling barrels','Agility',10,'You cross the room behind the barrels.','A barrel bumps the wall noisily.','stealth')]),
      scene('The Orchard Wall','A portcullis descends over the road. A delivery wagon waits beside a trellis and an irrigation channel.',[
        choice('wagon','Help the driver move the wagon','Strength',11,'The wagon reaches the road.','A wheel catches on the stones.','rescue'),
        choice('counter','Read the portcullis counter marks','Intellect',11,'You identify the release catch.','The markings are worn smooth.','study'),
        choice('trellis','Tear down the trellis against the wall','Strength',12,'The trellis falls into a usable ramp.','Its iron anchors hold fast.','force'),
        choice('channel','Creep into the irrigation channel','Agility',11,'You disappear below the wall.','Your movement sends a splash down the channel.','stealth')])
    ],
    endings:[
      ending('gate','Harvest Road','Run under the gate','You run beneath the descending gate and reach the road.', 'Agility',10,'stealth',0),
      ending('wall','Trellis Climb','Climb the orchard wall','You climb the trellis and drop into a field outside.', 'Strength',10,'force',0),
      ending('water','Irrigation Exit','Swim through the irrigation outlet','You swim through the outlet and emerge in a stream.', 'Endurance',11,'stealth',0),
      ending('gardener','Gardeners Route','Guide the gardeners out','You lead the gardeners across the rows to the open road.', 'Social',11,'rescue',1),
      ending('wagon','Delivery Wagon','Push the loaded wagon through','You get the driver and wagon through before the gate shuts.', 'Strength',13,'rescue',2),
      ending('worker','Press Worker','Bring the press worker over the wall','You help the worker over the wall and follow into the field.', 'Agility',12,'rescue',1),
      ending('pressure','Relief Valve','Vent the press tank','You vent the tank, stopping the pickers long enough to walk out.', 'Intellect',11,'study',1),
      ending('counterweight','Gate Mechanism','Release the gate counterweight','You set the counterweight and lift the gate to leave.', 'Intellect',12,'study',2),
      ending('cycle','Harvest Pause','Cross during the machines pause','You time the machines cycle and walk untouched to the road.', 'Perception',12,'study',1),
      ending('axle','Broken Drive','Break the orchard drive shaft','You break the shaft, stopping the gate and escaping beneath it.', 'Strength',13,'force',2),
      ending('hedge','Hedge Cover','Slip through the hedge beyond the wall','You pass under the hedge and emerge beyond the orchard.', 'Agility',12,'stealth',1),
      ending('machine','Empty Picker','Ride out inside an empty picker','You hide in a picker basket until it rolls through the delivery gate, then climb out.', 'Will',13,'stealth',2)
    ]
  },
  {
    id:'glass-theatre', title:'The Glass Theatre', opening:'You wake in a theatre of mirrored glass. An audience of motionless figures faces a stage where the scenery is beginning to fall.', objective:'Escape the theatre before its hanging scenery crashes down.',
    stages:[
      scene('The Balcony','A balcony rail has broken. A spectator grips the edge while glass beads slide across the floor.',[
        choice('spectator','Pull the spectator onto the balcony','Strength',10,'The spectator rolls onto the floor.','The edge crumbles and the spectator catches a lower ledge.','rescue'),
        choice('mirrors','Compare the mirrors for a real exit','Perception',10,'You spot a doorway that casts no reflection.','The reflections overlap too closely.','study'),
        choice('rail','Break the rail into a bridge','Strength',10,'The rail falls across a gap in the floor.','The brittle rail shatters instead.','force'),
        choice('seats','Slip along the shadowed seat rows','Agility',9,'You reach the aisle without disturbing the figures.','A seat snaps upright behind you.','stealth')]),
      scene('Backstage','Ropes hold painted scenery above the stage. A stagehand is tangled in a line beside a descending sandbag.',[
        choice('line','Untangle the stagehand','Agility',11,'The stagehand gets clear of the line.','The knot tightens as the sandbag drops.','rescue'),
        choice('rigging','Read the colored rigging marks','Intellect',10,'You identify the line for the curtain.','The faded colors are indistinguishable.','study'),
        choice('sandbag','Stop the sandbag with your shoulder','Endurance',11,'The bag hangs still for a moment.','Its weight forces you aside.','force'),
        choice('curtain','Cross behind the curtain unseen','Agility',10,'You pass behind the moving scenery.','Your foot catches in the curtain hem.','stealth')]),
      scene('The Foyer','The front doors are chained. A chandelier swings over a ticket window, and a fire door stands behind the coatroom.',[
        choice('usher','Help an usher clear the coatroom','Strength',11,'The coats fall away from the fire door.','The piled coats slide back into place.','rescue'),
        choice('chain','Inspect the chain and its lock','Perception',11,'You see the loose pin in the clasp.','The swinging light conceals the clasp.','study'),
        choice('doors','Shoulder the front doors','Strength',12,'The doors crack open against the chain.','The chain holds the doors shut.','force'),
        choice('window','Crawl through the ticket window','Agility',11,'You get behind the counter quietly.','Loose coins scatter onto the floor.','stealth')])
    ],
    endings:[
      ending('fire','Fire Door','Take the coatroom fire door','You push through the fire door and reach the street.', 'Strength',10,'force',0),
      ending('window','Ticket Window','Climb through the ticket window and out','You climb through the window and exit the booth onto the street.', 'Agility',10,'stealth',0),
      ending('roof','Roof Hatch','Climb the scenery ladder to the roof','You open the roof hatch and descend a drainpipe outside.', 'Endurance',11,'force',0),
      ending('spectators','Balcony Evacuation','Guide the spectators downstairs','You lead the moving spectators through the fire door before the balcony falls.', 'Social',12,'rescue',1),
      ending('stagehand','Shared Rope','Lower the stagehand from the roof','You lower the stagehand to the street and follow on the rope.', 'Strength',13,'rescue',2),
      ending('usher','Usher Home','Escort the usher through the foyer','You escort the usher past the chandelier and out the front doors.', 'Perception',11,'rescue',1),
      ending('clasp','Loose Pin','Open the chain clasp','You remove the loose pin and walk through the front doors.', 'Intellect',11,'study',1),
      ending('curtain','Curtain Drop','Lower the curtain to catch the falling scenery','You lower the curtain, cross the sheltered stage, and exit through the loading door.', 'Intellect',12,'study',2),
      ending('reflection','True Door','Follow the unreflected doorway','You follow the real doorway through the mirror maze and leave by an alley.', 'Perception',12,'study',1),
      ending('chandelier','Chain Break','Drop the chandelier on the door chain','You bring down the chandelier, snap the chain, and escape through the doors.', 'Strength',13,'force',2),
      ending('crawl','Understage','Creep beneath the stage to the loading door','You crawl through the understage and leave by the loading door.', 'Agility',12,'stealth',1),
      ending('audience','Still Audience','Pass among the unmoving audience','You move unnoticed through the seated figures and out a side entrance.', 'Will',13,'stealth',2)
    ]
  },
  {
    id:'storm-library', title:'Library of Rain', opening:'You wake inside a library where rain falls through a broken glass roof. Ink runs down the stairs and thunder shakes the shelves.', objective:'Get the library occupants beyond the lightning-struck building, or find your own way out.',
    stages:[
      scene('Reading Room','A reader is trapped beneath a leaning shelf. Rain spatters a desk covered in handwritten maps.',[
        choice('reader','Pull the reader clear','Strength',10,'The reader rolls away from the shelf.','The shelf shifts and blocks your reach.','rescue'),
        choice('maps','Study the building maps','Intellect',9,'You locate a covered archive passage.','Rain washes the map lines away.','study'),
        choice('shelf','Push the shelf against a pillar','Strength',11,'The pillar holds the shelf upright.','The shelf sways back toward you.','force'),
        choice('desks','Move beneath the desks','Agility',9,'You cross under the falling glass.','A chair scrapes loudly against the floor.','stealth')]),
      scene('The Archive','Water drips onto a bank of brass cabinets. An archivist tries to move a box of records while a door swells shut.',[
        choice('box','Help carry the records','Endurance',10,'The archivist carries the box to dry ground with you.','The box slips and the archivist catches it alone.','rescue'),
        choice('cabinet','Examine the cabinet labels','Perception',10,'You find a plan of the drainage system.','The labels peel apart in your hands.','study'),
        choice('door','Force the swollen door','Strength',11,'The door opens onto a covered hall.','The swollen wood refuses to move.','force'),
        choice('shelves','Slip through the narrow shelf gap','Agility',11,'You avoid the pooling water.','A cabinet door bangs against your shoulder.','stealth')]),
      scene('Lightning Court','A flooded courtyard lies between you and the street gate. A metal weather vane sparks above the gatehouse.',[
        choice('librarian','Guide the librarian away from the water','Social',11,'The librarian reaches a dry stone ledge.','Thunder drowns out your warning.','rescue'),
        choice('lightning','Observe the vane between flashes','Perception',11,'You judge the interval between strikes.','The irregular flashes confuse your count.','study'),
        choice('grate','Pry up the drain grate','Strength',12,'Water begins to drain from the court.','The grate remains wedged in stone.','force'),
        choice('arcade','Follow the covered arcade in shadow','Agility',10,'You reach the gatehouse unnoticed.','Your shoes splash through a puddle.','stealth')])
    ],
    endings:[
      ending('gate','Street Gate','Cross the courtyard to the street','You cross the court and leave through the street gate.', 'Endurance',10,'force',0),
      ending('wall','Archive Window','Climb out the archive window','You climb through the window and drop into a side lane.', 'Agility',10,'stealth',0),
      ending('cellar','Cellar Stairs','Take the cellar stairs to the alley','You follow the cellar stairs to a sheltered alley door.', 'Perception',10,'study',0),
      ending('readers','Readers Line','Lead the readers out in a line','You lead the readers through the arcade and safely into the street.', 'Social',12,'rescue',1),
      ending('records','Records Saved','Carry the archivist and records to safety','You help the archivist carry the records out before the roof collapses.', 'Endurance',13,'rescue',2),
      ending('librarian','Dry Ledge','Escort the librarian along the ledge','You guide the librarian along the dry ledge and through the gate.', 'Agility',11,'rescue',1),
      ending('interval','Between Strikes','Cross between lightning strikes','You time the flashes and cross the courtyard to the gate.', 'Perception',11,'study',1),
      ending('drain','Drained Court','Open the library drains','You open the mapped drains and leave across the receding water.', 'Intellect',12,'study',2),
      ending('passage','Covered Passage','Follow the archive passage','You follow the building plan through the covered passage to the street.', 'Intellect',12,'study',1),
      ending('grate','Broken Grate','Break the drain open','You break the grate and escape through the drained service channel.', 'Strength',13,'force',2),
      ending('arcade','Covered Arcade','Slip through the arcade','You reach the gate under the arcade without crossing the flooded court.', 'Agility',12,'stealth',1),
      ending('stacks','Sheltered Stacks','Pass through the dark stacks','You follow the dark stacks to an unguarded delivery door and leave.', 'Perception',13,'stealth',2)
    ]
  },
  {
    id:'moth-lighthouse', title:'Lighthouse of Moths', opening:'You wake on a rocky island below a lighthouse. Pale moths swarm its turning lamp while a boat strains at a jetty.', objective:'Leave the island before the rising surf destroys the jetty.',
    stages:[
      scene('Rock Pools','A fisher searches the pools for a dropped oar as moths settle thickly over the path.',[
        choice('oar','Retrieve the fishers oar','Agility',9,'You pull the oar from between two rocks.','A wave sweeps the oar farther away.','rescue'),
        choice('moths','Observe the moths around the light','Perception',10,'You notice they follow the lamps beam.','The swarm hides the lamps movement.','study'),
        choice('rocks','Shift a fallen rock from the path','Strength',10,'The path opens toward the tower.','The rock settles back into the sand.','force'),
        choice('shade','Walk in the shadow of the cliff','Agility',10,'The moths pass above you.','Your movement scatters a noisy swarm.','stealth')]),
      scene('Lamp Room','The lamp turns behind cracked glass. The keeper struggles with a stuck shutter while moths enter through a vent.',[
        choice('keeper','Help the keeper close the shutter','Strength',11,'Together you close the shutter partway.','The shutter jams against the frame.','rescue'),
        choice('lens','Inspect the lens and shutter gears','Intellect',10,'You find the manual release.','The gearing is hidden beneath the housing.','study'),
        choice('vent','Wedge the vent shut','Strength',11,'The vent closes against the swarm.','The wedge splinters in the frame.','force'),
        choice('stairs','Descend the dark service stairs','Agility',10,'You leave the lamp room without disturbing the swarm.','A loose step knocks against the wall.','stealth')]),
      scene('The Jetty','Waves strike the jetty supports. The boat is tied beside a signal mast, with a second smaller skiff pulled onto the rocks.',[
        choice('line','Hold the boat steady for the fisher','Endurance',11,'The fisher boards without falling.','A wave pulls the boat away from your grip.','rescue'),
        choice('tide','Read the tide marks on the mast','Perception',11,'You find a moment between the largest waves.','Spray covers the old marks.','study'),
        choice('skiff','Drag the skiff into the water','Strength',12,'The skiff floats beside the rocks.','The skiff catches on the stones.','force'),
        choice('unseen','Approach the boat below the jetty','Agility',11,'You reach the mooring unseen by the swarm.','A board rattles overhead.','stealth')])
    ],
    endings:[
      ending('boat','Jetty Boat','Cast off in the boat','You cast off and row beyond the breakers.', 'Endurance',10,'force',0),
      ending('skiff','Rock Skiff','Launch the small skiff','You paddle the skiff through a gap in the rocks.', 'Strength',10,'force',0),
      ending('swim','Low Tide','Swim to the mainland reef','You swim to the reef and wade ashore beyond it.', 'Endurance',11,'stealth',0),
      ending('fisher','Fisher Aboard','Take the fisher to the mainland','You row the fisher safely to the mainland landing.', 'Strength',12,'rescue',1),
      ending('keeper','Keeper and Fisher','Evacuate the keeper and fisher','You bring both islanders across the surf in the boat.', 'Endurance',13,'rescue',2),
      ending('signal','Rescue Signal','Signal a passing vessel','A vessel answers the signal and takes you and the people on the jetty aboard.', 'Perception',12,'rescue',1),
      ending('shutter','Dark Lamp','Close the lamp shutter and depart','You close the shutter; the swarm disperses and you launch into open water.', 'Intellect',11,'study',1),
      ending('channel','Tide Channel','Navigate the deep channel','You use the tide marks to steer a boat safely through the reef.', 'Perception',12,'study',2),
      ending('beam','Turning Beam','Launch while the beam points away','You time your departure to the lamp and pass beneath the distracted moths.', 'Perception',12,'study',1),
      ending('mast','Fallen Mast','Drop the mast across the broken jetty','You fell the mast as a bridge to the boat and escape in it.', 'Strength',13,'force',2),
      ending('cliff','Cliff Shadow','Launch from the sheltered side','You carry a skiff along the cliff shadow and paddle away unseen.', 'Agility',12,'stealth',1),
      ending('underjetty','Under the Jetty','Untie the boat from below','You slip beneath the jetty, untie the boat, and drift beyond the swarm.', 'Agility',13,'stealth',2)
    ]
  },
  {
    id:'sand-caravan', title:'Caravan Beneath the Dunes', opening:'You wake under an overturned caravan wagon. Sand spills down a newly opened sinkhole and a string of pack animals pulls against its ropes.', objective:'Reach solid ground before the sinkhole swallows the caravan.',
    stages:[
      scene('Overturned Wagon','A driver is pinned beside the wagon. A waterskin hangs from the axle above the shifting sand.',[
        choice('driver','Pull the driver from under the wagon','Strength',10,'The driver reaches firm sand.','The wagon settles and blocks your reach.','rescue'),
        choice('sand','Watch the sand flow around the wheels','Perception',9,'You spot a firmer ridge.','The sliding sand erases its own tracks.','study'),
        choice('axle','Break the axle to free the wagon','Strength',11,'The broken axle releases the wagon bed.','The axle resists your blows.','force'),
        choice('crawl','Crawl along the wagons shadow','Agility',10,'You avoid shifting the sand beneath you.','The sand slides noisily around your knees.','stealth')]),
      scene('Buried Road','A line of stone markers leads into a hollow. A trader tries to untie a frightened pack animal from a sinking post.',[
        choice('animal','Calm and untie the animal','Social',10,'The animal follows the trader away.','The animal jerks the rope out of reach.','rescue'),
        choice('markers','Read the old road markers','Intellect',10,'The carvings point toward high ground.','Sand obscures the carvings.','study'),
        choice('post','Pull the post out of the sand','Strength',11,'The post comes free.','The post sinks deeper.','force'),
        choice('lee','Move around the hollow in the lee of a dune','Agility',10,'You keep to the quiet firm edge.','Your feet start a small sand slide.','stealth')]),
      scene('The Stone Arch','A half-buried arch stands over a narrow ravine. On its far side, a rope bridge leads to a plateau.',[
        choice('rope','Hold the rope bridge for the caravan','Endurance',12,'The ropes steady for those crossing.','The bridge swings too hard to hold.','rescue'),
        choice('arch','Inspect the arches foundation','Perception',11,'You find solid stones beneath the sand.','The foundation remains buried.','study'),
        choice('slab','Move a stone slab across the gap','Strength',12,'The slab spans the narrowest part.','The slab will not budge.','force'),
        choice('crevice','Slip through a crevice below the arch','Agility',11,'You find a sheltered way toward the plateau.','Falling grit gives away your movement.','stealth')])
    ],
    endings:[
      ending('bridge','Rope Bridge','Cross the rope bridge','You cross the swaying bridge and reach the plateau.', 'Agility',10,'stealth',0),
      ending('ridge','Sand Ridge','Run along the firm ridge','You follow the ridge out of the sinkhole to solid ground.', 'Endurance',10,'force',0),
      ending('climb','Ravine Wall','Climb the ravine wall','You climb out onto the plateau beyond the arch.', 'Strength',11,'force',0),
      ending('driver','Driver Recovered','Bring the driver across','You support the driver across the bridge to the plateau.', 'Endurance',12,'rescue',1),
      ending('caravan','Caravan Crossing','Get the traders and animals across','You guide the caravan across before the arch sinks.', 'Social',13,'rescue',2),
      ending('water','Shared Water','Carry the waterskins to the stranded traders','You deliver the water and lead the traders to the plateau.', 'Strength',11,'rescue',1),
      ending('markers','Old Road','Follow the buried road markers','You trace the markers to a stable road above the dunes.', 'Intellect',11,'study',1),
      ending('foundation','Stone Footing','Cross on the exposed foundation','You find the buried foundation and walk it across the ravine.', 'Perception',12,'study',2),
      ending('flow','Still Sand','Follow the sand flow to the rim','You use the direction of the flow to find a safe route to the rim.', 'Perception',12,'study',1),
      ending('slab','Stone Bridge','Set the slab across the ravine','You move the slab into place and cross to the plateau.', 'Strength',13,'force',2),
      ending('lee','Dune Lee','Slip around the sinkhole','You follow the sheltered dune edge to the plateau road.', 'Agility',12,'stealth',1),
      ending('crevice','Hidden Crevice','Crawl through the crevice','You crawl through the crevice and emerge behind the stone arch.', 'Agility',13,'stealth',2)
    ]
  },
  {
    id:'river-court', title:'Court of Reeds', opening:'You wake on a river barge moored beside a floating court. A rising current tears at the platforms and a magistrate calls for the moorings to be cut.', objective:'Get off the breaking court before it is carried over the falls.',
    stages:[
      scene('Petitioners Deck','A petitioners deck has broken loose. A clerk clings to a stack of sealed cases as the deck drifts away.',[
        choice('clerk','Throw a rope to the clerk','Agility',10,'The clerk catches the rope and pulls close.','The rope falls short of the drifting deck.','rescue'),
        choice('current','Watch the current around the pilings','Perception',9,'You identify an eddy beside the bank.','The churning water hides the eddy.','study'),
        choice('plank','Push a plank across the gap','Strength',10,'The plank bridges the decks.','The plank slides into the water.','force'),
        choice('under','Move beneath the raised benches','Agility',10,'You cross the crowded deck unseen.','A loose bench knocks against the planks.','stealth')]),
      scene('The Court Hall','The hall tilts between two pontoons. A bailiff tries to open a locked holding room as water reaches the threshold.',[
        choice('prisoner','Help the bailiff free the prisoner','Strength',11,'The holding room opens and its occupant gets clear.','The swollen door stays shut for now.','rescue'),
        choice('moorings','Read the mooring diagram','Intellect',10,'You identify the line tied to the bank.','The wet diagram tears apart.','study'),
        choice('door','Break the hall door off its hinges','Strength',11,'The door drops flat as a walkway.','The hinges hold under your blows.','force'),
        choice('curtain','Slip behind the court curtains','Agility',9,'You avoid the crowd at the tilting door.','A curtain rod clatters down.','stealth')]),
      scene('The Mooring','The last platform hangs from three taut ropes. A ferry pole floats within reach and a reed boat circles nearby.',[
        choice('ferryman','Help the ferryman secure the boat','Strength',11,'The boat rests against the platform.','The current pulls the boat away.','rescue'),
        choice('rope','Inspect the tension in each rope','Perception',11,'You see which rope holds against the bank.','Spray hides the rope anchors.','study'),
        choice('cut','Cut the downstream mooring','Strength',12,'The platform swings toward the bank.','The rope fibers resist the blade.','force'),
        choice('reeds','Slip through the reeds toward shore','Agility',11,'You move without rocking the boat.','The reeds part with a loud rustle.','stealth')])
    ],
    endings:[
      ending('ferry','Reed Ferry','Board the reed boat','You pole the reed boat to the bank above the falls.', 'Strength',10,'force',0),
      ending('swim','Bank Eddy','Swim for the bank','You reach a quiet eddy and pull yourself ashore.', 'Endurance',10,'stealth',0),
      ending('rope','Mooring Line','Climb along the bank rope','You pull yourself along the rope to the riverbank.', 'Strength',11,'force',0),
      ending('clerk','Cases and Clerk','Bring the clerk and cases ashore','You ferry the clerk and the sealed cases to the bank.', 'Endurance',12,'rescue',1),
      ending('prisoner','Open Holding Room','Evacuate the prisoner and bailiff','You bring the prisoner and bailiff ashore before the hall breaks apart.', 'Social',13,'rescue',2),
      ending('petitioners','Last Petitioners','Ferry the petitioners to safety','You make room for the waiting petitioners and pole them ashore.', 'Strength',12,'rescue',1),
      ending('eddy','Read the River','Steer into the eddy','You steer a loose pontoon into the eddy and step onto the bank.', 'Perception',11,'study',1),
      ending('diagram','Bank Line','Release the other moorings','You follow the diagram and let the bank line draw the platform to shore.', 'Intellect',12,'study',2),
      ending('tension','Taut Rope','Use the tensioned rope as a guide','You follow the taut rope through the spray to its bank anchor.', 'Perception',12,'study',1),
      ending('platform','Turn the Platform','Cut the downstream line and ride the platform','You cut the line and ride the swinging platform to the bank.', 'Strength',13,'force',2),
      ending('curtain','Curtain Raft','Float ashore behind a curtain','You use a fallen curtain as cover while you swim to the bank.', 'Agility',12,'stealth',1),
      ending('reeds','Reed Passage','Take the concealed reed passage','You thread through the reeds and emerge on the bank above the falls.', 'Agility',13,'stealth',2)
    ]
  },
  {
    id:'ice-observatory', title:'The Moving Observatory', opening:'You wake in an observatory mounted on runners. It slides across a frozen lake toward a broad crack, while a lens rolls loose inside.', objective:'Stop or leave the observatory before it reaches the breaking ice.',
    stages:[
      scene('The Dome','A loose lens rolls toward an astronomer pinned beneath a desk. Snow blows through the open dome.',[
        choice('astronomer','Pull the astronomer from the desk','Strength',10,'The astronomer rolls clear of the lens.','The desk catches on a floor bolt.','rescue'),
        choice('stars','Read the direction marks on the dome','Perception',10,'You identify the nearest shoreline.','Snow covers the direction marks.','study'),
        choice('lens','Stop the rolling lens','Strength',11,'You stop the lens against a padded case.','The lens knocks your hands aside.','force'),
        choice('floor','Slide beneath the swinging telescope','Agility',10,'You pass without hitting the telescope.','A tripod leg scrapes across the floor.','stealth')]),
      scene('Runner Room','A brake lever vibrates beside a hatch. A mechanic is caught between stacked instrument cases.',[
        choice('mechanic','Free the mechanic from the cases','Strength',11,'The mechanic climbs free.','The cases shift and block your grip.','rescue'),
        choice('brake','Examine the brake linkage','Intellect',10,'You find the pin that locks the brake.','Ice conceals the linkage.','study'),
        choice('lever','Force the brake lever down','Strength',12,'The runner scrapes against the ice.','The lever springs back.','force'),
        choice('hatch','Slip out through the low hatch','Agility',10,'You reach the runners without disturbing the load.','The hatch bangs against the frame.','stealth')]),
      scene('The Cracking Lake','The shore is visible through blowing snow. A supply sled trails behind the observatory on a long rope.',[
        choice('sled','Pull the supply sled alongside','Endurance',11,'The sled comes close enough to board.','The rope slides through your gloves.','rescue'),
        choice('ice','Listen for cracks in the ice','Perception',11,'You distinguish solid ice from the cracking sheet.','The wind drowns out the ice.','study'),
        choice('anchor','Drive an anchor into the ice','Strength',12,'The anchor slows the runners.','The anchor skips across the ice.','force'),
        choice('snow','Move low through the drifting snow','Agility',11,'The snow hides your route to shore.','Your boot breaks the crust with a crack.','stealth')])
    ],
    endings:[
      ending('jump','Shore Leap','Jump clear toward the shore','You jump from the runners and scramble onto the frozen shore.', 'Agility',10,'stealth',0),
      ending('sled','Trailing Sled','Ride the supply sled to shore','You steer the supply sled onto the bank.', 'Endurance',10,'force',0),
      ending('rope','Rope Traverse','Use the trailing rope to descend','You lower yourself on the rope and run clear of the crack.', 'Strength',11,'force',0),
      ending('astronomer','Astronomers Escape','Help the astronomer reach the sled','You and the astronomer ride the sled to shore.', 'Endurance',12,'rescue',1),
      ending('crew','Crew on Shore','Evacuate the mechanic and astronomer','You lead the crew across the solid ice before the observatory reaches the crack.', 'Social',13,'rescue',2),
      ending('supplies','Winter Supplies','Bring the supplies to shore','You pull the sled and its emergency supplies onto shore with the crew.', 'Strength',12,'rescue',1),
      ending('brake','Locked Brake','Set the brake pin','You lock the brake, stop the observatory, and walk to shore.', 'Intellect',11,'study',1),
      ending('sound','Sound Ice','Follow the sound of solid ice','You listen for solid ice and lead yourself safely to the bank.', 'Perception',12,'study',2),
      ending('direction','Dome Bearings','Navigate by the dome markings','You follow the dome bearings through the snow to the nearest shore.', 'Intellect',12,'study',1),
      ending('anchor','Ice Anchor','Anchor the observatory','You drive the anchor deep and walk away from the halted observatory.', 'Strength',13,'force',2),
      ending('drift','Snow Drift','Crawl through the drifting snow','You crawl to shore sheltered from the wind by the drift.', 'Agility',12,'stealth',1),
      ending('runner','Under the Runners','Climb out beneath the instrument room','You slip beneath the runners and reach the shoreline without dislodging the instruments.', 'Agility',13,'stealth',2)
    ]
  },
  {
    id:'root-village', title:'Village in the Roots', opening:'You wake among houses suspended from the roots of a gigantic fallen tree. The roots are lifting from the ground, shaking the walkways.', objective:'Get down to the valley floor before the root village comes apart.',
    stages:[
      scene('Rope Walk','A rope walkway sways above the valley. A basket maker clings to a severed handrail.',[
        choice('maker','Pull the basket maker onto the platform','Strength',10,'The maker reaches the platform.','The walkway jerks the handrail from your grasp.','rescue'),
        choice('knots','Study the rope knots','Intellect',9,'You recognize a quick-release knot.','The frayed knots are too tangled to read.','study'),
        choice('plank','Break a loose plank free','Strength',10,'The plank can bridge a small gap.','The plank splits down the middle.','force'),
        choice('below','Climb below the swaying walkway','Agility',10,'You pass beneath the loose handrail.','A rope twangs against your shoulder.','stealth')]),
      scene('Root Pantry','Jars tumble from shelves in a hollow root. A cook searches for a missing apprentice behind the shelves.',[
        choice('apprentice','Help the cook move the shelves','Strength',11,'The apprentice crawls into the open.','The shelves wedge against the curved wall.','rescue'),
        choice('root','Examine the grain of the hollow root','Perception',10,'You spot a natural downward passage.','Falling dust hides the grain.','study'),
        choice('shelves','Push the shelves away from the exit','Strength',11,'The exit clears.','The shelves catch on a root spur.','force'),
        choice('jars','Weave quietly between the falling jars','Agility',11,'You reach the passage without knocking a jar.','A jar rolls loudly across the floor.','stealth')]),
      scene('Lower Roots','The lowest platform overlooks a stream. A rope ladder hangs beside a woven cargo cradle with room for several people.',[
        choice('cradle','Steady the cradle for the villagers','Endurance',11,'The villagers can board the cradle.','The cradle swings beyond your reach.','rescue'),
        choice('pulleys','Inspect the cradle pulleys','Intellect',11,'You find the brake cord.','The pulley housing is packed with bark.','study'),
        choice('rootbreak','Break a brittle root across the stream','Strength',12,'The root falls into a bridge.','The root flexes without breaking.','force'),
        choice('bark','Descend behind the hanging bark','Agility',11,'You find a sheltered way down.','A sheet of bark tears away noisily.','stealth')])
    ],
    endings:[
      ending('ladder','Rope Ladder','Climb down the rope ladder','You descend the ladder and reach the valley floor.', 'Agility',10,'stealth',0),
      ending('stream','Stream Drop','Drop into the deep stream','You plunge into the stream and swim to the bank.', 'Endurance',10,'force',0),
      ending('root','Root Descent','Climb down the outer root','You climb down the rough root to the valley.', 'Strength',11,'force',0),
      ending('maker','Basket Makers Descent','Help the basket maker down','You guide the basket maker down the ladder and reach the valley together.', 'Agility',12,'rescue',1),
      ending('villagers','Full Cradle','Lower the villagers in the cradle','You lower the villagers to the valley and descend after them.', 'Endurance',13,'rescue',2),
      ending('cook','Cook and Apprentice','Bring the cook and apprentice down','You escort the cook and apprentice along the roots to the stream bank.', 'Social',12,'rescue',1),
      ending('brake','Cradle Brake','Operate the cradle brake','You use the brake cord to lower yourself gently to the ground.', 'Intellect',11,'study',1),
      ending('passage','Hollow Root','Follow the hollow root downward','You follow the natural passage through the root to a valley opening.', 'Perception',12,'study',2),
      ending('knots','Released Line','Release the knotted descent line','You untie the quick-release knot and use the line to reach the ground.', 'Intellect',12,'study',1),
      ending('bridge','Root Bridge','Bring down the brittle root','You break the root across the stream and walk down its length.', 'Strength',13,'force',2),
      ending('bark','Bark Shelter','Descend behind the hanging bark','You descend behind the bark and step onto the stream bank.', 'Agility',12,'stealth',1),
      ending('underside','Underside Route','Traverse the roots from below','You move beneath the platforms to a low root and drop safely into the valley.', 'Agility',13,'stealth',2)
    ]
  }
];

export const dreamStarts = [
  {
    id:'mirror-steppe', title:'Mirror Steppe',
    arrival:'You arrive on a plain of black grass and tilted glass plates. A line of blue smoke rises from huts to the west.',
    settlement:'The smoke marks Shardcamp, a ring of stone huts sheltered behind a ridge of broken glass.',
    route:'Follow the black-grass ridge west to Shardcamp; a dry streambed bends north toward a field of standing mirrors.',
    landmark:'A leaning mirror arch stands at the north end of the streambed, its base half buried in pale sand.',
    monsterId:'glass-stalker', monsterName:'Glass Stalker', monsterText:'A lean, translucent hunter moves between the plates, its claws clicking before its outline becomes visible.',
    quest:{id:'shardcamp-beacon',title:'Repair the Beacon',brief:'A camp scout is stranded by a broken mirror beacon on the ridge. Bring them back along the marked stones.',stat:'Perception',target:10,success:'You find the scout behind a tilted plate and guide them back to Shardcamp.',failure:'The plates conceal the scout; you retreat to camp without finding them.',tag:'rescue'},
    gateText:'Search around the leaning mirror arch and the buried stones at its base for a way onward.'
  },
  {
    id:'reed-delta', title:'Whispering Delta',
    arrival:'You arrive on a muddy islet amid tall reeds. Boardwalks lead toward lanterns raised above the water.',
    settlement:'Reedhaven is a cluster of stilt houses linked by boardwalks above the eastern channel.',
    route:'Follow the boardwalk east to Reedhaven; a marked ferry line runs south to a split stone causeway.',
    landmark:'The split causeway ends at a half-submerged stone arch where the two channels meet.',
    monsterId:'reed-wolf', monsterName:'Reed Wolf', monsterText:'A long-legged wolf pushes through the reeds, its wet coat hung with seed heads and its ears tracking every splash.',
    quest:{id:'reedhaven-medicine',title:'Medicine Across the Channel',brief:'A healer needs a sealed medicine jar carried across a flooded boardwalk to an isolated house.',stat:'Agility',target:10,success:'You carry the jar across the slick boards and the healer reaches the patient.',failure:'A broken board forces you back before you can deliver the jar.',tag:'supplies'},
    gateText:'Search the split causeway and the submerged arch where the channels meet.'
  },
  {
    id:'cinder-basin', title:'Cinder Basin',
    arrival:'You arrive on warm volcanic gravel beneath a haze of ash. A covered trench winds toward a cluster of red roofs.',
    settlement:'Kilnrest sits inside a low crater, its red roofs protected from ashfall by stone awnings.',
    route:'Take the covered trench downhill to Kilnrest; the eastern rim trail climbs toward a black vent tower.',
    landmark:'The black vent tower rises above a field of cooled lava tubes on the eastern rim.',
    monsterId:'ash-scarab', monsterName:'Ash Scarab', monsterText:'A broad ash-colored beetle digs through the cinders, leaving a moving furrow and a hiss of displaced grit.',
    quest:{id:'kilnrest-water',title:'Clear the Cistern',brief:'Ash has blocked the settlement cistern inlet. Clear the stone screen before the next water run.',stat:'Strength',target:11,success:'You clear the screen and water flows into the cistern again.',failure:'The packed ash resists your efforts and the inlet remains blocked.',tag:'supplies'},
    gateText:'Search the cooled lava tubes and the base of the black vent tower.'
  },
  {
    id:'broken-coast', title:'Broken Coast',
    arrival:'You arrive beneath sea cliffs at low tide. A stair cut into the cliff climbs toward a row of wind-bent roofs.',
    settlement:'Ternwatch occupies a sheltered shelf above the beach, with rope railings along its narrow streets.',
    route:'Climb the cliff stair to Ternwatch; the shore path runs north at low tide to a wreck lodged in an inlet.',
    landmark:'The wreck lies beneath a natural stone bridge at the mouth of the northern inlet.',
    monsterId:'tide-leech', monsterName:'Tide Leech', monsterText:'A thick, dark leech slides between the tide pools, extending a pale sucker whenever water washes over the rocks.',
    quest:{id:'ternwatch-wreck',title:'Survey the Wreck',brief:'A fisher asks you to check whether the northern shore path remains passable before the tide returns.',stat:'Perception',target:10,success:'You mark a safe path around the flooded pools and report it to the fisher.',failure:'Spray and shifting water hide the safe route, so you return without a reliable report.',tag:'scout'},
    gateText:'Search beneath the stone bridge and along the wreck at low tide.'
  },
  {
    id:'ossuary-highlands', title:'Ossuary Highlands',
    arrival:'You arrive on a windy ridge strewn with enormous weathered bones. A narrow stair descends toward a walled hill village.',
    settlement:'Cairnseat stands inside a dry-stone wall in the lee of the ridge, its roofs weighted with slabs.',
    route:'Descend the ridge stair to Cairnseat; a cairn-marked track leads west from the village to a giant rib cage.',
    landmark:'A giant rib cage arches over a shallow ravine west of the settlement.',
    monsterId:'bone-kite', monsterName:'Bone Kite', monsterText:'A pale winged creature circles above the ridge, its narrow wings rattling as it banks against the wind.',
    quest:{id:'cairnseat-cairns',title:'Restore the Trail Cairns',brief:'The ridge guide needs the scattered trail cairns rebuilt so travelers can find the ravine in fog.',stat:'Endurance',target:11,success:'You rebuild the cairns and return with a clear trail behind you.',failure:'The wind scatters your stones before the trail can be marked.',tag:'scout'},
    gateText:'Search the ravine beneath the giant rib cage and its fallen vertebrae.'
  },
  {
    id:'blue-ice-marches', title:'Blue Ice Marches',
    arrival:'You arrive on a blue ice shelf under drifting snow. Orange lights shine through the windows of a timber palisade downhill.',
    settlement:'Thawpost is a timber enclosure around a warm spring, with a covered path to its storehouse.',
    route:'Follow the flagged slope downhill to Thawpost; a line of poles crosses the frozen lake to a blue ice cave.',
    landmark:'The blue ice cave opens beneath an overhanging shelf on the far side of the lake.',
    monsterId:'frost-mite', monsterName:'Frost Mite', monsterText:'A pale, many-legged creature crawls across the ice, frost gathering around its feet as it probes a crack.',
    quest:{id:'thawpost-return',title:'Find the Missing Porter',brief:'A porter has not returned from the first lake marker. Follow the flags and bring them back before the snow thickens.',stat:'Will',target:11,success:'You find the cold porter at the marker and guide them back to the spring.',failure:'The blowing snow hides the marker and you return alone to avoid becoming lost.',tag:'rescue'},
    gateText:'Search the blue ice cave and the sheltered shelf above its entrance.'
  }
];
