import type { Region } from './stops';

/**
 * Native nations whose people traded with travelers along each stretch of the trail (data only).
 * Each line was checked against the cited pages. Portrayal rule: people are shown trading,
 * guiding and asking a fair fee for crossing their land, as the sources describe, drawn with
 * care and never as a threat.
 */
export interface Nation {
  nation: string;
  /** trade: they offer food for clothes or money. toll: they ask a fee to cross their land. */
  kind: 'trade' | 'toll';
  gives: 'vegetables' | 'food' | 'salmon';
  pounds: number;
  wants: 'clothes' | 'money';
  /** One or two short lines for the event card. */
  line: string;
  sources: string[];
}

const ATR =
  'https://www.nps.gov/orgs/1453/upload/National-Historic-Trails-Auto-Tour-Route-Interpretive-Guide-';

export const NATIONS: Partial<Record<Region, Nation>> = {
  prairie: {
    nation: 'Kanza',
    kind: 'trade',
    gives: 'vegetables',
    pounds: 40,
    wants: 'money',
    line: 'A Kanza (Kaw) family offers fresh vegetables for sale. In Kansas, Native families also helped pull wagons across streams.',
    sources: [`${ATR}Western-Missouri-Through-Northeastern-Kansas.pdf`],
  },
  platte: {
    nation: 'Pawnee',
    kind: 'toll',
    gives: 'food',
    pounds: 0,
    wants: 'money',
    line: 'This is Pawnee land. The Pawnee asked travelers to pay to cross it.',
    sources: [`${ATR}Nebraska-and-Northeastern-Colorado.pdf`],
  },
  plains: {
    nation: 'Lakota',
    kind: 'trade',
    gives: 'food',
    pounds: 50,
    wants: 'clothes',
    line: 'Lakota traders visit the camp. Near Fort Laramie, travelers and Lakota, Cheyenne and Arapaho people traded and shared meals.',
    sources: [`${ATR}Across-Wyoming.pdf`],
  },
  mountains: {
    nation: 'Shoshone',
    kind: 'trade',
    gives: 'food',
    pounds: 50,
    wants: 'clothes',
    line: 'A Shoshone family stops to trade.',
    sources: [`${ATR}Across-Wyoming.pdf`],
  },
  snake: {
    nation: 'Shoshone',
    kind: 'trade',
    gives: 'salmon',
    pounds: 60,
    wants: 'clothes',
    line: 'Shoshone fishers offer fresh salmon from the Snake River, for clothing.',
    sources: [`${ATR}Across-Idaho.pdf`],
  },
  blue: {
    nation: 'Cayuse',
    kind: 'trade',
    gives: 'vegetables',
    pounds: 50,
    wants: 'clothes',
    line: 'Cayuse families offer salmon and fresh vegetables, for clothing.',
    sources: ['https://www.nps.gov/oreg/upload/OR-ATR-Guide-508-Access-v-11-16-23-small.pdf'],
  },
};
