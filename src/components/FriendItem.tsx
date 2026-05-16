import React from 'react';
import { TouchableOpacity } from 'react-native';
import { HStack, VStack, Text, Avatar, AvatarImage } from '@gluestack-ui/themed';
import { Friend } from '../types';

type FriendItemProps = {
  friend: Friend;
  onPress?: () => void;
};

const FriendItem = ({ friend, onPress }: FriendItemProps) => {
  const { user, balance } = friend;
  const absBalance = Math.abs(balance);

  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.7}>
      <HStack
        alignItems="center"
        justifyContent="space-between"
        p="$4"
        borderBottomWidth="$1"
        borderBottomColor="$borderLight200"
      >
        <HStack alignItems="center" space="md">
          <Avatar size="md">
            <AvatarImage source={{ uri: user.avatarUrl }} alt={user.name} />
          </Avatar>
          <VStack>
            <Text fontWeight="$medium">{user.name}</Text>
            {balance !== 0 && (
              <Text size="sm" color={balance > 0 ? '$success600' : '$error600'}>
                {balance > 0
                  ? `owes you $${absBalance.toFixed(2)}`
                  : `you owe $${absBalance.toFixed(2)}`}
              </Text>
            )}
            {balance === 0 && (
              <Text size="sm" color="$textLight500">
                settled up
              </Text>
            )}
          </VStack>
        </HStack>
        <Text
          fontWeight="$bold"
          color={balance > 0 ? '$success600' : balance < 0 ? '$error600' : '$textLight500'}
        >
          {balance > 0 ? '+' : ''}
          {balance !== 0 ? `$${balance.toFixed(2)}` : '$0.00'}
        </Text>
      </HStack>
    </TouchableOpacity>
  );
};

export default React.memo(FriendItem);
