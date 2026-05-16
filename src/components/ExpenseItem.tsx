import React from 'react';
import { Text, HStack, VStack } from '@gluestack-ui/themed';
import AvatarStack from './AvatarStack';
import CategoryIcon from './CategoryIcon';
import { formatDate } from '../utils/formatDate';
import { useAuth } from '../context/AuthContext';

type ExpenseItemProps = {
  expense: any;
};

const ExpenseItem = ({ expense }: ExpenseItemProps) => {
  const { user } = useAuth();
  const { title, amount, paidBy, participants, date } = expense;
  const category = (expense.category || 'general').toLowerCase();
  const perPerson = amount / (participants?.length || 1);
  const isPayer = paidBy?.id === user?.id;

  return (
    <HStack
      alignItems="center"
      justifyContent="space-between"
      p="$4"
      borderBottomWidth="$1"
      borderBottomColor="$borderLight200"
    >
      <HStack alignItems="center" space="md" flex={1}>
        <CategoryIcon category={category as any} size={18} />
        <VStack flex={1}>
          <Text fontWeight="$medium">{title}</Text>
          <Text size="sm" color="$textLight500">
            {paidBy?.name || 'Unknown'} paid ${amount.toFixed(2)}
          </Text>
          <Text size="xs" color="$textLight400">
            {formatDate(date)}
          </Text>
        </VStack>
      </HStack>
      <VStack alignItems="flex-end" ml="$2">
        {participants && <AvatarStack users={participants} />}
        <Text
          size="sm"
          color={isPayer ? '$success600' : '$error600'}
        >
          {isPayer
            ? `you lent $${(amount - perPerson).toFixed(2)}`
            : `you owe $${perPerson.toFixed(2)}`}
        </Text>
      </VStack>
    </HStack>
  );
};

export default React.memo(ExpenseItem);
