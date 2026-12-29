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
  { id: 'importer', name: 'Importers', description: 'Licensed importers of record who clear pharmaceutical consignments and hold the import authorisation in their own country.' },
  { id: 'distributor', name: 'Distributors', description: 'Regional and national distributors managing onward supply to pharmacies, clinics and hospitals.' },
  { id: 'wholesaler', name: 'Wholesalers', description: 'Wholesale pharmaceutical traders supplying pharmacy and institutional channels at volume.' },
  { id: 'hospital', name: 'Hospital Groups', description: 'Private and public hospital networks sourcing formulations, devices and institutional supplies directly.' },
  { id: 'government', name: 'Government / Tender Buyers', description: 'Ministries of health and government procurement bodies buying through formal tender processes.' },
  { id: 'ngo', name: 'NGOs', description: 'NGOs and donor-funded health programmes procuring essential medicines, ARVs, antimalarials and vaccines at scale.' },
  { id: 'pharmacy-chain', name: 'Pharmacy Chains', description: 'Registered retail pharmacy chains sourcing OTC, nutraceutical and prescription lines through licensed wholesale channels.' },
  { id: 'drop-shipper', name: 'Drop Shippers', description: 'Licensed online sellers fulfilling orders to end customers where permitted. Limited to OTC, nutraceutical, AYUSH and device lines; prescription medicines are never drop-shipped to consumers.' },
  { id: 'manufacturer', name: 'Pharmaceutical Manufacturers', description: 'Formulators and manufacturers sourcing APIs and pharmaceutical intermediates.' },
] as const;
