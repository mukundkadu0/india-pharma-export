// Photos are per product type, not per item. Files live in public/images/types/,
// their authors and licences in src/data/image-credits.json.

type Product = { name: string; category: string; group: string };

// First match wins, so accessories ("Rack for Petri Dish") come before what they hold.
const labRules: [RegExp, string][] = [
  [/goggle|face shield/i, 'goggles'],
  [/swab|cytobrush/i, 'swab'],
  [/filter paper/i, 'filter-paper'],
  [/forceps|twee[sz]er/i, 'forceps'],
  [/spatula|scoop/i, 'spatula'],
  [/burette(?!.*clamp)/i, 'burette'],
  [/stopper(?!.*(bottle|carboy|flask))/i, 'stopper'],
  [/pipette pump|(esr|rbc|wbc|glass|westergre+n|ha?emo\w*|past(eu|u)re?).*pipette|pipette.*\(glass\)/i, 'serological'],
  [/stirring rod|^stirrer Ø/i, 'labware'],
  [/\brack|\bstand\b|holder|\bbox(es)?\b.*(cryo|tube|storage)|cryo.*box|\btray\b|clamp/i, 'rack'],
  [/filter tip|\btips?\b/i, 'tips'],
  [/dispenser bottle|bottle top dispenser|dispenser.*bottle|stepper|stepmate|bottle.?top/i, 'dispenser'],
  [/electrophoresis|transilluminator|\bblot|gel (unit|system|casting)|power suppl|\bcomb\b/i, 'electrophoresis'],
  [/stirr?er bar|magnetic bar|retriever/i, 'stirrer-bar'],
  [/stirrer|hot ?plate|homogeni[sz]er/i, 'stirrer'],
  [/vortex/i, 'vortex'],
  [/shaker|rocker|rotator|roller(?! bottle)|mixer/i, 'shaker'],
  [/incubator|dry bath|heating block|hotblock/i, 'incubator'],
  [/centrifuge(?!.*tube)|spinner/i, 'centrifuge'],
  [/pump(?!.*pipette)/i, 'pump'],
  [/desiccator/i, 'desiccator'],
  [/glove/i, 'glove'],
  [/\bbags?\b/i, 'bag'],
  [/petri|contact plate/i, 'petri'],
  [/\bpcr\b|deep well|microplate|micro ?titre|well plate|culture plate|sealing (film|mat)/i, 'pcr'],
  [/cryo|storage vial/i, 'cryo'],
  [/micro ?centrifuge|micro ?tube|eppendorf/i, 'microtube'],
  [/centrifuge tube|conical tube/i, 'centrifuge-tube'],
  [/(culture|t-?) ?flask|roller bottle/i, 'culture-flask'],
  [/serological|pasteur|transfer pipette/i, 'serological'],
  [/pipett/i, 'pipette'],
  [/inoculat|\bloop|spreader/i, 'loop'],
  [/slide|coplin|cover ?slip/i, 'slide'],
  [/volumetric/i, 'volumetric'],
  [/measuring cylinder|\bcylinder/i, 'cylinder'],
  [/beaker|\bjug\b/i, 'beaker'],
  [/funnel/i, 'funnel'],
  [/flask/i, 'flask'],
  [/wash(ing)? bottle|spray bottle/i, 'wash-bottle'],
  [/carboy|jerry ?can|aspirator/i, 'carboy'],
  [/bottle|reservoir|\bjar\b|container/i, 'bottle'],
  [/vial/i, 'vial'],
  [/tube/i, 'tube'],
];

export function productImage({ name, category, group }: Product): string {
  const text = `${name} ${group}`;
  switch (category) {
    case 'culture-media':
      return 'media';
    case 'lab-chemicals':
      if (/indicator|ph paper|test paper/i.test(name)) return 'indicator';
      if (/stain|\bC\.?I\.? ?NO/i.test(name)) return 'stain';
      return /solution|\bliquid\b|solvent|reagent/i.test(text) ? 'solvent' : 'chemical';
    case 'diagnostics':
      if (/urine/i.test(text)) return 'urine-strip';
      if (/water|iodine|salt test/i.test(text)) return 'water-test';
      if (/rapid|card|strip/i.test(text)) return 'rapid-test';
      return /serology|latex|anti[- ]?sera|grouping/i.test(text) ? 'serology' : 'biochemistry';
    case 'medical-consumables':
      if (/mask/i.test(name)) return 'mask';
      if (/tourn|tourinq/i.test(name)) return 'tourniquet';
      if (/glove|lancet/i.test(name)) return 'glove';
      if (/filter paper/i.test(name)) return 'filter-paper';
      return /swab|brush/i.test(name) ? 'swab' : 'labware';
    default: {
      // The name is more specific than the catalogue section it sits in.
      const rule = labRules.find(([pattern]) => pattern.test(name)) ?? labRules.find(([pattern]) => pattern.test(group));
      return rule?.[1] ?? 'labware';
    }
  }
}

export const imageUrl = (key: string) => `/images/types/${key}.webp`;
