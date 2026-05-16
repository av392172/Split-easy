import React from 'react';
import { Box } from '@gluestack-ui/themed';
import { Feather } from '@expo/vector-icons';
import { ExpenseCategory, CATEGORY_CONFIG } from '../types';

type CategoryIconProps = {
  category: ExpenseCategory;
  size?: number;
};

const CategoryIcon = ({ category, size = 20 }: CategoryIconProps) => {
  const config = CATEGORY_CONFIG[category];

  return (
    <Box
      width={size + 16}
      height={size + 16}
      borderRadius="$full"
      backgroundColor={config.color + '20'}
      alignItems="center"
      justifyContent="center"
    >
      <Feather name={config.icon as any} size={size} color={config.color} />
    </Box>
  );
};

export default CategoryIcon;
