import React, { useMemo, useState } from 'react';
import { FlatList, TouchableOpacity } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { Box, Fab, FabIcon, AddIcon, Text, HStack } from '@gluestack-ui/themed';
import { Feather } from '@expo/vector-icons';
import { expenseService } from '../services/expenseService';
import { settlementService } from '../services/settlementService';
import ScreenContainer from '../components/ScreenContainer';
import BalanceCard from '../components/BalanceCard';
import ExpenseItem from '../components/ExpenseItem';
import SettlementItem from '../components/SettlementItem';
import SearchBar from '../components/SearchBar';
import { useAuth } from '../context/AuthContext';

const HomeScreen = ({ navigation }: any) => {
  const [search, setSearch] = useState('');
  const { user } = useAuth();

  const { data: expenses, isLoading } = useQuery({
    queryKey: ['expenses'],
    queryFn: () => expenseService.getExpenses(),
  });

  const { data: settlements } = useQuery({
    queryKey: ['settlements'],
    queryFn: () => settlementService.getSettlements(),
  });

  const { totalBalance, youOwe, youAreOwed } = useMemo(() => {
    if (!expenses) return { totalBalance: 0, youOwe: 0, youAreOwed: 0 };
    let youOwe = 0;
    let youAreOwed = 0;

    expenses.forEach((expense: any) => {
      const isPayer = expense.paidBy?.id === user?.id;
      const myParticipation = expense.participants?.find((p: any) => p.id === user?.id);
      const myShare = myParticipation?.splitAmount || expense.amount / (expense.participants?.length || 1);

      if (isPayer) {
        youAreOwed += expense.amount - myShare;
      } else if (myParticipation) {
        youOwe += myShare;
      }
    });

    settlements?.forEach((settlement: any) => {
      if (settlement.to?.id === user?.id) youAreOwed -= settlement.amount;
      if (settlement.from?.id === user?.id) youOwe -= settlement.amount;
    });

    youOwe = Math.max(0, youOwe);
    youAreOwed = Math.max(0, youAreOwed);
    return { totalBalance: youAreOwed - youOwe, youOwe, youAreOwed };
  }, [expenses, settlements, user]);

  const allItems = useMemo(() => {
    const items: any[] = [];
    expenses?.forEach((e: any) => items.push({ type: 'expense', data: e, date: e.date }));
    settlements?.forEach((s: any) => items.push({ type: 'settlement', data: s, date: s.date }));
    items.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

    if (search) {
      const q = search.toLowerCase();
      return items.filter((item) => {
        if (item.type === 'expense') {
          return item.data.title?.toLowerCase().includes(q) || item.data.category?.toLowerCase().includes(q);
        }
        return item.data.from?.name?.toLowerCase().includes(q) || item.data.to?.name?.toLowerCase().includes(q);
      });
    }
    return items;
  }, [expenses, settlements, search]);

  return (
    <ScreenContainer>
      <FlatList
        data={allItems}
        ListHeaderComponent={
          <Box>
            <Box p="$4">
              <BalanceCard totalBalance={totalBalance} youOwe={youOwe} youAreOwed={youAreOwed} />
            </Box>
            <SearchBar value={search} onChangeText={setSearch} placeholder="Search expenses..." />
            <HStack mx="$4" mb="$2" space="md">
              <TouchableOpacity style={{ flex: 1 }} onPress={() => navigation.navigate('SettleUp')} activeOpacity={0.7}>
                <Box p="$3" borderRadius="$lg" backgroundColor="$success600" flexDirection="row" alignItems="center" justifyContent="center">
                  <Feather name="check-circle" size={16} color="#fff" />
                  <Text color="$white" size="sm" ml="$2" fontWeight="$medium">Settle Up</Text>
                </Box>
              </TouchableOpacity>
            </HStack>
            <HStack mx="$4" mb="$2" justifyContent="space-between" alignItems="center">
              <Text fontWeight="$bold" size="sm" color="$textLight500">RECENT ACTIVITY</Text>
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
        refreshing={isLoading}
        ListEmptyComponent={
          <Box p="$8" alignItems="center">
            <Text color="$textLight500">{search ? 'No results found' : 'No expenses yet'}</Text>
          </Box>
        }
      />
      <Fab size="lg" placement="bottom right" onPress={() => navigation.navigate('AddExpense')}>
        <FabIcon as={AddIcon} />
      </Fab>
    </ScreenContainer>
  );
};

export default HomeScreen;
