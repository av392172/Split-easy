import React from 'react';
import { Avatar, AvatarGroup, AvatarImage } from '@gluestack-ui/themed';
import { User } from '../types';

type AvatarStackProps = {
  users: User[];
  max?: number;
};

const AvatarStack = ({ users, max = 3 }: AvatarStackProps) => {
  return (
    <AvatarGroup>
      {users.slice(0, max).map((user) => (
        <Avatar key={user.id} size="sm">
          <AvatarImage source={{ uri: user.avatarUrl }} alt={user.name} />
        </Avatar>
      ))}
    </AvatarGroup>
  );
};

export default AvatarStack;
