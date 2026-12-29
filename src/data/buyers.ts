// Buyer-segment landing content. Each segment has its own copy: what the segment typically
// sources, the information that speeds up its quotation, the documents it usually asks for,
// and how supply matching works for that buyer. No credentials, volumes, prices or customer
// names are claimed here. Documents are requested from the manufacturer per product, where
// available; nothing listed is implied to be held by PharmaXports itself.

export interface BuyerSegment {
  slug: string;
  name: string;            // must match a buyerTypes[].name in taxonomy.ts so the RFQ form can prefill it
  navLabel: string;
  summary: string;         // one line for menus and cards
  headline: string;
  intro: string;
  sources: string[];       // what they can source
  flow: { title: string; text: string }[]; // 3 steps, specific to the segment
  submit: string[];        // what to include in the enquiry
  documents: string[];     // documentation commonly requested (available on request, per product)
  matching: string;        // how quotation and supply matching works
  caution?: string;
  cta: string;
}

export const buyerSegments: BuyerSegment[] = [
  {
    slug: 'importers',
    name: 'Importers',
    navLabel: 'Importers',
    summary: 'Importers of record clearing consignments in their own country.',
    headline: 'Lab supply sourcing for importers',
    intro: 'You handle the import into your country. We source the lab supplies on your list from Indian manufacturers and request the documents you need.',
    sources: ['Lab chemicals and culture media', 'Diagnostic kits and reagents', 'Labware and lab equipment', 'Medical consumables'],
    flow: [
      { title: 'Share your list', text: 'Send catalogue codes or product names, pack sizes, quantities and destination.' },
      { title: 'Check the product', text: 'You confirm the import rules for each product. Diagnostics and hazardous or controlled chemicals need extra checks.' },
      { title: 'Written quotation', text: 'You receive a quotation with pack size, quantity and the documents that can be requested.' },
    ],
    submit: ['Product name or catalogue code', 'CAS number and grade, where relevant', 'Quantity and pack size', 'Destination country', 'Preferred Incoterm and destination port'],
    documents: ['Certificate of Analysis (COA)', 'Safety data sheet (SDS/MSDS) for chemicals', 'Manufacturer licences, where the product needs one'],
    matching: 'Import rules vary by product and destination; the importer confirms them.',
    cta: 'Request an importer quotation',
  },
  {
    slug: 'distributors',
    name: 'Distributors',
    navLabel: 'Distributors',
    summary: 'Distributors supplying labs, hospitals and institutions.',
    headline: 'Supply for lab and diagnostic distributors',
    intro: 'Send the whole range you want to cover and we work out which lines can be sourced together.',
    sources: ['Multi-category product lists', 'Repeat orders of fast-moving lines', 'Labware and consumables', 'Diagnostic kits and reagents'],
    flow: [
      { title: 'Send the list', text: 'Upload an Excel, PDF or CSV list of the products and pack sizes you distribute or want to add.' },
      { title: 'Consolidated sourcing', text: 'We group lines by supplier where possible.' },
      { title: 'One quotation', text: 'You receive a written quotation, with the lines that cannot be supplied clearly marked.' },
    ],
    submit: ['Product list (Excel, PDF or CSV)', 'Territories you distribute in', 'Expected monthly or quarterly quantities', 'Packaging and labelling requirements'],
    documents: ['Certificate of Analysis (COA)', 'Safety data sheet (SDS/MSDS) for chemicals', 'Product specifications and shelf life, where relevant'],
    matching: 'Lines are matched to manufacturers one by one. Exclusive territory arrangements are discussed separately.',
    cta: 'Send your product list',
  },
  {
    slug: 'wholesalers',
    name: 'Wholesalers',
    navLabel: 'Wholesalers',
    summary: 'Traders supplying labs and institutions in volume.',
    headline: 'Volume sourcing for wholesalers',
    intro: 'Tell us your fast-moving lines, pack sizes and target prices and we start from those.',
    sources: ['Glassware, plasticware, tips and tubes', 'Medical consumables', 'Common reagents and solvents', 'Rapid tests and testing kits'],
    flow: [
      { title: 'List the fast movers', text: 'Give us the lines you reorder most and the pack sizes your customers buy.' },
      { title: 'Quotation', text: 'We request prices from manufacturers and compare them with your target.' },
      { title: 'Order planning', text: 'Quantities and shipment batches are agreed in writing before any commitment.' },
    ],
    submit: ['Product and pack size', 'Target price per pack and currency, if you have one', 'Quantity per shipment and repeat frequency', 'Destination country', 'Payment terms you work with'],
    documents: ['Certificate of Analysis (COA)', 'Safety data sheet (SDS/MSDS) for chemicals', 'Packing list and commercial invoice per shipment'],
    matching: 'A target price is a starting point, not a promise. Pricing is quoted per requirement.',
    cta: 'Request wholesale pricing',
  },
  {
    slug: 'hospitals',
    name: 'Hospitals & Diagnostic Labs',
    navLabel: 'Hospitals & Labs',
    summary: 'Hospitals and diagnostic labs buying reagents, kits and consumables.',
    headline: 'Supplies for hospitals and diagnostic labs',
    intro: 'Send your purchase list and we quote the diagnostics, labware and consumables on it.',
    sources: ['Rapid tests, serology and clinical chemistry reagents', 'Tubes, tips and plasticware', 'Pipettes and lab equipment', 'Masks, lancets, tourniquets and gynaecological items'],
    flow: [
      { title: 'Share your list', text: 'Send the items with specification and pack size. Mark urgent or tender-linked items.' },
      { title: 'Document check', text: 'Tell us which documents your purchase process needs.' },
      { title: 'Quotation', text: 'You receive a written quotation for the lines that can be supplied.' },
    ],
    submit: ['Item list with specification and pack size', 'Annual and per-order quantities', 'Delivery location and required date', 'Documents you must obtain', 'Whether the purchase is linked to a tender'],
    documents: ['Certificate of Analysis (COA)', 'Product inserts and storage conditions', 'Manufacturer licences, where the product needs one'],
    matching: 'Diagnostics may be regulated as IVD medical devices; checks are needed for your destination. Say if an item needs temperature control.',
    cta: 'Submit a lab requirement',
  },
  {
    slug: 'government-tenders',
    name: 'Government / Tender Buyers',
    navLabel: 'Government & Tenders',
    summary: 'Public bodies and bidders buying through formal tenders.',
    headline: 'Responding to government and tender requirements',
    intro: 'Send the tender extract early, so we can confirm which lines can be supplied before the closing date.',
    sources: ['Lab chemicals and culture media', 'Diagnostic kits and reagents', 'Labware and lab equipment', 'Medical consumables'],
    flow: [
      { title: 'Send the tender extract', text: 'Include the schedule, specifications, quantities, delivery terms and closing date.' },
      { title: 'Line check', text: 'We check which lines can be supplied against the specification and document requirements.' },
      { title: 'Quotation support', text: 'You receive pricing and the documents the manufacturer can provide. The bidding entity submits the tender.' },
    ],
    submit: ['Tender reference, issuing body and closing date', 'Schedule of items with specification and quantity', 'Required documents and eligibility criteria', 'Delivery terms (Incoterm, port, delivery period)'],
    documents: ['Certificate of Analysis (COA)', 'Safety data sheet (SDS/MSDS) for chemicals', 'Manufacturer licences, where the product needs one'],
    matching: 'Where a line cannot meet a tender requirement, we say so instead of quoting.',
    caution: 'PharmaXports does not guarantee tender outcomes or registrations.',
    cta: 'Send a tender requirement',
  },
  {
    slug: 'ngos',
    name: 'NGOs',
    navLabel: 'NGOs',
    summary: 'NGOs and donor-funded programmes procuring lab and medical supplies.',
    headline: 'Sourcing for NGOs and donor-funded programmes',
    intro: 'Tell us which donor rules apply and we check supply against them before quoting.',
    sources: ['Rapid tests and testing kits', 'Lab reagents and culture media', 'Labware and lab equipment', 'Medical consumables'],
    flow: [
      { title: 'State the programme rules', text: 'Tell us the donor and any quality-assurance conditions.' },
      { title: 'Supplier check', text: 'We check which manufacturers can meet those conditions.' },
      { title: 'Quotation', text: 'You receive pricing for delivery to the agreed point.' },
    ],
    submit: ['Product, specification and quantity', 'Donor quality-assurance requirements', 'Delivery country and final delivery point', 'Required shelf life on arrival', 'Importer of record in the destination country'],
    documents: ['Certificate of Analysis (COA)', 'Safety data sheet (SDS/MSDS) for chemicals', 'Shelf-life and storage details'],
    matching: 'Some countries need a local importer of record; tell us who it is at the start.',
    cta: 'Submit a programme requirement',
  },
  {
    slug: 'manufacturers',
    name: 'Manufacturers',
    navLabel: 'Manufacturers (QC labs)',
    summary: 'Manufacturers buying for their quality-control labs.',
    headline: 'Supplies for manufacturers’ QC labs',
    intro: 'Tell us the grade and specification your QC lab works to, and the documents you need to keep on file.',
    sources: ['Reagents, solvents, stains and indicators', 'Dehydrated culture media', 'Glassware and plasticware', 'Pipettes, dispensers, shakers and stirrers'],
    flow: [
      { title: 'Specify the grade', text: 'Give the product, CAS number, grade and any specification limits.' },
      { title: 'Supplier check', text: 'We check which manufacturers can meet the specification and provide the documents.' },
      { title: 'Quotation', text: 'You receive a written quotation for the lines that can be supplied.' },
    ],
    submit: ['Product name or catalogue code', 'CAS number and grade', 'Specification you require', 'Annual and order quantity', 'Documents your quality system needs'],
    documents: ['Certificate of Analysis (COA)', 'Safety data sheet (SDS/MSDS) for chemicals', 'Product specification'],
    matching: 'Quoted only where the requested grade can be identified with a manufacturer.',
    cta: 'Request a QC lab quotation',
  },
  {
    slug: 'research-labs',
    name: 'Universities & Research Labs',
    navLabel: 'Universities & Research',
    summary: 'Universities, colleges and research laboratories.',
    headline: 'Supplies for universities and research labs',
    intro: 'Send your department or project list and we quote chemicals, media, labware and equipment together.',
    sources: ['Fine chemicals, reagents and stains', 'Dehydrated culture media', 'Glassware, plasticware, tubes and racks', 'Pipettes, shakers, stirrers and electrophoresis'],
    flow: [
      { title: 'Send the list', text: 'Include catalogue codes or CAS numbers, grades and pack sizes.' },
      { title: 'Product check', text: 'Hazardous or controlled chemicals need extra checks before supply.' },
      { title: 'Quotation', text: 'You receive one written quotation for the lines that can be supplied.' },
    ],
    submit: ['Item list with grade and pack size', 'Quantities', 'Institution name and destination country', 'Purchase or grant deadlines'],
    documents: ['Certificate of Analysis (COA)', 'Safety data sheet (SDS/MSDS) for chemicals', 'Product specifications'],
    matching: 'Import rules vary by product and destination; the importer confirms them.',
    cta: 'Request a lab quotation',
  },
];

export function getBuyerSegment(slug: string) {
  return buyerSegments.find((b) => b.slug === slug);
}
