import React from 'react';
import { ScrollView, Alert } from 'react-native';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Box, Text, HStack, VStack, Heading, Avatar, AvatarImage, Divider } from '@gluestack-ui/themed';
import ScreenContainer from '../components/ScreenContainer';
import CategoryIcon from '../components/CategoryIcon';
import AppButton from '../components/AppButton';
import { expenseService } from '../services/expenseService';
import { CATEGORY_CONFIG } from '../types';
import { formatDate } from '../utils/formatDate';
import { useAuth } from '../context/AuthContext';

const ExpenseDetailScreen = ({ route, navigation }: any) => {
  const { expenseId } = route.params;
  const queryClient = useQueryClient();
  const { user: currentUser } = useAuth();

  const { data: expense } = useQuery({
    queryKey: ['expense', expenseId],
    queryFn: () => expenseService.getExpenseById(expenseId),
  });

  const handleDelete = () => {
    Alert.alert('Delete Expense', 'Are you sure you want to delete this expense?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await expenseService.deleteExpense(expenseId);
            queryClient.invalidateQueries({ queryKey: ['expenses'] });
            queryClient.invalidateQueries({ queryKey: ['friends'] });
            navigation.goBack();
          } catch (err: any) {
            Alert.alert('Error', err.message || 'Failed to delete');
          }
        },
      },
    ]);
  };

  if (!expense) return null;

  const category = (expense.category || 'general').toLowerCase();
  const categoryConfig = CATEGORY_CONFIG[category as keyof typeof CATEGORY_CONFIG] || CATEGORY_CONFIG.general;
  const perPerson = expense.amount / (expense.participants?.length || 1);
  const isOwner = expense.paidBy?.id === currentUser?.id;

  return (
    <ScreenContainer>
      <ScrollView>
        <Box p="$5">
          <Box alignItems="center" mb="$6">
            <CategoryIcon category={category as any} size={32} />
            <Heading size="xl" mt="$3">{expense.title}</Heading>
            <Text size="sm" color="$textLight500" mt="$1">{categoryConfig.label}</Text>
            <Heading size="3xl" mt="$2" color="$secondary600">${expense.amount.toFixed(2)}</Heading>
            <Text size="sm" color="$textLight500" mt="$1">{formatDate(expense.date)}</Text>
          </Box>

          <Divider mb="$4" />

          <Box mb="$4">
            <Text size="sm" color="$textLight500" mb="$2">Paid by</Text>
            <HStack alignItems="center" space="md">
              <Avatar size="sm"><AvatarImage source={{ uri: expense.paidBy?.avatarUrl }} alt={expense.paidBy?.name} /></Avatar>
              <Text fontWeight="$medium">{expense.paidBy?.name}</Text>
              <Text color="$textLight500" ml="auto">${expense.amount.toFixed(2)}</Text>
            </HStack>
          </Box>

          <Divider mb="$4" />

          <Box mb="$4">
            <HStack justifyContent="space-between" mb="$2">
              <Text size="sm" color="$textLight500">Split equally</Text>
              <Text size="sm" color="$textLight500">${perPerson.toFixed(2)} / person</Text>
            </HStack>
            {expense.participants?.map((participant: any) => (
              <HStack key={participant.id} alignItems="center" space="md" py="$2" borderBottomWidth={1} borderBottomColor="$borderLight100">
                <Avatar size="sm"><AvatarImage source={{ uri: participant.avatarUrl }} alt={participant.name} /></Avatar>
                <Text flex={1}>{participant.name}</Text>
                <VStack alignItems="flex-end">
                  <Text size="sm">${(participant.splitAmount || perPerson).toFixed(2)}</Text>
                  {participant.id !== expense.paidBy?.id && (
                    <Text size="xs" color="$error600">owes {expense.paidBy?.id === currentUser?.id ? 'you' : expense.paidBy?.name}</Text>
                  )}
                  {participant.id === expense.paidBy?.id && <Text size="xs" color="$success600">paid</Text>}
                </VStack>
              </HStack>
            ))}
          </Box>

          {expense.notes && (
            <>
              <Divider mb="$4" />
              <Box mb="$4">
                <Text size="sm" color="$textLight500" mb="$2">Notes</Text>
                <Box p="$3" borderRadius="$lg" backgroundColor="$backgroundLight50">
                  <Text>{expense.notes}</Text>
                </Box>
              </Box>
            </>
          )}

          {expense.group && (
            <>
              <Divider mb="$4" />
              <Box mb="$4">
                <Text size="sm" color="$textLight500" mb="$1">Group</Text>
                <Text fontWeight="$medium">{expense.group.name}</Text>
              </Box>
            </>
          )}

          <Divider mb="$4" />
          <Box mb="$6">
            <HStack justifyContent="space-between" mb="$1">
              <Text size="xs" color="$textLight400">Created</Text>
              <Text size="xs" color="$textLight400">{formatDate(expense.createdAt)}</Text>
            </HStack>
            <HStack justifyContent="space-between">
              <Text size="xs" color="$textLight400">Updated</Text>
              <Text size="xs" color="$textLight400">{formatDate(expense.updatedAt)}</Text>
            </HStack>
          </Box>

          {isOwner && (
            <HStack space="md">
              <Box flex={1}>
                <AppButton title="Edit" onPress={() => navigation.navigate('EditExpense', { expenseId })} variant="outline" />
              </Box>
              <Box flex={1}>
                <AppButton title="Delete" onPress={handleDelete} backgroundColor="$error600" />
              </Box>
            </HStack>
          )}
        </Box>
      </ScrollView>
    </ScreenContainer>
  );
};

export default ExpenseDetailScreen;
