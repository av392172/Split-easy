import React from 'react';
import { TouchableOpacity } from 'react-native';
import { HStack, Text, Box } from '@gluestack-ui/themed';
import { Feather } from '@expo/vector-icons';
import { SplitType } from '../types';

type SplitTypeSelectorProps = {
  selected: SplitType;
  onSelect: (type: SplitType) => void;
};

const SPLIT_OPTIONS: { type: SplitType; label: string; icon: string }[] = [
  { type: 'equal', label: 'Equal', icon: 'divide' },
  { type: 'exact', label: 'Exact', icon: 'hash' },
  { type: 'percentage', label: '%', icon: 'percent' },
  { type: 'shares', label: 'Shares', icon: 'pie-chart' },
];

const SplitTypeSelector = ({ selected, onSelect }: SplitTypeSelectorProps) => {
  return (
    <HStack space="sm" justifyContent="space-between">
      {SPLIT_OPTIONS.map((option) => (
        <TouchableOpacity
          key={option.type}
          onPress={() => onSelect(option.type)}
          style={{ flex: 1 }}
          activeOpacity={0.7}
        >
          <Box
            p="$2"
            borderRadius="$lg"
            borderWidth={2}
            borderColor={selected === option.type ? '$secondary600' : '$borderLight200'}
            backgroundColor={selected === option.type ? '$secondary600' + '15' : 'transparent'}
            alignItems="center"
          >
            <Feather
              name={option.icon as any}
              size={18}
              color={selected === option.type ? '#00A6FF' : '#8E8E93'}
            />
            <Text
              size="xs"
              mt="$1"
              color={selected === option.type ? '$secondary600' : '$textLight500'}
              fontWeight={selected === option.type ? '$bold' : '$normal'}
            >
              {option.label}
            </Text>
          </Box>
        </TouchableOpacity>
      ))}
    </HStack>
  );
};

export default SplitTypeSelector;
