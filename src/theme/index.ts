import { createConfig } from '@gluestack-ui/themed';
import { config as defaultConfig } from '@gluestack-ui/config';

export const config = createConfig({
  ...defaultConfig,
  tokens: {
    ...defaultConfig.tokens,
    colors: {
      ...defaultConfig.tokens.colors,
      primary0: '#FFFFFF',
      primary50: '#F2F2F2',
      primary100: '#E6E6E6',
      primary200: '#D9D9D9',
      primary300: '#CCCCCC',
      primary400: '#BFBFBF',
      primary500: '#B3B3B3',
      primary600: '#A6A6A6',
      primary700: '#999999',
      primary800: '#8C8C8C',
      primary900: '#808080',
      primary950: '#404040',

      secondary0: '#FFFFFF',
      secondary50: '#EBF5FF',
      secondary100: '#D6EBFF',
      secondary200: '#ADDEFF',
      secondary300: '#85CEFF',
      secondary400: '#5CC1FF',
      secondary500: '#33B3FF',
      secondary600: '#00A6FF',
      secondary700: '#0085CC',
      secondary800: '#006499',
      secondary900: '#004266',
      secondary950: '#002133',
    },
  },
  themes: {
    light: {
      colors: {
        background: '$primary50',
        primary: '$primary500',
        secondary: '$secondary500',
      },
    },
    dark: {
      colors: {
        background: '$primary950',
        primary: '$primary100',
        secondary: '$secondary500',
      },
    },
  },
});
