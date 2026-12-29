// Official Indian trade and customs websites, shown on the Quality & documents page.
//
// Rules for this file:
//  - Only add a URL after opening it and confirming it is the authority's own site (see docs/COMPLIANCE_SOURCES.md).
//  - `verify` says what a visitor can check on the site. It must not state a requirement.
//  - Last verified: 2026-11-06.

export type Source = { name: string; org: string; url: string; verify: string };

export const officialSources: Source[] = [
  { name: 'DGFT', org: 'Directorate General of Foreign Trade, India', url: 'https://www.dgft.gov.in/CP/', verify: 'Export policy, Importer-Exporter Code (IEC) services and trade notifications that can affect whether a product may be exported.' },
  { name: 'ICEGATE', org: 'Indian Customs electronic gateway', url: 'https://www.icegate.gov.in/', verify: 'The portal for customs e-filing in India, including shipping bills for exports.' },
];
