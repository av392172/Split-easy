import React, { useState, useMemo } from 'react';
import { ScrollView, TouchableOpacity, Alert } from 'react-native';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Box, Text, HStack, VStack, Heading, Avatar, AvatarImage, Input, InputField } from '@gluestack-ui/themed';
import { Feather } from '@expo/vector-icons';
import ScreenContainer from '../components/ScreenContainer';
import AppButton from '../components/AppButton';
import { settlementService } from '../services/settlementService';
import { friendService } from '../services/friendService';
import { useAuth } from '../context/AuthContext';

const SettleUpScreen = ({ route, navigation }: any) => {
  const { toUserId, amount: suggestedAmount, groupId } = route.params || {};
  const queryClient = useQueryClient();
  const { user: currentUser } = useAuth();

  const { data: friends } = useQuery({
    queryKey: ['friends'],
    queryFn: friendService.getFriends,
  });

  const otherUsers = useMemo(() => friends?.map((f: any) => f.user) || [], [friends]);

  const [selectedUser, setSelectedUser] = useState<string | null>(toUserId || null);
  const [amount, setAmount] = useState(suggestedAmount?.toString() || '');
  const [notes, setNotes] = useState('');

  const selectedUserData = useMemo(
    () => otherUsers.find((u: any) => u.id === selectedUser),
    [selectedUser, otherUsers]
  );

  const handleSubmit = async () => {
    if (!selectedUser || !amount) {
      Alert.alert('Error', 'Please select a person and enter an amount.');
      return;
    }
    const parsedAmount = parseFloat(amount);
    if (isNaN(parsedAmount) || parsedAmount <= 0) {
      Alert.alert('Error', 'Please enter a valid amount.');
      return;
    }

    try {
      await settlementService.createSettlement({
        toId: selectedUser,
        amount: parsedAmount,
        date: new Date().toISOString(),
        groupId,
        notes: notes.trim() || undefined,
      });

      queryClient.invalidateQueries({ queryKey: ['settlements'] });
      queryClient.invalidateQueries({ queryKey: ['friends'] });

      Alert.alert('Success', 'Payment recorded successfully!', [
        { text: 'OK', onPress: () => navigation.goBack() },
      ]);
    } catch (err: any) {
      Alert.alert('Error', err.message || 'Failed to record payment');
    }
  };

  return (
    <ScreenContainer>
      <ScrollView>
        <Box p="$5">
          <Heading size="lg" mb="$4">Record a Payment</Heading>

          {/* Person Selection */}
          <Text size="sm" color="$textLight500" mb="$2">Who did you pay?</Text>
          <Box mb="$4">
            {otherUsers.map((user: any) => (
              <TouchableOpacity key={user.id} onPress={() => setSelectedUser(user.id)} activeOpacity={0.7}>
                <HStack
                  alignItems="center" space="md" p="$3" borderRadius="$lg" mb="$1"
                  backgroundColor={selectedUser === user.id ? '$secondary600' + '15' : 'transparent'}
                  borderWidth={1} borderColor={selectedUser === user.id ? '$secondary600' : '$borderLight200'}
                >
                  <Avatar size="sm"><AvatarImage source={{ uri: user.avatarUrl }} alt={user.name} /></Avatar>
                  <Text fontWeight={selectedUser === user.id ? '$bold' : '$normal'}>{user.name}</Text>
                  {selectedUser === user.id && (
                    <Box ml="auto"><Feather name="check" size={18} color="#00A6FF" /></Box>
                  )}
                </HStack>
              </TouchableOpacity>
            ))}
          </Box>

          {/* Amount */}
          <Text size="sm" color="$textLight500" mb="$2">Amount</Text>
          <Box mb="$4">
            <Input size="xl" borderRadius="$lg">
              <HStack alignItems="center" pl="$3">
                <Text size="xl" fontWeight="$bold" color="$textLight500">$</Text>
              </HStack>
              <InputField value={amount} onChangeText={setAmount} placeholder="0.00" keyboardType="decimal-pad" fontSize={24} fontWeight="$bold" />
            </Input>
          </Box>

          {/* Notes */}
          <Text size="sm" color="$textLight500" mb="$2">Notes (optional)</Text>
          <Box mb="$6">
            <Input borderRadius="$lg">
              <InputField value={notes} onChangeText={setNotes} placeholder="Add a note..." multiline />
            </Input>
          </Box>

          {/* Summary */}
          {selectedUserData && amount && (
            <Box p="$4" borderRadius="$lg" backgroundColor="$backgroundLight50" mb="$6">
              <HStack alignItems="center" justifyContent="center" space="md">
                <VStack alignItems="center">
                  <Avatar size="md"><AvatarImage source={{ uri: currentUser?.avatarUrl }} alt="you" /></Avatar>
                  <Text size="xs" mt="$1">You</Text>
                </VStack>
                <VStack alignItems="center">
                  <Feather name="arrow-right" size={24} color="#34C759" />
                  <Text fontWeight="$bold" color="$success600">${parseFloat(amount || '0').toFixed(2)}</Text>
                </VStack>
                <VStack alignItems="center">
                  <Avatar size="md"><AvatarImage source={{ uri: selectedUserData.avatarUrl }} alt={selectedUserData.name} /></Avatar>
                  <Text size="xs" mt="$1">{selectedUserData.name}</Text>
                </VStack>
              </HStack>
            </Box>
          )}

          <AppButton title="Record Payment" onPress={handleSubmit} size="lg" />
        </Box>
      </ScrollView>
    </ScreenContainer>
  );
};

export default SettleUpScreen;
