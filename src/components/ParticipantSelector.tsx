import React from 'react';
import { TouchableOpacity } from 'react-native';
import { Box, Text, HStack, Avatar, AvatarImage } from '@gluestack-ui/themed';
import { Feather } from '@expo/vector-icons';
import { User } from '../types';

type ParticipantSelectorProps = {
  users: User[];
  selected: string[];
  onToggle: (userId: string) => void;
};

const ParticipantSelector = ({ users, selected, onToggle }: ParticipantSelectorProps) => {
  return (
    <Box>
      {users.map((user) => {
        const isSelected = selected.includes(user.id);
        return (
          <TouchableOpacity
            key={user.id}
            onPress={() => onToggle(user.id)}
            activeOpacity={0.7}
          >
            <HStack
              alignItems="center"
              space="md"
              p="$3"
              borderBottomWidth={1}
              borderBottomColor="$borderLight100"
            >
              <Avatar size="sm">
                <AvatarImage source={{ uri: user.avatarUrl }} alt={user.name} />
              </Avatar>
              <Text flex={1} fontWeight={isSelected ? '$medium' : '$normal'}>
                {user.name}
              </Text>
              <Box
                width={24}
                height={24}
                borderRadius="$full"
                borderWidth={2}
                borderColor={isSelected ? '$secondary600' : '$borderLight300'}
                backgroundColor={isSelected ? '$secondary600' : 'transparent'}
                alignItems="center"
                justifyContent="center"
              >
                {isSelected && <Feather name="check" size={14} color="#fff" />}
              </Box>
            </HStack>
          </TouchableOpacity>
        );
      })}
    </Box>
  );
};

export default ParticipantSelector;
