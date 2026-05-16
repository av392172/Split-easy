import React, { useState, useMemo } from 'react';
import { FlatList, TouchableOpacity } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { Box, Text, HStack } from '@gluestack-ui/themed';
import { expenseService } from '../services/expenseService';
import { settlementService } from '../services/settlementService';
import ScreenContainer from '../components/ScreenContainer';
import ExpenseItem from '../components/ExpenseItem';
import SettlementItem from '../components/SettlementItem';
import SearchBar from '../components/SearchBar';
import { Expense, Settlement, ExpenseCategory } from '../types';

const FILTERS = [
  { key: 'all', label: 'All' },
  { key: 'expenses', label: 'Expenses' },
  { key: 'settlements', label: 'Settlements' },
] as const;

const CATEGORY_FILTERS: { key: ExpenseCategory | 'all'; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'food', label: 'Food' },
  { key: 'transport', label: 'Transport' },
  { key: 'housing', label: 'Housing' },
  { key: 'entertainment', label: 'Fun' },
  { key: 'utilities', label: 'Utilities' },
  { key: 'travel', label: 'Travel' },
  { key: 'groceries', label: 'Groceries' },
  { key: 'shopping', label: 'Shopping' },
];

type FilterType = typeof FILTERS[number]['key'];

const ActivityScreen = ({ navigation }: any) => {
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<FilterType>('all');
  const [categoryFilter, setCategoryFilter] = useState<ExpenseCategory | 'all'>('all');

  const { data: expenses, isLoading: loadingExpenses } = useQuery({
    queryKey: ['expenses'],
    queryFn: () => expenseService.getExpenses(),
  });

  const { data: settlements, isLoading: loadingSettlements } = useQuery({
    queryKey: ['settlements'],
    queryFn: () => settlementService.getSettlements(),
  });

  const allItems = useMemo(() => {
    const items: { type: 'expense' | 'settlement'; data: Expense | Settlement; date: string }[] = [];

    if (filter !== 'settlements') {
      expenses?.forEach((e: any) => {
        if (categoryFilter !== 'all' && e.category !== categoryFilter) return;
        items.push({ type: 'expense', data: e, date: e.date });
      });
    }
    if (filter !== 'expenses') {
      settlements?.forEach((s: any) => items.push({ type: 'settlement', data: s, date: s.date }));
    }

    items.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

    if (search) {
      const q = search.toLowerCase();
      return items.filter((item) => {
        if (item.type === 'expense') {
          const e = item.data as Expense;
          return (
            e.title.toLowerCase().includes(q) ||
            e.paidBy.name.toLowerCase().includes(q) ||
            e.notes?.toLowerCase().includes(q)
          );
        }
        const s = item.data as Settlement;
        return s.fromUser.name.toLowerCase().includes(q) || s.toUser.name.toLowerCase().includes(q);
      });
    }
    return items;
  }, [expenses, settlements, search, filter, categoryFilter]);

  const totalAmount = useMemo(() => {
    return allItems
      .filter((i) => i.type === 'expense')
      .reduce((sum, i) => sum + (i.data as Expense).amount, 0);
  }, [allItems]);

  return (
    <ScreenContainer>
      <FlatList
        data={allItems}
        ListHeaderComponent={
          <Box>
            <SearchBar value={search} onChangeText={setSearch} placeholder="Search activity..." />

            {/* Type Filter */}
            <HStack mx="$4" mb="$2" space="sm">
              {FILTERS.map((f) => (
                <TouchableOpacity
                  key={f.key}
                  onPress={() => setFilter(f.key)}
                  activeOpacity={0.7}
                >
                  <Box
                    px="$3"
                    py="$1.5"
                    borderRadius="$full"
                    backgroundColor={filter === f.key ? '$secondary600' : '$backgroundLight100'}
                  >
                    <Text
                      size="sm"
                      color={filter === f.key ? '$white' : '$textLight500'}
                      fontWeight={filter === f.key ? '$bold' : '$normal'}
                    >
                      {f.label}
                    </Text>
                  </Box>
                </TouchableOpacity>
              ))}
            </HStack>

            {/* Category Filter */}
            {filter !== 'settlements' && (
              <Box mx="$4" mb="$3">
                <FlatList
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  data={CATEGORY_FILTERS}
                  renderItem={({ item: cf }) => (
                    <TouchableOpacity
                      onPress={() => setCategoryFilter(cf.key)}
                      activeOpacity={0.7}
                    >
                      <Box
                        px="$2.5"
                        py="$1"
                        mr="$1.5"
                        borderRadius="$full"
                        borderWidth={1}
                        borderColor={categoryFilter === cf.key ? '$secondary600' : '$borderLight200'}
                        backgroundColor={categoryFilter === cf.key ? '$secondary600' + '15' : 'transparent'}
                      >
                        <Text
                          size="xs"
                          color={categoryFilter === cf.key ? '$secondary600' : '$textLight500'}
                        >
                          {cf.label}
                        </Text>
                      </Box>
                    </TouchableOpacity>
                  )}
                  keyExtractor={(item) => item.key}
                />
              </Box>
            )}

            {/* Summary */}
            <HStack mx="$4" mb="$2" justifyContent="space-between">
              <Text size="xs" color="$textLight500">
                {allItems.length} {allItems.length === 1 ? 'item' : 'items'}
              </Text>
              {totalAmount > 0 && (
                <Text size="xs" color="$textLight500">
                  Total: ${totalAmount.toFixed(2)}
                </Text>
              )}
            </HStack>
          </Box>
        }
        renderItem={({ item }) => {
          if (item.type === 'expense') {
            return (
              <TouchableOpacity
                onPress={() => navigation.navigate('ExpenseDetail', { expenseId: (item.data as Expense).id })}
                activeOpacity={0.7}
              >
                <ExpenseItem expense={item.data as Expense} />
              </TouchableOpacity>
            );
          }
          return <SettlementItem settlement={item.data as Settlement} />;
        }}
        keyExtractor={(item) => `${item.type}-${item.data.id}`}
        refreshing={loadingExpenses || loadingSettlements}
        ListEmptyComponent={
          <Box p="$8" alignItems="center">
            <Text color="$textLight500">
              {search || filter !== 'all' || categoryFilter !== 'all'
                ? 'No matching activity'
                : 'No activity yet'}
            </Text>
          </Box>
        }
      />
    </ScreenContainer>
  );
};

export default ActivityScreen;
