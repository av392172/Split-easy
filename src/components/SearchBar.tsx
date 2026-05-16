import React from 'react';
import { Box, Input, InputField, InputIcon, InputSlot } from '@gluestack-ui/themed';
import { Feather } from '@expo/vector-icons';

type SearchBarProps = {
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
};

const SearchBar = ({ value, onChangeText, placeholder = 'Search...' }: SearchBarProps) => {
  return (
    <Box mx="$4" my="$2">
      <Input borderRadius="$xl" backgroundColor="$backgroundLight100">
        <InputSlot pl="$3">
          <InputIcon as={() => <Feather name="search" size={18} color="#8E8E93" />} />
        </InputSlot>
        <InputField
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          fontSize="$sm"
        />
        {value.length > 0 && (
          <InputSlot pr="$3" onPress={() => onChangeText('')}>
            <InputIcon as={() => <Feather name="x" size={18} color="#8E8E93" />} />
          </InputSlot>
        )}
      </Input>
    </Box>
  );
};

export default SearchBar;
