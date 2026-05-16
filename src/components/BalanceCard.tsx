import React from 'react';
import { Box, Text, Heading } from '@gluestack-ui/themed';
import AppCard from './AppCard';

type BalanceCardProps = {
  totalBalance: number;
  youOwe: number;
  youAreOwed: number;
};

const BalanceCard = ({
  totalBalance,
  youOwe,
  youAreOwed,
}: BalanceCardProps) => {
  return (
    <AppCard>
      <Box>
        <Text size="sm" color="$textLight500">
          Total Balance
        </Text>
        <Heading size="2xl" color={totalBalance >= 0 ? '$success600' : '$error600'}>
          ${totalBalance.toFixed(2)}
        </Heading>
      </Box>
      <Box flexDirection="row" justifyContent="space-between" mt="$4">
        <Box>
          <Text size="sm" color="$textLight500">
            You owe
          </Text>
          <Text color="$error600">${youOwe.toFixed(2)}</Text>
        </Box>
        <Box>
          <Text size="sm" color="$textLight500">
            You are owed
          </Text>
          <Text color="$success600">${youAreOwed.toFixed(2)}</Text>
        </Box>
      </Box>
    </AppCard>
  );
};

export default BalanceCard;
