import React from 'react';
import { TouchableOpacity } from 'react-native';
import { HStack, VStack, Text, Avatar, AvatarImage, Box } from '@gluestack-ui/themed';
import { Feather } from '@expo/vector-icons';
import { DebtSimplification } from '../types';

type DebtItemProps = {
  debt: DebtSimplification;
  onSettle?: () => void;
};

const DebtItem = ({ debt, onSettle }: DebtItemProps) => {
  const { from, to, amount } = debt;

  return (
    <HStack
      alignItems="center"
      p="$4"
      borderBottomWidth="$1"
      borderBottomColor="$borderLight200"
    >
      <HStack alignItems="center" space="sm" flex={1}>
        <Avatar size="sm">
          <AvatarImage source={{ uri: from.avatarUrl }} alt={from.name} />
        </Avatar>
        <VStack flex={1}>
          <HStack alignItems="center" space="xs">
            <Text size="sm" fontWeight="$medium">{from.name}</Text>
            <Feather name="arrow-right" size={14} color="#8E8E93" />
            <Text size="sm" fontWeight="$medium">{to.name}</Text>
          </HStack>
          <Text size="lg" fontWeight="$bold" color="$error600">
            ${amount.toFixed(2)}
          </Text>
        </VStack>
      </HStack>
      {onSettle && (
        <TouchableOpacity onPress={onSettle} activeOpacity={0.7}>
          <Box
            px="$3"
            py="$2"
            borderRadius="$lg"
            backgroundColor="$secondary600"
          >
            <Text color="$white" size="sm" fontWeight="$medium">
              Settle
            </Text>
          </Box>
        </TouchableOpacity>
      )}
    </HStack>
  );
};

export default React.memo(DebtItem);
