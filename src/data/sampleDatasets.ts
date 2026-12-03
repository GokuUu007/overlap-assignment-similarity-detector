import type { AssignmentDataset } from '../types/similarity';

/**
 * Dataset 1: Matches the Figma wireframe ("Urban sustainability essay", ENVS 201, Westbridge University).
 * 10 total submissions: 8 analyzed (28 pairs), 2 excluded (1 empty + 1 short < 30 words).
 * Calibrated so Emma & Liam (~69%), Emma & Olivia (~61%), and Liam & Olivia (~41%) are the 3 flagged pairs > 40%.
 */
export const URBAN_SUSTAINABILITY_DATASET: AssignmentDataset = {
  id: 'envs-201-urban-sustainability',
  title: 'Urban sustainability essay',
  courseCode: 'ENVS 201',
  workspaceName: 'Westbridge University',
  subtitle: 'Sample assignment',
  sourceLabel: 'PDF similarity analysis',
  defaultBoilerplate:
    'Discuss the role of urban green spaces in modern cities and recommend priorities for municipal planners.',
  submissions: [
    {
      id: 'sub-emma',
      studentName: 'Emma Wilson',
      filename: 'emma_wilson.pdf',
      fileType: 'PDF document',
      sizeBytes: 712,
      rawText: `The role of urban green spaces

Urban green spaces play a vital role in improving the quality of life in modern cities. As urban populations continue to grow, the need for accessible parks and natural environments becomes increasingly important.

Research has shown that access to green spaces can significantly reduce stress and improve mental well-being. These spaces provide opportunities for physical activity, social interaction, and a connection with nature that is often missing in urban life.

Investing in green infrastructure is not just an environmental choice, but a commitment to healthier and more resilient communities. City planners must prioritize equitable access to these spaces for all residents.`,
    },
    {
      id: 'sub-liam',
      studentName: 'Liam Anderson',
      filename: 'liam_anderson.pdf',
      fileType: 'PDF document',
      sizeBytes: 689,
      rawText: `The role of urban green spaces

Urban green spaces play a vital role in improving the quality of life in modern cities. As urban populations continue to grow, the need for accessible parks and natural environments becomes increasingly important.

Research has shown that access to green spaces can significantly reduce stress and improve mental well-being. These spaces provide opportunities for physical activity, social interaction, and a connection with nature that is often missing in urban life.

Ultimately, green infrastructure is an investment in our collective future. Local governments should ensure that every neighborhood has access to well-maintained parks, regardless of income or location.`,
    },
    {
      id: 'sub-olivia',
      studentName: 'Olivia Martinez',
      filename: 'olivia_martinez.pdf',
      fileType: 'PDF document',
      sizeBytes: 640,
      rawText: `The role of urban green spaces

Urban green spaces play a vital role in improving the quality of life in modern cities. As urban populations continue to grow, the need for accessible parks and natural environments becomes increasingly important.

Research has shown that access to green spaces can significantly reduce stress and improve mental well-being. These spaces provide opportunities for physical activity and outdoor recreation.

Expanding neighborhood parks across underserved districts will support public health, cool paved streets, and strengthen civic pride for decades to come.`,
    },
    {
      id: 'sub-noah',
      studentName: 'Noah Thompson',
      filename: 'noah_thompson.pdf',
      fileType: 'PDF document',
      sizeBytes: 584,
      rawText: `Stormwater wetlands inside dense city blocks

Modern drainage systems frequently struggle during intense summer cloudbursts. Replacing impermeable asphalt plazas with terraced rain gardens slows runoff before it overwhelms combined sewer pipes.

In Copenhagen and Portland, neighborhood bioswales capture thousands of liters of stormwater while filtering heavy metals from street surfaces. Residents also benefit from quieter streets and migratory bird corridors.

Long-term maintenance budgets remain the primary hurdle. Partnering with local botanical societies and watershed nonprofits distributes upkeep costs while building civic pride around flood resilience.`,
    },
    {
      id: 'sub-ava',
      studentName: 'Ava Robinson',
      filename: 'ava_robinson.pdf',
      fileType: 'PDF document',
      sizeBytes: 618,
      rawText: `Mitigating urban heat islands through canopy equity

Satellite thermal mapping consistently reveals that historically redlined districts record summer temperatures up to five degrees warmer than affluent hillside suburbs. Pavement absorbs solar radiation all afternoon and releases heat long after sunset.

Expanding street-tree canopies lowers ambient temperatures through direct shade and evapotranspiration. Utility bills drop for low-income households who rely on older window cooling units during July heatwaves.

Equitable forestry programs must pair sapling distribution with five-year watering contracts so newly planted corridors mature into lasting ecological shields.`,
    },
    {
      id: 'sub-ethan',
      studentName: 'Ethan Davis',
      filename: 'ethan_davis.pdf',
      fileType: 'PDF document',
      sizeBytes: 595,
      rawText: `Community gardens as local food infrastructure

Vacant industrial lots across post-manufacturing cities represent an overlooked resource for neighborhood food security. Raised timber beds filled with remediated compost allow families to harvest fresh greens within walking distance of home.

Beyond nutrition, shared plots create intergenerational classrooms where elders pass down seasonal planting techniques to younger neighbors. Municipal land trusts protect these parcels from speculative redevelopment.

Providing reliable water spigots, tool sheds, and clear multi-year leases transforms temporary volunteer gardens into permanent civic assets.`,
    },
    {
      id: 'sub-sophia',
      studentName: 'Sophia Chen',
      filename: 'sophia_chen.pdf',
      fileType: 'PDF document',
      sizeBytes: 632,
      rawText: `Biodiversity corridors along rail-to-trail conversions

Decommissioned freight corridors weave straight through metropolitan cores, offering continuous linear habitats that isolated playgrounds cannot match. Converting gravel rights-of-way into native meadow trails reconnects fragmented pollinator populations.

Wildflower verges planted with milkweed, goldenrod, and prairie grasses sustain native bees without requiring weekly mowing or synthetic fertilizers. Commuters cycling to downtown offices pass through seasonal blooms instead of exhaust-heavy arterial roads.

Designing lighting with downward-shielded warm LEDs keeps nocturnal insects safe while ensuring evening cyclists feel secure.`,
    },
    {
      id: 'sub-james',
      studentName: 'James Parker',
      filename: 'james_parker.pdf',
      fileType: 'PDF document',
      sizeBytes: 604,
      rawText: `Financing municipal parks without triggering displacement

Large flagship park openings often spark rapid rent increases in surrounding apartment blocks, a pattern sociologists call green gentrification. Longtime tenants can be priced out of the exact neighborhoods these upgrades intended to serve.

Planners should favor networks of modest, evenly distributed pocket parks paired with inclusionary zoning and tenant stabilization funds. Community land trusts keep nearby retail storefronts affordable as foot traffic rises.

Measuring park success by housing stability alongside visitor counts ensures sustainability initiatives remain socially just.`,
    },
    {
      id: 'sub-lucas-empty',
      studentName: 'Lucas Reed',
      filename: 'lucas_reed_submission.pdf',
      fileType: 'PDF document',
      sizeBytes: 0,
      rawText: '',
    },
    {
      id: 'sub-mia-short',
      studentName: 'Mia Patel',
      filename: 'mia_patel_draft.pdf',
      fileType: 'PDF document',
      sizeBytes: 94,
      rawText:
        'Professor, I uploaded the wrong draft earlier and will submit my completed sustainability essay tonight.',
    },
  ],
};

