import React from 'react';
import { Box, BoxProps } from '@gluestack-ui/themed';

type AppCardProps = BoxProps & {
  children: React.ReactNode;
};

const AppCard = ({ children, ...props }: AppCardProps) => {
  return (
    <Box
      backgroundColor="$backgroundLight50"
      borderRadius="$lg"
      p="$4"
      shadow="2"
      {...props}
    >
      {children}
    </Box>
  );
};

export default AppCard;
