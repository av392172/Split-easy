import React, { useState } from 'react';
import { TouchableOpacity, ScrollView } from 'react-native';
import { Box, Text, HStack, VStack } from '@gluestack-ui/themed';
import { Feather } from '@expo/vector-icons';
import { ExpenseCategory, CATEGORY_CONFIG } from '../types';

type CategoryPickerProps = {
  selected: ExpenseCategory;
  onSelect: (category: ExpenseCategory) => void;
};

const categories = Object.entries(CATEGORY_CONFIG) as [ExpenseCategory, typeof CATEGORY_CONFIG[ExpenseCategory]][];

const CategoryPicker = ({ selected, onSelect }: CategoryPickerProps) => {
  const [expanded, setExpanded] = useState(false);
  const selectedConfig = CATEGORY_CONFIG[selected];

  if (!expanded) {
    return (
      <TouchableOpacity onPress={() => setExpanded(true)} activeOpacity={0.7}>
        <HStack
          alignItems="center"
          space="md"
          p="$3"
          borderRadius="$lg"
          borderWidth={1}
          borderColor="$borderLight200"
        >
          <Box
            width={32}
            height={32}
            borderRadius="$full"
            backgroundColor={selectedConfig.color + '20'}
            alignItems="center"
            justifyContent="center"
          >
            <Feather name={selectedConfig.icon as any} size={16} color={selectedConfig.color} />
          </Box>
          <Text flex={1}>{selectedConfig.label}</Text>
          <Feather name="chevron-down" size={18} color="#8E8E93" />
        </HStack>
      </TouchableOpacity>
    );
  }

  return (
    <Box borderRadius="$lg" borderWidth={1} borderColor="$borderLight200" maxHeight={250}>
      <ScrollView>
        <Box flexDirection="row" flexWrap="wrap" p="$2">
          {categories.map(([key, config]) => (
            <TouchableOpacity
              key={key}
              onPress={() => {
                onSelect(key);
                setExpanded(false);
              }}
              style={{ width: '25%', padding: 4 }}
              activeOpacity={0.7}
            >
              <VStack
                alignItems="center"
                p="$2"
                borderRadius="$md"
                backgroundColor={selected === key ? config.color + '20' : 'transparent'}
              >
                <Box
                  width={36}
                  height={36}
                  borderRadius="$full"
                  backgroundColor={config.color + '20'}
                  alignItems="center"
                  justifyContent="center"
                >
                  <Feather name={config.icon as any} size={18} color={config.color} />
                </Box>
                <Text size="2xs" mt="$1" textAlign="center" numberOfLines={1}>
                  {config.label}
                </Text>
              </VStack>
            </TouchableOpacity>
          ))}
        </Box>
      </ScrollView>
    </Box>
  );
};

export default CategoryPicker;
