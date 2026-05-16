import React, { useMemo } from 'react';
import { ScrollView, TouchableOpacity } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { Box, Text, HStack, VStack, Heading, Avatar, AvatarImage, Divider } from '@gluestack-ui/themed';
import { Feather } from '@expo/vector-icons';
import ScreenContainer from '../components/ScreenContainer';
import AppButton from '../components/AppButton';
import { expenseService } from '../services/expenseService';
import { friendService } from '../services/friendService';
import { useAuth } from '../context/AuthContext';
import { CATEGORY_CONFIG, ExpenseCategory } from '../types';

const ProfileScreen = ({ navigation }: any) => {
  const { user: currentUser, logout } = useAuth();

  const { data: expenses } = useQuery({
    queryKey: ['expenses'],
    queryFn: () => expenseService.getExpenses(),
  });

  const { data: friends } = useQuery({
    queryKey: ['friends'],
    queryFn: friendService.getFriends,
  });

  const stats = useMemo(() => {
    if (!expenses) return { totalSpent: 0, totalExpenses: 0, categoryBreakdown: [] as { category: ExpenseCategory; amount: number }[] };

    let totalSpent = 0;
    const categoryTotals: Record<string, number> = {};

    expenses.forEach((e: any) => {
      const myParticipation = e.participants?.find((p: any) => p.id === currentUser?.id);
      const myShare = myParticipation?.splitAmount || e.amount / (e.participants?.length || 1);
      totalSpent += myShare;
      const cat = (e.category || 'GENERAL').toLowerCase();
      categoryTotals[cat] = (categoryTotals[cat] || 0) + myShare;
    });

    const categoryBreakdown = Object.entries(categoryTotals)
      .map(([category, amount]) => ({ category: category as ExpenseCategory, amount }))
      .sort((a, b) => b.amount - a.amount);

    return { totalSpent, totalExpenses: expenses.length, categoryBreakdown };
  }, [expenses, currentUser]);

  const balanceSummary = useMemo(() => {
    if (!friends) return { totalOwed: 0, totalOwing: 0 };
    let totalOwed = 0;
    let totalOwing = 0;
    friends.forEach((f: any) => {
      if (f.balance > 0) totalOwed += f.balance;
      else totalOwing += Math.abs(f.balance);
    });
    return { totalOwed, totalOwing };
  }, [friends]);

  if (!currentUser) return null;

  return (
    <ScreenContainer>
      <ScrollView>
        <Box alignItems="center" p="$6">
          <Avatar size="xl">
            <AvatarImage source={{ uri: currentUser.avatarUrl }} alt={currentUser.name} />
          </Avatar>
          <Heading size="xl" mt="$3">{currentUser.name}</Heading>
          <Text size="sm" color="$textLight500">{currentUser.email}</Text>
        </Box>

        <HStack mx="$4" mb="$4" space="md">
          <Box flex={1} p="$4" borderRadius="$lg" backgroundColor="#34C75915" alignItems="center">
            <Text size="xs" color="$textLight500">You are owed</Text>
            <Text fontWeight="$bold" size="xl" color="$success600">${balanceSummary.totalOwed.toFixed(2)}</Text>
          </Box>
          <Box flex={1} p="$4" borderRadius="$lg" backgroundColor="#FF3B3015" alignItems="center">
            <Text size="xs" color="$textLight500">You owe</Text>
            <Text fontWeight="$bold" size="xl" color="$error600">${balanceSummary.totalOwing.toFixed(2)}</Text>
          </Box>
        </HStack>

        <Box mx="$4" mb="$4">
          <Text fontWeight="$bold" mb="$3">Your Statistics</Text>
          <HStack space="md">
            <Box flex={1} p="$3" borderRadius="$lg" backgroundColor="$backgroundLight50" alignItems="center">
              <Feather name="dollar-sign" size={20} color="#007AFF" />
              <Text fontWeight="$bold" mt="$1">${stats.totalSpent.toFixed(0)}</Text>
              <Text size="2xs" color="$textLight500">Total Spent</Text>
            </Box>
            <Box flex={1} p="$3" borderRadius="$lg" backgroundColor="$backgroundLight50" alignItems="center">
              <Feather name="file-text" size={20} color="#FF9500" />
              <Text fontWeight="$bold" mt="$1">{stats.totalExpenses}</Text>
              <Text size="2xs" color="$textLight500">Expenses</Text>
            </Box>
            <Box flex={1} p="$3" borderRadius="$lg" backgroundColor="$backgroundLight50" alignItems="center">
              <Feather name="users" size={20} color="#34C759" />
              <Text fontWeight="$bold" mt="$1">{friends?.length || 0}</Text>
              <Text size="2xs" color="$textLight500">Friends</Text>
            </Box>
          </HStack>
        </Box>

        {stats.categoryBreakdown.length > 0 && (
          <Box mx="$4" mb="$4">
            <Text fontWeight="$bold" mb="$3">Spending by Category</Text>
            <Box borderRadius="$lg" backgroundColor="$backgroundLight50" overflow="hidden">
              {stats.categoryBreakdown.slice(0, 5).map(({ category, amount }) => {
                const config = CATEGORY_CONFIG[category] || CATEGORY_CONFIG.general;
                const percentage = stats.totalSpent > 0 ? (amount / stats.totalSpent) * 100 : 0;
                return (
                  <HStack key={category} alignItems="center" p="$3" space="md">
                    <Box width={32} height={32} borderRadius="$full" backgroundColor={config.color + '20'} alignItems="center" justifyContent="center">
                      <Feather name={config.icon as any} size={16} color={config.color} />
                    </Box>
                    <VStack flex={1}>
                      <HStack justifyContent="space-between">
                        <Text size="sm">{config.label}</Text>
                        <Text size="sm" fontWeight="$medium">${amount.toFixed(2)}</Text>
                      </HStack>
                      <Box mt="$1" height={4} borderRadius="$full" backgroundColor="$backgroundLight200">
                        <Box height={4} borderRadius="$full" backgroundColor={config.color} width={`${percentage}%`} />
                      </Box>
                    </VStack>
                  </HStack>
                );
              })}
            </Box>
          </Box>
        )}

        <Divider mx="$4" mb="$4" />

        <Box mx="$4" mb="$4">
          <TouchableOpacity onPress={() => navigation.navigate('Settings')} activeOpacity={0.7}>
            <HStack alignItems="center" p="$3" space="md">
              <Box width={32} height={32} borderRadius="$lg" backgroundColor="#8E8E9320" alignItems="center" justifyContent="center">
                <Feather name="settings" size={18} color="#8E8E93" />
              </Box>
              <Text flex={1}>Settings</Text>
              <Feather name="chevron-right" size={18} color="#C7C7CC" />
            </HStack>
          </TouchableOpacity>
        </Box>

        <Box mx="$4" mb="$8">
          <AppButton title="Log Out" onPress={logout} backgroundColor="$error600" />
        </Box>
      </ScrollView>
    </ScreenContainer>
  );
};

export default ProfileScreen;
