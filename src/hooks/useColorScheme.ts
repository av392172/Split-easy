import { useColorScheme as useRNColorScheme } from 'react-native';
import { useColorMode as useGSColorMode } from '@gluestack-ui/themed';

export const useColorScheme = () => {
  const rnColorScheme = useRNColorScheme();
  const { colorMode, setColorMode } = useGSColorMode();

  const toggleColorMode = () => {
    setColorMode(colorMode === 'light' ? 'dark' : 'light');
  };

  return {
    colorMode: colorMode ?? rnColorScheme,
    toggleColorMode,
  };
};
