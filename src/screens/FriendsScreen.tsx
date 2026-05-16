import React, { useState, useMemo } from 'react';
import { FlatList } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { Box, Text, HStack } from '@gluestack-ui/themed';
import ScreenContainer from '../components/ScreenContainer';
import SearchBar from '../components/SearchBar';
import FriendItem from '../components/FriendItem';
import { friendService } from '../services/friendService';
import { Friend } from '../types';

const FriendsScreen = ({ navigation }: any) => {
  const [search, setSearch] = useState('');

  const { data: friends, isLoading } = useQuery({
    queryKey: ['friends'],
    queryFn: friendService.getFriends,
  });

  const filteredFriends = useMemo(() => {
    if (!friends) return [];
    if (!search) return friends;
    return friends.filter((f: any) =>
      f.user.name.toLowerCase().includes(search.toLowerCase())
    );
  }, [friends, search]);

  const summary = useMemo(() => {
    if (!friends) return { youOwe: 0, youAreOwed: 0 };
    let youOwe = 0;
    let youAreOwed = 0;
    friends.forEach((f: any) => {
      if (f.balance > 0) youAreOwed += f.balance;
      else youOwe += Math.abs(f.balance);
    });
    return { youOwe, youAreOwed };
  }, [friends]);

  return (
    <ScreenContainer>
      {/* Balance Summary */}
      <HStack mx="$4" mt="$4" mb="$2" space="md">
        <Box flex={1} p="$3" borderRadius="$lg" backgroundColor="$backgroundLight50">
          <Text size="xs" color="$textLight500">You owe</Text>
          <Text fontWeight="$bold" color="$error600">${summary.youOwe.toFixed(2)}</Text>
        </Box>
        <Box flex={1} p="$3" borderRadius="$lg" backgroundColor="$backgroundLight50">
          <Text size="xs" color="$textLight500">You are owed</Text>
          <Text fontWeight="$bold" color="$success600">${summary.youAreOwed.toFixed(2)}</Text>
        </Box>
      </HStack>

      <SearchBar value={search} onChangeText={setSearch} placeholder="Search friends..." />

      <FlatList<Friend>
        data={filteredFriends}
        renderItem={({ item }) => (
          <FriendItem
            friend={item}
            onPress={() => navigation.navigate('FriendDetail', { friendId: item.user.id })}
          />
        )}
        keyExtractor={(item) => item.user.id}
        refreshing={isLoading}
        ListEmptyComponent={
          <Box p="$8" alignItems="center">
            <Text color="$textLight500">
              {search ? 'No friends found' : 'No friends yet'}
            </Text>
          </Box>
        }
      />
    </ScreenContainer>
  );
};

export default FriendsScreen;
