import React from 'react';
import { HStack, VStack, Text, Box } from '@gluestack-ui/themed';
import { Feather } from '@expo/vector-icons';
import { formatDate } from '../utils/formatDate';
import { useAuth } from '../context/AuthContext';

type SettlementItemProps = {
  settlement: any;
};

const SettlementItem = ({ settlement }: SettlementItemProps) => {
  const { user } = useAuth();
  const fromUser = settlement.from || settlement.fromUser;
  const toUser = settlement.to || settlement.toUser;
  const { amount, date, notes } = settlement;
  const isCurrentUserPayer = fromUser?.id === user?.id;
  const isCurrentUserReceiver = toUser?.id === user?.id;

  return (
    <HStack
      alignItems="center"
      justifyContent="space-between"
      p="$4"
      borderBottomWidth="$1"
      borderBottomColor="$borderLight200"
    >
      <HStack alignItems="center" space="md">
        <Box
          width={36}
          height={36}
          borderRadius="$full"
          backgroundColor="#34C75920"
          alignItems="center"
          justifyContent="center"
        >
          <Feather name="check-circle" size={20} color="#34C759" />
        </Box>
        <VStack>
          <Text fontWeight="$medium">
            {fromUser?.name || 'Unknown'} paid {toUser?.name || 'Unknown'}
          </Text>
          <Text size="xs" color="$textLight500">
            {formatDate(date)}
          </Text>
          {notes && (
            <Text size="xs" color="$textLight400" numberOfLines={1}>
              {notes}
            </Text>
          )}
        </VStack>
      </HStack>
      <Text
        fontWeight="$bold"
        color={isCurrentUserReceiver ? '$success600' : isCurrentUserPayer ? '$error600' : '$textLight500'}
      >
        ${amount.toFixed(2)}
      </Text>
    </HStack>
  );
};

export default React.memo(SettlementItem);
