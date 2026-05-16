import React from 'react';
import { Box, BoxProps } from '@gluestack-ui/themed';

type ScreenContainerProps = BoxProps & {
  children: React.ReactNode;
};

const ScreenContainer = ({ children, ...props }: ScreenContainerProps) => {
  return (
    <Box flex={1} backgroundColor="$backgroundLight0" {...props}>
      {children}
    </Box>
  );
};

export default ScreenContainer;
