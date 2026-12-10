// DoseDue design tokens. Change colours here and the whole app follows.
export const colors = {
  bg: '#F4F5F0',
  card: '#FFFFFF',
  ink: '#132420',
  inkSoft: '#55645F',
  inkFaint: '#8E9A95',
  line: '#E3E6DF',
  primary: '#0E6B5C',
  primarySoft: '#DCEFEA',
  amber: '#C9821B',
  amberSoft: '#FBEFD9',
  red: '#C2413A',
  redSoft: '#F8E1DF',
  green: '#2E8B57',
};

export const categoryColors: Record<string, string> = {
  'glp1-injection': '#0E6B5C',
  'glp1-tablet': '#3D8BC7',
  trt: '#8A5CC2',
  peptide: '#D07A2F',
  other: '#6B7A75',
};

export const radius = { sm: 10, md: 16, lg: 22 };
export const space = (n: number) => n * 4;
