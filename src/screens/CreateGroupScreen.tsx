import React, { useState, useMemo } from 'react';
import { ScrollView, TouchableOpacity, Alert } from 'react-native';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Box, Text, HStack, VStack, Input, InputField, Heading } from '@gluestack-ui/themed';
import { Feather } from '@expo/vector-icons';
import ScreenContainer from '../components/ScreenContainer';
import ParticipantSelector from '../components/ParticipantSelector';
import AppButton from '../components/AppButton';
import { groupService } from '../services/groupService';
import { friendService } from '../services/friendService';
import { useAuth } from '../context/AuthContext';
import { Group, GROUP_TYPE_CONFIG, User } from '../types';

const groupTypes: Group['type'][] = ['trip', 'home', 'couple', 'other'];

const CreateGroupScreen = ({ navigation }: any) => {
  const queryClient = useQueryClient();
  const { user: currentUser } = useAuth();

  const { data: friends } = useQuery({
    queryKey: ['friends'],
    queryFn: friendService.getFriends,
  });

  const [name, setName] = useState('');
  const [groupType, setGroupType] = useState<Group['type']>('other');
  const [selectedMembers, setSelectedMembers] = useState<string[]>(currentUser ? [currentUser.id] : []);
  const [simplifyDebts, setSimplifyDebts] = useState(true);

  const availableUsers: User[] = useMemo(() => {
    const users: User[] = currentUser
      ? [{ id: currentUser.id, name: 'You', avatarUrl: currentUser.avatarUrl }]
      : [];
    friends?.forEach((f: any) => {
      if (!users.find((u) => u.id === f.user.id)) users.push(f.user);
    });
    return users;
  }, [friends, currentUser]);

  const toggleMember = (userId: string) => {
    if (userId === currentUser?.id) return;
    setSelectedMembers((prev) =>
      prev.includes(userId) ? prev.filter((id) => id !== userId) : [...prev, userId]
    );
  };

  const handleCreate = async () => {
    if (!name.trim()) { Alert.alert('Error', 'Please enter a group name.'); return; }
    if (selectedMembers.length < 2) { Alert.alert('Error', 'Please add at least one other member.'); return; }

    try {
      await groupService.createGroup({
        name: name.trim(),
        type: groupType.toUpperCase(),
        simplifyDebts,
        memberIds: selectedMembers,
      });

      queryClient.invalidateQueries({ queryKey: ['groups'] });
      navigation.goBack();
    } catch (err: any) {
      Alert.alert('Error', err.message || 'Failed to create group');
    }
  };

  return (
    <ScreenContainer>
      <ScrollView>
        <Box p="$5">
          <Heading size="lg" mb="$5">Create Group</Heading>

          <Text size="sm" color="$textLight500" mb="$2">Group Name</Text>
          <Box mb="$5">
            <Input size="lg" borderRadius="$lg">
              <InputField value={name} onChangeText={setName} placeholder="e.g., Trip to Paris" />
            </Input>
          </Box>

          <Text size="sm" color="$textLight500" mb="$2">Group Type</Text>
          <HStack space="sm" mb="$5">
            {groupTypes.map((type) => {
              const config = GROUP_TYPE_CONFIG[type];
              const isSelected = groupType === type;
              return (
                <TouchableOpacity key={type} onPress={() => setGroupType(type)} style={{ flex: 1 }} activeOpacity={0.7}>
                  <Box p="$3" borderRadius="$lg" borderWidth={2}
                    borderColor={isSelected ? '$secondary600' : '$borderLight200'}
                    backgroundColor={isSelected ? '$secondary600' + '15' : 'transparent'} alignItems="center">
                    <Feather name={config.icon as any} size={20} color={isSelected ? '#00A6FF' : '#8E8E93'} />
                    <Text size="xs" mt="$1" color={isSelected ? '$secondary600' : '$textLight500'}>{config.label}</Text>
                  </Box>
                </TouchableOpacity>
              );
            })}
          </HStack>

          <Text size="sm" color="$textLight500" mb="$2">Members</Text>
          <Box mb="$5" borderRadius="$lg" borderWidth={1} borderColor="$borderLight200" overflow="hidden">
            <ParticipantSelector users={availableUsers} selected={selectedMembers} onToggle={toggleMember} />
          </Box>

          <TouchableOpacity onPress={() => setSimplifyDebts(!simplifyDebts)} activeOpacity={0.7}>
            <HStack alignItems="center" justifyContent="space-between" p="$4" borderRadius="$lg" backgroundColor="$backgroundLight50" mb="$6">
              <VStack>
                <Text fontWeight="$medium">Simplify debts</Text>
                <Text size="xs" color="$textLight500">Minimize the number of payments between members</Text>
              </VStack>
              <Box width={24} height={24} borderRadius="$full" borderWidth={2}
                borderColor={simplifyDebts ? '$secondary600' : '$borderLight300'}
                backgroundColor={simplifyDebts ? '$secondary600' : 'transparent'} alignItems="center" justifyContent="center">
                {simplifyDebts && <Feather name="check" size={14} color="#fff" />}
              </Box>
            </HStack>
          </TouchableOpacity>

          <AppButton title="Create Group" onPress={handleCreate} size="lg" />
        </Box>
      </ScrollView>
    </ScreenContainer>
  );
};

export default CreateGroupScreen;
