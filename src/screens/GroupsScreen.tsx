import React, { useState, useMemo } from 'react';
import { FlatList, TouchableOpacity } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { Box, Text, HStack, Fab, FabIcon, AddIcon } from '@gluestack-ui/themed';
import { Feather } from '@expo/vector-icons';
import { groupService } from '../services/groupService';
import ScreenContainer from '../components/ScreenContainer';
import AppCard from '../components/AppCard';
import AvatarStack from '../components/AvatarStack';
import SearchBar from '../components/SearchBar';
import { Group, GROUP_TYPE_CONFIG } from '../types';

const GroupsScreen = ({ navigation }: any) => {
  const [search, setSearch] = useState('');

  const { data: groups, isLoading } = useQuery({
    queryKey: ['groups'],
    queryFn: groupService.getGroups,
  });

  const filteredGroups = useMemo(() => {
    if (!groups) return [];
    if (!search) return groups;
    return groups.filter((g: any) =>
      g.name.toLowerCase().includes(search.toLowerCase())
    );
  }, [groups, search]);

  return (
    <ScreenContainer>
      <SearchBar value={search} onChangeText={setSearch} placeholder="Search groups..." />

      <FlatList<Group>
        data={filteredGroups}
        renderItem={({ item }) => {
          const typeConfig = GROUP_TYPE_CONFIG[item.type];
          return (
            <TouchableOpacity
              onPress={() => navigation.navigate('GroupDetail', { groupId: item.id })}
              activeOpacity={0.7}
            >
              <AppCard mx="$4" my="$2">
                <HStack alignItems="center" space="md">
                  <Box
                    width={40}
                    height={40}
                    borderRadius="$full"
                    backgroundColor="$secondary600"
                    alignItems="center"
                    justifyContent="center"
                  >
                    <Feather name={typeConfig.icon as any} size={20} color="#fff" />
                  </Box>
                  <Box flex={1}>
                    <Text fontWeight="$bold">{item.name}</Text>
                    <Text size="xs" color="$textLight500">
                      {item.members.length} members
                    </Text>
                  </Box>
                  <AvatarStack users={item.members} />
                </HStack>
              </AppCard>
            </TouchableOpacity>
          );
        }}
        keyExtractor={(item) => item.id}
        refreshing={isLoading}
        ListEmptyComponent={
          <Box p="$8" alignItems="center">
            <Feather name="users" size={48} color="#C7C7CC" />
            <Text color="$textLight500" mt="$3">
              {search ? 'No groups found' : 'No groups yet'}
            </Text>
            {!search && (
              <Text size="sm" color="$textLight400" mt="$1">
                Create a group to start splitting expenses
              </Text>
            )}
          </Box>
        }
      />
      <Fab
        size="lg"
        placement="bottom right"
        onPress={() => navigation.navigate('CreateGroup')}
      >
        <FabIcon as={AddIcon} />
      </Fab>
    </ScreenContainer>
  );
};

export default GroupsScreen;
