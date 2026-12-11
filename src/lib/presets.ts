import { Category, Form, Schedule, Unit } from './types';

// UK-licensed products only. Doses are the standard titration steps; users can
// always type a custom dose. Half-lives are approximate and only drive the
// "estimated level" chart, which is illustrative, not medical advice.
export interface Preset {
  key: string;
  name: string;
  compound: string;
  category: Category;
  form: Form;
  unit: Unit;
  doses: number[];
  schedule: Schedule;
  halfLifeHours?: number;
  dosesPerPack?: number;
}

export const PRESETS: Preset[] = [
  { key: 'mounjaro', name: 'Mounjaro', compound: 'tirzepatide', category: 'glp1-injection', form: 'injection', unit: 'mg', doses: [2.5, 5, 7.5, 10, 12.5, 15], schedule: { type: 'interval', days: 7 }, halfLifeHours: 120, dosesPerPack: 4 },
  { key: 'wegovy', name: 'Wegovy pen', compound: 'semaglutide', category: 'glp1-injection', form: 'injection', unit: 'mg', doses: [0.25, 0.5, 1, 1.7, 2.4], schedule: { type: 'interval', days: 7 }, halfLifeHours: 168, dosesPerPack: 4 },
  { key: 'ozempic', name: 'Ozempic', compound: 'semaglutide', category: 'glp1-injection', form: 'injection', unit: 'mg', doses: [0.25, 0.5, 1, 2], schedule: { type: 'interval', days: 7 }, halfLifeHours: 168, dosesPerPack: 4 },
  { key: 'saxenda', name: 'Saxenda', compound: 'liraglutide', category: 'glp1-injection', form: 'injection', unit: 'mg', doses: [0.6, 1.2, 1.8, 2.4, 3], schedule: { type: 'daily' }, halfLifeHours: 13 },
  { key: 'wegovy-pill', name: 'Wegovy pill', compound: 'oral semaglutide', category: 'glp1-tablet', form: 'tablet', unit: 'mg', doses: [1.5, 4, 9, 25], schedule: { type: 'daily' }, halfLifeHours: 168 },
  { key: 'rybelsus', name: 'Rybelsus', compound: 'oral semaglutide', category: 'glp1-tablet', form: 'tablet', unit: 'mg', doses: [3, 7, 14], schedule: { type: 'daily' }, halfLifeHours: 168 },
  { key: 'foundayo', name: 'Foundayo', compound: 'orforglipron', category: 'glp1-tablet', form: 'tablet', unit: 'mg', doses: [0.8, 2.5, 5.5, 9, 14.5, 17.2], schedule: { type: 'daily' }, halfLifeHours: 36 }, // doses as listed on AllDoses (UK provider pages, Dec 2026)
  { key: 'test-cyp', name: 'Testosterone cypionate', compound: 'testosterone cypionate', category: 'trt', form: 'injection', unit: 'mg', doses: [50, 62.5, 75, 100, 125], schedule: { type: 'weekdays', days: [1, 4] }, halfLifeHours: 192 },
  { key: 'test-enan', name: 'Testosterone enanthate', compound: 'testosterone enanthate', category: 'trt', form: 'injection', unit: 'mg', doses: [50, 62.5, 75, 100, 125], schedule: { type: 'weekdays', days: [1, 4] }, halfLifeHours: 108 },
  { key: 'sustanon', name: 'Sustanon 250', compound: 'testosterone esters', category: 'trt', form: 'injection', unit: 'mg', doses: [125, 250], schedule: { type: 'interval', days: 14 } },
  { key: 'nebido', name: 'Nebido', compound: 'testosterone undecanoate', category: 'trt', form: 'injection', unit: 'mg', doses: [1000], schedule: { type: 'interval', days: 84 } },
  { key: 'testogel', name: 'Testogel', compound: 'testosterone gel', category: 'trt', form: 'topical', unit: 'pumps', doses: [1, 2, 3, 4], schedule: { type: 'daily' } },
  { key: 'peptide', name: 'Peptide (custom)', compound: '', category: 'peptide', form: 'injection', unit: 'mcg', doses: [], schedule: { type: 'daily' } },
  { key: 'other', name: 'Something else', compound: '', category: 'other', form: 'tablet', unit: 'mg', doses: [], schedule: { type: 'daily' } },
];

export const CATEGORY_LABELS: Record<Category, string> = {
  'glp1-injection': 'GLP-1 jab',
  'glp1-tablet': 'GLP-1 tablet',
  trt: 'TRT',
  peptide: 'Peptide',
  other: 'Other',
};

export const SIDE_EFFECTS = [
  'Nausea',
  'Reduced appetite',
  'Fatigue',
  'Constipation',
  'Diarrhoea',
  'Headache',
  'Heartburn',
  'Injection site reaction',
  'Feeling great',
];
