/* HydroPin deck · the v5 pitch script, line by line, mapped to each click.
   Shown in the presenter view (press P). E = Eya Fetni, H = Houda Jardak.
   Team: Israa Soudani, Kmar Ben Ayed, Talel Laarif, Houda Jardak, Eya Fetni. */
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
      [['E', 'An olive farmer told us he pays at most 40 dinars a month for subsidised water. At that price, he saw no reason to pay for leak detection. But farmers whose water is expensive, on wells or desalinated water, told us the opposite: they would invest, as long as we prove measurable savings.']],
      [['E', 'And the big farms hold the water: the 5% of farms over 50 hectares use about 30% of farm water.']],
      [['E', 'So we stopped treating all farmers as one customer.']]
    ],
    gda: [
      [['H', 'Then a GDA showed us a bigger customer. A GDA is a group of farmers who share the pipes and pumps of an irrigated area.']],
      [['H', 'Its perimeters reach only 59% water-use efficiency on average, against about 80% expected for pressurised systems.']],
      [['H', 'And the GDA pays to pump the water it loses: pumping can take up to 45% of its spending.']],
      [['H', 'Tunisia has 1,415 GDAs. They come first.']]
    ],
    model: [[['E', 'Nobody buys hardware. HydroPin is sold as a service: we install, own and maintain the equipment. Customers pay a one-time activation fee and a seasonal subscription: 50% at the start of the season, 50% after harvest.']]],
    afford: [[['H', 'A 50-hectare farm pays 2,650 dinars a season. A 300-hectare GDA pays 4,850, about 48 dinars per member farmer.']]],
    payback: [[['E', 'Every price is built from a component-level bill of materials, landed in Tunisia, plus a 40% target margin and a 5% bad-debt reserve. Going from prototype to product already cut a sensor node from 328 to 217 dinars.']]],
    returns: [
      [['H', 'The equipment on each site, 3,521 to 6,620 dinars, is paid back in about two seasons and lasts five years.']],
      [['H', 'In our three-year plan, that gives 15 GDAs in year three and an operating profit of 51,317 dinars.']]
    ],
    grow: [
      [['E', 'We grow from proof, not from promises: a free first check for each GDA, the water and energy saved measured and published, then the next GDA.'], ['H', 'Because leaks come back every season…'], ['E', '…so do we.']]
    ],
    cut: [
      [['E', 'Now the twist: our first-year launch budget is cut in half, from 28,589 to 14,295 dinars.']],
      [['E', 'Unchanged, our plan could not equip a single site.']]
    ],
    plan: [
      [['H', 'So we asked one question: what does a GDA need first? Proof. Year one now starts with a water-balance diagnostic on the flow meters GDAs already own, a 1,179-dinar kit. It proves there is a leak and how much it costs, and then the GDA wants to know where.']],
      [['E', 'Customers pay before we buy their hardware, and we install in the order they pay, so each site funds the next. We cut our fixed costs by 34%, and farms move to year two.']],
      [['H', 'What we never cut: our prices and our maintenance. A dead sensor loses a customer.']],
      [['E', 'The result: three GDAs in year one instead of one, and cash left at the end of the year. Half the budget, three times the GDAs.']]
    ],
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
    back: [[['E', 'So let’s go back to Ahmad.']]],
    'b-tech': [[['H', 'Backup: the technical pipeline. Build and train offline once per farm, monitor online with three methods fused, then decide and verify.']]],
    'b-bmc': [[['E', 'Backup: the business model canvas.']]],
    'b-swot': [[['E', 'Backup: SWOT, from the farmer’s point of view.']]],
    phone: [[['E', 'Same field. Same pipe. But this time, his phone lights up before the leaves turn yellow.'], ['H', 'One message. One pin. One place to dig.']]],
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