/**
 * Dataset 2: Matches the PRD Hackathon Playbook 9-file test suite exactly.
 * - student_01_maya.txt & student_02_rohan.txt: 80%+ copied with minor edits
 * - student_03_aisha.txt & student_04_dev.txt: Original intros/conclusions with 2 copied middle paragraphs (~40-50%)
 * - student_05_kabir.txt & student_06_neha.txt: Completely original essays (<10%)
 * - student_07_empty.txt: 0 bytes (empty file test)
 * - student_08_short_a.txt & student_09_short_b.txt: Both contain "I will submit the full assignment tonight." (false-alarm test)
 */
export const PRD_SAMPLE_CLASS_DATASET: AssignmentDataset = {
  id: 'pols-110-climate-policy',
  title: 'Renewable grid transition essay',
  courseCode: 'POLS 110',
  workspaceName: 'Westbridge University',
  subtitle: 'PRD 9-file demo class',
  sourceLabel: 'Text similarity analysis',
  defaultBoilerplate:
    'Analyze the primary economic and technical barriers to scaling renewable electricity grids over the next decade.',
  submissions: [
    {
      id: 'prd-maya',
      studentName: 'Maya Kapoor',
      filename: 'student_01_maya.txt',
      fileType: 'Text document',
      sizeBytes: 942,
      rawText: `Scaling renewable electricity grids requires far more than manufacturing cheaper solar panels and offshore wind turbines. The central engineering bottleneck today is long-distance transmission capacity linking windy plains and sunny deserts to dense coastal demand centers.

Because legacy power grids were engineered around centralized coal and gas plants, regional transmission operators face multi-year interconnection queues. Thousands of gigawatts of clean generation and utility-scale batteries sit waiting for grid upgrade studies before they can deliver power.

Modernizing permitting rules and funding high-voltage direct current lines will unlock private investment quickly. Grid-scale lithium-iron-phosphate storage paired with dynamic demand response can smooth evening peak loads without relying on peaker gas plants.

Ultimately, federal and state regulators must coordinate cost allocation across state borders so regional transmission lines are built on schedule and electricity remains affordable for working families.`,
    },
    {
      id: 'prd-rohan',
      studentName: 'Rohan Verma',
      filename: 'student_02_rohan.txt',
      fileType: 'Text document',
      sizeBytes: 938,
      rawText: `Scaling renewable electricity grids requires far more than manufacturing cheaper solar panels and offshore wind turbines. The main engineering bottleneck today is long-distance transmission capacity linking windy plains and sunny deserts to dense coastal demand centers.

Because legacy power grids were engineered around centralized coal and gas plants, regional transmission operators face multi-year interconnection queues. Thousands of gigawatts of clean generation and utility-scale batteries sit waiting for grid upgrade studies before they can deliver power.

Modernizing permitting rules and funding high-voltage direct current lines will unlock private investment quickly. Grid-scale lithium-iron-phosphate storage paired with dynamic demand response can smooth evening peak loads without relying on peaker gas plants.

In conclusion, federal and state regulators must coordinate cost allocation across state borders so regional transmission lines are built on schedule and electricity remains affordable for every household.`,
    },
    {
      id: 'prd-aisha',
      studentName: 'Aisha Rahman',
      filename: 'student_03_aisha.txt',
      fileType: 'Text document',
      sizeBytes: 860,
      rawText: `Municipal utilities across North America face urgent capacity choices as heat pumps and electric fleets push local feeders toward summer limits.

Grid-enhancing technologies such as dynamic line rating sensors and power-flow controllers allow operators to route extra current safely across existing steel towers. Deploying these software-guided upgrades takes months rather than the decade often required to permit brand-new corridors.

Time-of-use electricity tariffs also reward households that charge electric vehicles overnight when wind generation peaks. Smart thermostats enrolled in virtual power plants reduce afternoon demand spikes while sending monthly bill credits back to participating families.

Prioritizing distributed flexibility lets city councils defer expensive substation rebuilds and protect low-income ratepayers.`,
    },
    {
      id: 'prd-dev',
      studentName: 'Dev Malhotra',
      filename: 'student_04_dev.txt',
      fileType: 'Text document',
      sizeBytes: 852,
      rawText: `Transitioning national power systems away from fossil fuels demands pragmatic planning as wholesale prices swing between sunny middays and calm evenings.

Grid-enhancing technologies such as dynamic line rating sensors and power-flow controllers allow operators to route extra current safely across existing steel towers. Deploying these software-guided upgrades takes months rather than the decade often required to permit brand-new corridors.

Time-of-use electricity tariffs also reward households that charge electric vehicles overnight when wind generation peaks. Smart thermostats enrolled in virtual power plants reduce afternoon demand spikes while sending monthly bill credits back to participating families.

Long-term capacity contracts and transparent auctions give developers revenue certainty to finance reliable clean backup power.`,
    },
    {
      id: 'prd-kabir',
      studentName: 'Kabir Sen',
      filename: 'student_05_kabir.txt',
      fileType: 'Text document',
      sizeBytes: 790,
      rawText: `Geothermal energy offers an overlooked complement to intermittent wind and solar farms. Enhanced drilling methods adapted from the oilfield sector now reach deep hot rock formations outside volcanic rift zones, supplying steady carbon-free electricity twenty-four hours a day.

Because geothermal plants occupy a tiny land footprint compared with sprawling photovoltaic arrays, they face fewer rural land-use disputes. Repurposing retired coal plant substations lets developers plug directly into existing high-voltage transformers without waiting for new transmission corridors.

Early capital outlays for exploratory wells remain high, yet federal loan guarantees can lower borrowing costs until commercial learning curves bring drilling prices down.`,
    },
    {
      id: 'prd-neha',
      studentName: 'Neha Iyer',
      filename: 'student_06_neha.txt',
      fileType: 'Text document',
      sizeBytes: 812,
      rawText: `Supply chain concentration poses a distinct geopolitical risk for clean energy transitions. Refining capacity for battery-grade lithium, cobalt, and rare earth magnets currently clusters inside a small handful of processing hubs, exposing domestic manufacturers to sudden export restrictions.

Building closed-loop battery recycling facilities near automotive assembly corridors recovers valuable cathode metals from retired electric bus packs. Simultaneously, sodium-ion chemistries eliminate cobalt altogether for stationary warehouse storage where weight matters far less than cycle durability.

Trade alliances that harmonize environmental mining standards will diversify mineral supply without sacrificing labor protections or watershed safety.`,
    },
    {
      id: 'prd-empty',
      studentName: 'Empty File',
      filename: 'student_07_empty.txt',
      fileType: 'Text document',
      sizeBytes: 0,
      rawText: '',
    },
    {
      id: 'prd-short-a',
      studentName: 'Short A',
      filename: 'student_08_short_a.txt',
      fileType: 'Text document',
      sizeBytes: 42,
      rawText: 'I will submit the full assignment tonight.',
    },
    {
      id: 'prd-short-b',
      studentName: 'Short B',
      filename: 'student_09_short_b.txt',
      fileType: 'Text document',
      sizeBytes: 42,
      rawText: 'I will submit the full assignment tonight.',
    },
  ],
};

export const SAMPLE_DATASETS: AssignmentDataset[] = [
  URBAN_SUSTAINABILITY_DATASET,
  PRD_SAMPLE_CLASS_DATASET,
];
