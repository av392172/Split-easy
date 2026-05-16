import React, { useState } from 'react';
import { ScrollView, Alert, KeyboardAvoidingView, Platform } from 'react-native';
import { Box, Text, Heading, Input, InputField, VStack } from '@gluestack-ui/themed';
import AppButton from '../components/AppButton';
import { useAuth } from '../context/AuthContext';

const LoginScreen = ({ navigation }: any) => {
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (!email.trim() || !password) {
      Alert.alert('Error', 'Please fill in all fields.');
      return;
    }

    setLoading(true);
    try {
      await login(email.trim().toLowerCase(), password);
    } catch (err: any) {
      Alert.alert('Login Failed', err.message || 'Invalid credentials');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: '#fff' }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView contentContainerStyle={{ flexGrow: 1, justifyContent: 'center' }}>
        <Box p="$8">
          <Box alignItems="center" mb="$8">
            <Heading size="3xl" color="$secondary600">SplitEasy</Heading>
            <Text color="$textLight500" mt="$2">Split expenses with friends</Text>
          </Box>

          <VStack space="md" mb="$6">
            <Box>
              <Text size="sm" color="$textLight500" mb="$1">Email</Text>
              <Input borderRadius="$lg" size="lg">
                <InputField
                  value={email}
                  onChangeText={setEmail}
                  placeholder="your@email.com"
                  keyboardType="email-address"
                  autoCapitalize="none"
                />
              </Input>
            </Box>

            <Box>
              <Text size="sm" color="$textLight500" mb="$1">Password</Text>
              <Input borderRadius="$lg" size="lg">
                <InputField
                  value={password}
                  onChangeText={setPassword}
                  placeholder="Enter password"
                  secureTextEntry
                />
              </Input>
            </Box>
          </VStack>

          <AppButton
            title={loading ? 'Logging in...' : 'Log In'}
            onPress={handleLogin}
            size="lg"
            isDisabled={loading}
          />

          <Box mt="$6" alignItems="center">
            <Text color="$textLight500">
              Don't have an account?{' '}
              <Text color="$secondary600" fontWeight="$bold" onPress={() => navigation.navigate('Register')}>
                Sign Up
              </Text>
            </Text>
          </Box>
        </Box>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

export default LoginScreen;
