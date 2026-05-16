import React, { useState, useEffect } from 'react';
import { ScrollView, TouchableOpacity, Alert } from 'react-native';
import { useQueryClient, useQuery } from '@tanstack/react-query';
import { Box, Text, HStack, Input, InputField, Heading } from '@gluestack-ui/themed';
import { Feather } from '@expo/vector-icons';
import ScreenContainer from '../components/ScreenContainer';
import AppButton from '../components/AppButton';
import CategoryPicker from '../components/CategoryPicker';
import SplitTypeSelector from '../components/SplitTypeSelector';
import ParticipantSelector from '../components/ParticipantSelector';
import { expenseService } from '../services/expenseService';
import { groupService } from '../services/groupService';
import { friendService } from '../services/friendService';
import { useAuth } from '../context/AuthContext';
import { ExpenseCategory, SplitType, User } from '../types';

const AddExpenseScreen = ({ route, navigation }: any) => {
  const { groupId: preselectedGroupId } = route?.params || {};
  const queryClient = useQueryClient();
  const { user: currentUser } = useAuth();

  const { data: groups } = useQuery({
    queryKey: ['groups'],
    queryFn: groupService.getGroups,
  });

  const { data: friends } = useQuery({
    queryKey: ['friends'],
    queryFn: friendService.getFriends,
  });

  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState<ExpenseCategory>('general');
  const [splitType, setSplitType] = useState<SplitType>('equal');
  const [selectedGroupId, setSelectedGroupId] = useState<string | undefined>(preselectedGroupId);
  const [paidById, setPaidById] = useState(currentUser?.id || '');
  const [selectedParticipants, setSelectedParticipants] = useState<string[]>([]);
  const [notes, setNotes] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);

  // Build available users list from group members or friends
  const availableUsers: User[] = React.useMemo(() => {
    if (selectedGroupId && groups) {
      const group = groups.find((g: any) => g.id === selectedGroupId);
      return group?.members || [];
    }
    const users: User[] = currentUser ? [{ id: currentUser.id, name: 'You', avatarUrl: currentUser.avatarUrl }] : [];
    friends?.forEach((f: any) => {
      if (!users.find((u) => u.id === f.user.id)) {
        users.push(f.user);
      }
    });
    return users;
  }, [selectedGroupId, groups, friends, currentUser]);

  // Update participants when group changes
  useEffect(() => {
    setSelectedParticipants(availableUsers.map((u) => u.id));
  }, [selectedGroupId, availableUsers.length]);

  const toggleParticipant = (userId: string) => {
    setSelectedParticipants((prev) =>
      prev.includes(userId) ? prev.filter((id) => id !== userId) : [...prev, userId]
    );
  };

  const handleSubmit = async () => {
    if (!description.trim()) {
      Alert.alert('Error', 'Please enter a description.');
      return;
    }
    const parsedAmount = parseFloat(amount);
    if (isNaN(parsedAmount) || parsedAmount <= 0) {
      Alert.alert('Error', 'Please enter a valid amount.');
      return;
    }
    if (selectedParticipants.length === 0) {
      Alert.alert('Error', 'Please select at least one participant.');
      return;
    }

    try {
      await expenseService.createExpense({
        title: description.trim(),
        amount: parsedAmount,
        category: category.toUpperCase(),
        splitType: splitType.toUpperCase(),
        date: new Date(date).toISOString(),
        groupId: selectedGroupId,
        participantIds: selectedParticipants,
        notes: notes.trim() || undefined,
      });

      queryClient.invalidateQueries({ queryKey: ['expenses'] });
      queryClient.invalidateQueries({ queryKey: ['friends'] });
      navigation.goBack();
    } catch (err: any) {
      Alert.alert('Error', err.message || 'Failed to create expense');
    }
  };

  return (
    <ScreenContainer>
      <ScrollView>
        <Box p="$5">
          <Heading size="lg" mb="$5">Add Expense</Heading>

          {/* Amount */}
          <Box alignItems="center" mb="$5">
            <Input size="xl" borderWidth={0} width="$full" justifyContent="center">
              <HStack alignItems="center">
                <Text size="4xl" fontWeight="$bold" color="$textLight400">$</Text>
              </HStack>
              <InputField
                value={amount}
                onChangeText={setAmount}
                placeholder="0.00"
                keyboardType="decimal-pad"
                fontSize={48}
                fontWeight="$bold"
                textAlign="center"
              />
            </Input>
          </Box>

          {/* Description */}
          <Text size="sm" color="$textLight500" mb="$1">Description</Text>
          <Box mb="$4">
            <Input borderRadius="$lg">
              <InputField value={description} onChangeText={setDescription} placeholder="What was this for?" />
            </Input>
          </Box>

          {/* Category */}
          <Text size="sm" color="$textLight500" mb="$1">Category</Text>
          <Box mb="$4">
            <CategoryPicker selected={category} onSelect={setCategory} />
          </Box>

          {/* Group selection */}
          <Text size="sm" color="$textLight500" mb="$1">Group (optional)</Text>
          <Box mb="$4">
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              <HStack space="sm">
                <TouchableOpacity onPress={() => setSelectedGroupId(undefined)} activeOpacity={0.7}>
                  <Box px="$3" py="$2" borderRadius="$full" borderWidth={1}
                    borderColor={!selectedGroupId ? '$secondary600' : '$borderLight200'}
                    backgroundColor={!selectedGroupId ? '$secondary600' + '15' : 'transparent'}>
                    <Text size="sm" color={!selectedGroupId ? '$secondary600' : '$textLight500'}>No group</Text>
                  </Box>
                </TouchableOpacity>
                {groups?.map((group: any) => (
                  <TouchableOpacity key={group.id} onPress={() => setSelectedGroupId(group.id)} activeOpacity={0.7}>
                    <Box px="$3" py="$2" borderRadius="$full" borderWidth={1}
                      borderColor={selectedGroupId === group.id ? '$secondary600' : '$borderLight200'}
                      backgroundColor={selectedGroupId === group.id ? '$secondary600' + '15' : 'transparent'}>
                      <Text size="sm" color={selectedGroupId === group.id ? '$secondary600' : '$textLight500'}>{group.name}</Text>
                    </Box>
                  </TouchableOpacity>
                ))}
              </HStack>
            </ScrollView>
          </Box>

          {/* Paid by */}
          <Text size="sm" color="$textLight500" mb="$1">Paid by</Text>
          <Box mb="$4">
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              <HStack space="sm">
                {availableUsers.map((user) => (
                  <TouchableOpacity key={user.id} onPress={() => setPaidById(user.id)} activeOpacity={0.7}>
                    <Box px="$3" py="$2" borderRadius="$full" borderWidth={1}
                      borderColor={paidById === user.id ? '$secondary600' : '$borderLight200'}
                      backgroundColor={paidById === user.id ? '$secondary600' + '15' : 'transparent'}>
                      <Text size="sm" color={paidById === user.id ? '$secondary600' : '$textLight500'}>
                        {user.id === currentUser?.id ? 'You' : user.name}
                      </Text>
                    </Box>
                  </TouchableOpacity>
                ))}
              </HStack>
            </ScrollView>
          </Box>

          {/* Split Type */}
          <Text size="sm" color="$textLight500" mb="$1">Split type</Text>
          <Box mb="$4">
            <SplitTypeSelector selected={splitType} onSelect={setSplitType} />
          </Box>

          {/* Participants */}
          <Text size="sm" color="$textLight500" mb="$1">Split between</Text>
          <Box mb="$4" borderRadius="$lg" borderWidth={1} borderColor="$borderLight200" overflow="hidden">
            <ParticipantSelector users={availableUsers} selected={selectedParticipants} onToggle={toggleParticipant} />
          </Box>

          {/* Split preview */}
          {amount && selectedParticipants.length > 0 && (
            <Box p="$3" borderRadius="$lg" backgroundColor="$backgroundLight50" mb="$4">
              <Text size="sm" color="$textLight500">
                ${(parseFloat(amount) / selectedParticipants.length).toFixed(2)} per person
              </Text>
            </Box>
          )}

          {/* Date */}
          <Text size="sm" color="$textLight500" mb="$1">Date</Text>
          <Box mb="$4">
            <Input borderRadius="$lg">
              <Box pl="$3"><Feather name="calendar" size={18} color="#8E8E93" /></Box>
              <InputField value={date} onChangeText={setDate} placeholder="YYYY-MM-DD" />
            </Input>
          </Box>

          {/* Notes */}
          <Text size="sm" color="$textLight500" mb="$1">Notes (optional)</Text>
          <Box mb="$6">
            <Input borderRadius="$lg">
              <InputField value={notes} onChangeText={setNotes} placeholder="Add notes..." multiline />
            </Input>
          </Box>

          <AppButton title="Add Expense" onPress={handleSubmit} size="lg" />
        </Box>
      </ScrollView>
    </ScreenContainer>
  );
};

export default AddExpenseScreen;
