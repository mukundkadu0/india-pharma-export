export const categoryGroups = [
  {
    id: 'lab-chemicals',
    name: 'Lab Chemicals',
    shortDescription: 'Reagents, solvents, stains, indicators and fine chemicals.',
    icon: 'flask',
    image: 'chemical',
  },
  {
    id: 'culture-media',
    name: 'Culture Media',
    shortDescription: 'Dehydrated culture media for microbiology work.',
    icon: 'leaf',
    image: 'media',
  },
  {
    id: 'diagnostics',
    name: 'Diagnostics',
    shortDescription: 'Rapid tests, serology, clinical chemistry reagents and testing kits.',
    icon: 'vial',
    image: 'rapid-test',
  },
  {
    id: 'labware',
    name: 'Labware & Plasticware',
    shortDescription: 'Bottles, tubes, tips, racks, glassware and other lab consumables.',
    icon: 'target',
    image: 'beaker',
  },
  {
    id: 'lab-equipment',
    name: 'Lab Equipment',
    shortDescription: 'Pipettes, dispensers, shakers, stirrers and electrophoresis systems.',
    icon: 'device',
    image: 'stirrer',
  },
  {
    id: 'medical-consumables',
    name: 'Medical Consumables',
    shortDescription: 'Face masks, lancets, tourniquets and gynaecological items.',
    icon: 'hospital',
    image: 'mask',
  },
] as const;

export const marketSkyline: Record<string, 'us' | 'eu' | 'africa' | 'latam' | 'cis' | 'middle-east' | 'sea'> = {
  'united-states': 'us',
  'europe-uk': 'eu',
  africa: 'africa',
  'latin-america': 'latam',
  'cis-russia': 'cis',
  'middle-east': 'middle-east',
  'southeast-asia': 'sea',
};

export const buyerTypes = [
  { id: 'importer', name: 'Importers', description: 'Importers of record who clear consignments in their own country.' },
  { id: 'distributor', name: 'Distributors', description: 'Distributors supplying labs, hospitals and institutions.' },
  { id: 'wholesaler', name: 'Wholesalers', description: 'Traders supplying lab and medical products in volume.' },
  { id: 'hospital', name: 'Hospitals & Diagnostic Labs', description: 'Hospitals and diagnostic labs buying reagents, kits and consumables.' },
  { id: 'government', name: 'Government / Tender Buyers', description: 'Government bodies buying through formal tenders.' },
  { id: 'ngo', name: 'NGOs', description: 'NGOs and donor-funded programmes procuring lab and medical supplies.' },
  { id: 'research-lab', name: 'Universities & Research Labs', description: 'Universities and research laboratories.' },
  { id: 'manufacturer', name: 'Manufacturers', description: 'Manufacturers buying for their quality-control labs.' },
] as const;
