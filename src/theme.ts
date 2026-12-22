import { createTheme, type MantineColorsTuple } from '@mantine/core';

const orange: MantineColorsTuple = [
  '#fff4eb',
  '#ffe4d1',
  '#ffc7a3',
  '#fea872',
  '#fe9149',
  '#fe822a',
  '#e56d16',
  '#c45a0f',
  '#9c470c',
  '#73340a',
];

const navy: MantineColorsTuple = [
  '#e8eef4',
  '#c5d2e0',
  '#9bb0c6',
  '#6f8eab',
  '#4d7396',
  '#1b364f',
  '#173049',
  '#14283c',
  '#131f2d',
  '#0d1620',
];

export const theme = createTheme({
  primaryColor: 'orange',
  fontFamily: "Satoshi, 'Segoe UI', 'Helvetica Neue', Arial, sans-serif",
  headings: {
    fontFamily: "Satoshi, 'Segoe UI', 'Helvetica Neue', Arial, sans-serif",
    fontWeight: '900',
  },
  defaultRadius: 'xl',
  colors: {
    orange,
    navy,
  },
  other: {
    brand: '#1b364f',
    deep: '#131f2d',
    accent: '#fe822a',
  },
});
