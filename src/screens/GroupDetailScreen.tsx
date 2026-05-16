import React, { useMemo } from 'react';
import { FlatList, TouchableOpacity, Alert } from 'react-native';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Box, Text, HStack, VStack, Heading, Avatar, AvatarImage } from '@gluestack-ui/themed';
import { Feather } from '@expo/vector-icons';
import ScreenContainer from '../components/ScreenContainer';
import ExpenseItem from '../components/ExpenseItem';
import SettlementItem from '../components/SettlementItem';
import { expenseService } from '../services/expenseService';
import { settlementService } from '../services/settlementService';
import { groupService } from '../services/groupService';

const GroupDetailScreen = ({ route, navigation }: any) => {
  const { groupId } = route.params;
  const queryClient = useQueryClient();

  const { data: group } = useQuery({
    queryKey: ['group', groupId],
    queryFn: () => groupService.getGroupById(groupId),
  });

  const { data: expenses } = useQuery({
    queryKey: ['groupExpenses', groupId],
    queryFn: () => expenseService.getExpensesByGroup(groupId),
  });

  const { data: settlements } = useQuery({
    queryKey: ['groupSettlements', groupId],
    queryFn: () => settlementService.getSettlementsByGroup(groupId),
  });

  const totalSpent = useMemo(() => {
    return expenses?.reduce((sum: number, e: any) => sum + e.amount, 0) || 0;
  }, [expenses]);

  const handleDeleteGroup = () => {
    Alert.alert('Delete Group', 'Are you sure you want to delete this group?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await groupService.deleteGroup(groupId);
            queryClient.invalidateQueries({ queryKey: ['groups'] });
            navigation.goBack();
          } catch (err: any) {
            Alert.alert('Error', err.message || 'Failed to delete group');
          }
        },
      },
    ]);
  };

  const allItems = useMemo(() => {
    const items: any[] = [];
    expenses?.forEach((e: any) => items.push({ type: 'expense', data: e, date: e.date }));
    settlements?.forEach((s: any) => items.push({ type: 'settlement', data: s, date: s.date }));
    items.sort((a: any, b: any) => new Date(b.date).getTime() - new Date(a.date).getTime());
    return items;
  }, [expenses, settlements]);

  if (!group) return null;

  return (
    <ScreenContainer>
      <FlatList
        data={allItems}
        ListHeaderComponent={
          <Box>
            <Box p="$4" alignItems="center">
              <Heading size="xl">{group.name}</Heading>
              <HStack mt="$2" space="sm">
                {group.members?.map((member: any) => (
                  <VStack key={member.id} alignItems="center">
                    <Avatar size="sm"><AvatarImage source={{ uri: member.avatarUrl }} alt={member.name} /></Avatar>
                    <Text size="2xs" mt="$1">{member.name}</Text>
                  </VStack>
                ))}
              </HStack>
            </Box>

            <HStack mx="$4" mb="$4" space="md">
              <Box flex={1} p="$3" borderRadius="$lg" backgroundColor="$backgroundLight50">
                <Text size="xs" color="$textLight500">Total Spent</Text>
                <Text fontWeight="$bold" size="lg">${totalSpent.toFixed(2)}</Text>
              </Box>
              <Box flex={1} p="$3" borderRadius="$lg" backgroundColor="$backgroundLight50">
                <Text size="xs" color="$textLight500">Expenses</Text>
                <Text fontWeight="$bold" size="lg">{expenses?.length || 0}</Text>
              </Box>
            </HStack>

            <HStack mx="$4" mb="$4" space="md">
              <TouchableOpacity style={{ flex: 1 }} onPress={() => navigation.navigate('AddExpense', { groupId })} activeOpacity={0.7}>
                <Box p="$3" borderRadius="$lg" backgroundColor="$secondary600" alignItems="center">
                  <Feather name="plus" size={18} color="#fff" />
                  <Text color="$white" size="sm" mt="$1">Add Expense</Text>
                </Box>
              </TouchableOpacity>
              <TouchableOpacity style={{ flex: 1 }} onPress={() => navigation.navigate('SettleUp', { groupId })} activeOpacity={0.7}>
                <Box p="$3" borderRadius="$lg" backgroundColor="$success600" alignItems="center">
                  <Feather name="check-circle" size={18} color="#fff" />
                  <Text color="$white" size="sm" mt="$1">Settle Up</Text>
                </Box>
              </TouchableOpacity>
            </HStack>

            <HStack mx="$4" mb="$2" justifyContent="space-between" alignItems="center">
              <Text fontWeight="$bold">Activity</Text>
              <TouchableOpacity onPress={handleDeleteGroup}>
                <Feather name="trash-2" size={18} color="#FF3B30" />
              </TouchableOpacity>
            </HStack>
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
          <Box p="$8" alignItems="center"><Text color="$textLight500">No activity yet</Text></Box>
        }
      />
    </ScreenContainer>
  );
};

export default GroupDetailScreen;
