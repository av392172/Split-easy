import React, { useMemo } from 'react';
import { FlatList, TouchableOpacity } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { Box, Text, HStack, Heading, Avatar, AvatarImage, Divider } from '@gluestack-ui/themed';
import ScreenContainer from '../components/ScreenContainer';
import ExpenseItem from '../components/ExpenseItem';
import SettlementItem from '../components/SettlementItem';
import AppButton from '../components/AppButton';
import { friendService } from '../services/friendService';
import { useAuth } from '../context/AuthContext';

const FriendDetailScreen = ({ route, navigation }: any) => {
  const { friendId } = route.params;
  const { user: currentUser } = useAuth();

  const { data: friends } = useQuery({
    queryKey: ['friends'],
    queryFn: friendService.getFriends,
  });

  const { data: balanceData } = useQuery({
    queryKey: ['friendBalances', friendId],
    queryFn: () => friendService.getFriendBalances(friendId),
  });

  const friend = useMemo(
    () => friends?.find((f: any) => f.user.id === friendId),
    [friends, friendId]
  );

  const balance = friend?.balance || 0;

  const allItems = useMemo(() => {
    if (!balanceData) return [];
    const items: any[] = [];
    balanceData.expenses?.forEach((e: any) => items.push({ type: 'expense', data: e, date: e.date }));
    balanceData.settlements?.forEach((s: any) => items.push({ type: 'settlement', data: s, date: s.date }));
    items.sort((a: any, b: any) => new Date(b.date).getTime() - new Date(a.date).getTime());
    return items;
  }, [balanceData]);

  if (!friend) return null;

  const friendUser = friend.user;

  return (
    <ScreenContainer>
      <FlatList
        data={allItems}
        ListHeaderComponent={
          <Box>
            <Box p="$5" alignItems="center">
              <Avatar size="xl">
                <AvatarImage source={{ uri: friendUser.avatarUrl }} alt={friendUser.name} />
              </Avatar>
              <Heading size="xl" mt="$3">{friendUser.name}</Heading>
              {friendUser.email && <Text size="sm" color="$textLight500">{friendUser.email}</Text>}

              <Box mt="$3" px="$4" py="$2" borderRadius="$full" backgroundColor={balance >= 0 ? '#34C75915' : '#FF3B3015'}>
                <Text fontWeight="$bold" size="lg"
                  color={balance > 0 ? '$success600' : balance < 0 ? '$error600' : '$textLight500'}>
                  {balance > 0 ? `owes you $${balance.toFixed(2)}`
                    : balance < 0 ? `you owe $${Math.abs(balance).toFixed(2)}`
                    : 'settled up'}
                </Text>
              </Box>
            </Box>

            {balance !== 0 && (
              <HStack mx="$4" mb="$4" space="md">
                <Box flex={1}>
                  <AppButton title="Settle Up"
                    onPress={() => navigation.navigate('SettleUp', {
                      toUserId: friendId,
                      amount: Math.abs(balance),
                    })}
                    backgroundColor="$success600" />
                </Box>
              </HStack>
            )}

            <Divider />
            <Box px="$4" py="$3"><Text fontWeight="$bold">History</Text></Box>
          </Box>
        }
        renderItem={({ item }) => {
          if (item.type === 'expense') {
            return (
              <TouchableOpacity onPress={() => navigation.navigate('ExpenseDetail', { expenseId: item.data.id })} activeOpacity={0.7}>
                <ExpenseItem expense={item.data} />
              </TouchableOpacity>
            );
          }
          return <SettlementItem settlement={item.data} />;
        }}
        keyExtractor={(item) => `${item.type}-${item.data.id}`}
        ListEmptyComponent={
          <Box p="$8" alignItems="center">
            <Text color="$textLight500">No shared expenses yet</Text>
          </Box>
        }
      />
    </ScreenContainer>
  );
};

export default FriendDetailScreen;
