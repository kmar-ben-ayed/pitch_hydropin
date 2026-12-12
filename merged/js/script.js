/* HydroPin deck · the v5 pitch script, line by line, mapped to each click.
   Shown in the presenter view (press P). E = Eya, H = Houda. */
(function () {
  'use strict';
  const HP = (window.HP = window.HP || {});
  HP.SECTIONS = [
    { n: 1, name: 'Hook: Ahmad’s season', start: 0, end: 48 },
    { n: 2, name: 'The problem', start: 48, end: 90 },
    { n: 4, name: 'HydroPin', start: 90, end: 171 },
    { n: 5, name: 'The business', start: 171, end: 254 },
    { n: 6, name: 'The stress test', start: 254, end: 288 },
    { n: 7, name: 'Where we are', start: 288, end: 342 },
    { n: 8, name: 'Impact and SDGs', start: 342, end: 400 },
    { n: 9, name: 'Close', start: 400, end: 420 },
    { n: 10, name: 'Backup (Q&A)', start: 420, end: 9999 }
  ];
  HP.SCRIPT = {
    cover: [[['—', 'Cover, while the jury settles. The timer starts on the first click.']]],
    ahmad: [
      [['E', 'Meet Ahmad. He grows seedlings. The water his GDA gives him is limited, and some of his plants can’t take the minerals in it. So… he pays for the water, and then he pays AGAIN to fix it.'], ['H', 'For Ahmad, every drop is accounted for.']]
    ],
    plants: [
      [['E', 'Three weeks into the season, at the far end of the field, the leaves turn yellow. Thirst.']],
      [['H', 'In the middle, the soil never dries. The roots rot in the mud.']],
      [['E', 'Dying of thirst…'], ['H', '…and drowning.'], ['E', 'In the same field,'], ['H', 'from the same pipe.']]
    ],
    crack: [
      [['E', 'Somewhere under the mulch, a joint had cracked. But Ahmad walked his rows for TWO days to find it.']]
    ],
    field: [
      [['—', 'The field builds in. Let it land, then speak.']],
      [['E', 'Three weeks into the season, at the far end of the field, the leaves turn yellow. Thirst.']],
      [['H', 'In the middle, the soil never dries. The roots rot in the mud.']],
      [['E', 'Dying of thirst…'], ['H', '…and drowning.'], ['E', 'In the same field,'], ['H', 'from the same pipe.']]
    ],
    question: [
      [['E', 'Somewhere under the mulch, a joint had cracked. But Ahmad walked his rows for TWO days to find it.'], ['H', 'Honourable jury, distinguished guests, this is the question we came here to answer:'], ['E + H', 'where did the water go?']]
    ],
    damage: [
      [['H', 'Ahmad isn’t unlucky. On most farms, a leak is found by the damage it does, or… by chance.']],
      [['E', 'Today, someone walks the line. Kilometres of it. Checking by eye.']],
      [['E', 'Now… bury that line and try to check by eye. About one farmer in five already has. (unsourced: confirm or cut)']],
      [['H', 'Large farms hire people to patrol, but they look for the same signs: a wet patch, a strip of weeds, a yellow plant. By then, the crop is already paying.']]
    ],
    thirty: [[['E', 'Nationally, about 30% of the water in irrigation pipes is estimated to be lost on the way.']]],
    quote: [[['H', 'As a hydrology professor at INAT told us: farmers know water is being lost. They just don’t know where.']]],
    gap: [[['E', 'Smart irrigation assumes the pipes are tight. Flow alarms say water is being lost, not where. Utility leak detection is built for metal city pipes.'], ['H', 'And at SIAT 2026, none of the Tunisian agritech companies we met detects or locates leaks on a farm.']]],
    reveal: [[['E', 'So… we built HydroPin.']]],
    dig: [
      [['E', 'Not a system that says “something is wrong”…']],
      [['H', '…a system that says “dig here”.']]
    ],
    detect: [
      [['E', 'Three steps, three verbs.'], ['E', 'Detect. Sensors on the pipes and a flow meter at the pump are compared, all day, with a digital twin: a virtual copy of the farm that knows what normal looks like.']]
    ],
    locate: [[['H', 'Locate. Two AI models read those signals: a graph neural network that sees the farm as a web of connected pipes, and a model that learns its healthy pressure pattern and flags what breaks it. Their answers are combined into one decision, so a single bad reading never sends a farmer out for nothing.']]],
    pinpoint: [[['E', 'Pinpoint. A short pressure pulse runs through the water, and its echo, like sonar, narrows the leak down to a few metres. Where regulations allow, a drone confirms the spot.']]],
    alert: [[['H', 'Then Ahmad gets one WhatsApp message: one pin on the map, one place to dig.']]],
    learn: [[['E', 'And HydroPin learns from him. Every alert he confirms or rejects retrains the models on his own farm, so the alerts get sharper every season.']]],
    pays: [
      [['E', 'So who pays for this? Not every farmer. An olive farmer told us his water costs him 40 dinars a month. For him, a leak is cheap.']],
      [['E', 'But Ahmad pays for his water twice, so for him a leak is money soaking into the ground. Farmers like Ahmad, whose water is expensive, are our first kind of customer.']],
      [['H', 'Now picture a hundred Ahmads on the same pipe. That is a GDA: one water-user association, one network of pipes and pumps, shared by every farm in the perimeter. When that pipe leaks, it’s the farms at the end of the line that go dry. And the GDA still pays to pump the lost water: up to 45% of its spending goes on pumping. Tunisia has 1,415 GDAs. They are our second customer.']]
    ],
    model: [[['E', 'For both, it has to be affordable. Nobody buys hardware: we install it, own it and maintain it. Customers pay an activation fee and a seasonal subscription, half at the start of the season and half after the harvest.']]],
    afford: [
      [['H', 'Inside a GDA, that comes to about 48 dinars per member farm for the whole season. Barely more than that olive farmer pays for one month of water.']],
      [['E', 'And for the GDA, recovering just 3% of a 300-hectare perimeter’s water is worth about 6,750 dinars, more than its seasonal fee.']]
    ],
    payback: [
      [['H', 'Every dinar of the price is traced back to a component landed in Tunisia, plus a 40% margin and a 5% reserve for unpaid bills. Each site pays back its equipment in about two seasons, and by year three we reach 15 GDAs, about a hundred farms and an operating profit.'], ['E', 'Because leaks come back every season…']],
      [['H', '…so do we.']]
    ],
    cut: [
      [['E', 'Now the twist: what if our first-year launch budget is cut in half?']],
      [['E', '15,000 dinars instead of 30,000. With our original plan, we couldn’t even equip a single site.']]
    ],
    plan: [
      [['H', 'So we rebuilt the plan from scratch. Step one is a 1,200-dinar diagnostic that uses the flow meters GDAs ALREADY own. It proves there is a leak and what it costs, so the GDA WANTS to know where it is. (slide: 1,179 DT)']],
      [['E', 'Then we equip sites, in the order they pay, so that each site’s fees fund the next one.']],
      [['H', 'Result? We still reach 100 users in year one, with only 34 member farms per GDA instead of 97.']]
    ],
    target: [[['E', 'Half the budget. Same target.']]],
    listened: [
      [['E', 'Here is what three months of work already prove.']],
      [['H', 'We interviewed researchers at INAT, INRGREF, INRAT and ENIT, farmers in three regions, and the team of GDA Laouina.']]
    ],
    sim: [[['E', 'We built a digital twin of a 50-hectare farm and tested it on 2,070 simulated leaks. It caught every leak above 1% of the flow, with 0.3% false alerts.']]],
    proto: [
      [['H', 'Then we built the real thing. (prototype clip, about 10 s) Two pressure sensors, a flow meter and a pump, live. We open a tap on branch A: healthy, watch, leak, on the right branch. Ahmad’s app shows where. We close it: healthy again.']],
      [['E', 'The echo test already works in simulation. It is the next piece we build in hardware.']]
    ],
    impact: [
      [['H', 'For Ahmad, the water he paid for reaches his plants, and he stops losing crops to thirst and rot.']],
      [['E', 'For a GDA, the water saved at a leak flows on to the farms at the end of the line, the ones that run dry first.']]
    ],
    sdgs: [
      [['H', 'And this is bigger than one farm. By 2030, Tunisia and every UN member promised to substantially increase water-use efficiency and address water scarcity: Goal 6, target 6.4.'], ['E', 'For a country below the scarcity line, with about 390 cubic metres per person per year, 2030 is not far. It’s a deadline, four years from now.']],
      [['H', 'Every cubic metre we find can reach a plant, a farmer, a family. That’s Goal 2: food.'], ['E', 'Water lost after pumping is electricity lost too. In a changing climate, neither can be wasted. That’s Goal 13.']],
      [['H', 'We won’t claim to solve them.'], ['E', 'We will measure our part, in cubic metres and kilowatt-hours, on every site we equip.']]
    ],
    phone: [[['E', 'So let’s go back to Ahmad. Same field. Same pipe. But this time, his phone lights up before the leaves turn yellow.'], ['H', 'One message. One pin. One place to dig.']]],
    close: [
      [['E', 'At the far end of the field, the plants drink. In the middle, the roots breathe.']],
      [['H', 'Where did the water go?']],
      [['E', 'To the roots.']]
    ],
    close: [
      [['E', 'So let’s go back to Ahmad. Same field. Same pipe. But this time, his phone lights up before the leaves turn yellow.']],
      [['H', 'One message. One pin. One place to dig.']],
      [['E', 'At the far end of the field, the plants drink. In the middle, the roots breathe.']],
      [['H', 'Where did the water go?']],
      [['E', 'To the roots.']]
    ],
    logo: [[['E + H', 'HydroPin. Because every drop matters.']]],
    thanks: [[['—', 'Thank you. Questions?']]],
    'b-how': [[['Q&A', 'Backup: how it works.']]],
    'b-price': [[['Q&A', 'Backup: pricing. Fill in the two farm tiers before the final.']]],
    'b-market': [[['Q&A', 'Backup: market.']]],
    'b-fund': [[['Q&A', 'Backup: funding.']]],
    'b-test': [[['Q&A', 'Backup: testing.']]]
  };
})();
