import React from 'react';
import { ActivityIndicator, View } from 'react-native';
import { NavigationContainer, DefaultTheme, DarkTheme } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Feather } from '@expo/vector-icons';
import { useToken } from '@gluestack-ui/themed';
import { useColorScheme } from '../hooks/useColorScheme';
import { useAuth } from '../context/AuthContext';

// Auth screens
import LoginScreen from '../screens/LoginScreen';
import RegisterScreen from '../screens/RegisterScreen';

// Main screens
import HomeScreen from '../screens/HomeScreen';
import GroupsScreen from '../screens/GroupsScreen';
import FriendsScreen from '../screens/FriendsScreen';
import ActivityScreen from '../screens/ActivityScreen';
import ProfileScreen from '../screens/ProfileScreen';

// Stack screens
import AddExpenseScreen from '../screens/AddExpenseScreen';
import EditExpenseScreen from '../screens/EditExpenseScreen';
import ExpenseDetailScreen from '../screens/ExpenseDetailScreen';
import GroupDetailScreen from '../screens/GroupDetailScreen';
import CreateGroupScreen from '../screens/CreateGroupScreen';
import SettleUpScreen from '../screens/SettleUpScreen';
import FriendDetailScreen from '../screens/FriendDetailScreen';
import SettingsScreen from '../screens/SettingsScreen';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();
const AuthStack = createNativeStackNavigator();

const TAB_ICONS: Record<string, string> = {
  Home: 'home',
  Friends: 'heart',
  Groups: 'users',
  Activity: 'list',
  Profile: 'user',
};

const getTabBarIcon = (routeName: string) => ({ color, size }: { color: string; size: number }) => (
  <Feather name={(TAB_ICONS[routeName] || 'circle') as any} size={size} color={color} />
);

const TabNavigator = () => {
  const { colorMode } = useColorScheme();
  const primary500 = useToken('colors', 'primary500');
  const primary800 = useToken('colors', 'primary800');

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: getTabBarIcon(route.name),
        tabBarActiveTintColor: primary800,
        tabBarInactiveTintColor: primary500,
        tabBarStyle: {
          backgroundColor: colorMode === 'dark' ? '#000' : '#fff',
        },
      })}
    >
      <Tab.Screen name="Home" component={HomeScreen} />
      <Tab.Screen name="Friends" component={FriendsScreen} />
      <Tab.Screen name="Groups" component={GroupsScreen} />
      <Tab.Screen name="Activity" component={ActivityScreen} />
      <Tab.Screen name="Profile" component={ProfileScreen} />
    </Tab.Navigator>
  );
};

const AuthNavigator = () => (
  <AuthStack.Navigator screenOptions={{ headerShown: false }}>
    <AuthStack.Screen name="Login" component={LoginScreen} />
    <AuthStack.Screen name="Register" component={RegisterScreen} />
  </AuthStack.Navigator>
);

const MainNavigator = () => (
  <Stack.Navigator>
    <Stack.Screen name="Main" component={TabNavigator} options={{ headerShown: false }} />
    <Stack.Screen name="AddExpense" component={AddExpenseScreen} options={{ presentation: 'modal', title: 'Add Expense' }} />
    <Stack.Screen name="EditExpense" component={EditExpenseScreen} options={{ presentation: 'modal', title: 'Edit Expense' }} />
    <Stack.Screen name="ExpenseDetail" component={ExpenseDetailScreen} options={{ title: 'Expense Details' }} />
    <Stack.Screen name="GroupDetail" component={GroupDetailScreen} options={{ title: 'Group' }} />
    <Stack.Screen name="CreateGroup" component={CreateGroupScreen} options={{ presentation: 'modal', title: 'New Group' }} />
    <Stack.Screen name="SettleUp" component={SettleUpScreen} options={{ presentation: 'modal', title: 'Settle Up' }} />
    <Stack.Screen name="FriendDetail" component={FriendDetailScreen} options={{ title: 'Friend' }} />
    <Stack.Screen name="Settings" component={SettingsScreen} options={{ title: 'Settings' }} />
  </Stack.Navigator>
);

const Navigation = () => {
  const { colorMode } = useColorScheme();
  const { isAuthenticated, isLoading } = useAuth();

  const navTheme = {
    ...(colorMode === 'dark' ? DarkTheme : DefaultTheme),
    colors: {
      ...(colorMode === 'dark' ? DarkTheme.colors : DefaultTheme.colors),
      background: colorMode === 'dark' ? '#000' : '#fff',
    },
  };

  if (isLoading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#fff' }}>
        <ActivityIndicator size="large" color="#00A6FF" />
      </View>
    );
  }

  return (
    <NavigationContainer theme={navTheme}>
      {isAuthenticated ? <MainNavigator /> : <AuthNavigator />}
    </NavigationContainer>
  );
};

export default Navigation;
