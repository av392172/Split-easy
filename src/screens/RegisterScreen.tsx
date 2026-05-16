import React, { useState } from 'react';
import { ScrollView, Alert, KeyboardAvoidingView, Platform } from 'react-native';
import { Box, Text, Heading, Input, InputField, VStack } from '@gluestack-ui/themed';
import AppButton from '../components/AppButton';
import { useAuth } from '../context/AuthContext';

const RegisterScreen = ({ navigation }: any) => {
  const { register } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleRegister = async () => {
    if (!name.trim() || !email.trim() || !password) {
      Alert.alert('Error', 'Please fill in all fields.');
      return;
    }
    if (password.length < 6) {
      Alert.alert('Error', 'Password must be at least 6 characters.');
      return;
    }
    if (password !== confirmPassword) {
      Alert.alert('Error', 'Passwords do not match.');
      return;
    }

    setLoading(true);
    try {
      await register(name.trim(), email.trim().toLowerCase(), password);
    } catch (err: any) {
      Alert.alert('Registration Failed', err.message || 'Something went wrong');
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
            <Text color="$textLight500" mt="$2">Create your account</Text>
          </Box>

          <VStack space="md" mb="$6">
            <Box>
              <Text size="sm" color="$textLight500" mb="$1">Name</Text>
              <Input borderRadius="$lg" size="lg">
                <InputField
                  value={name}
                  onChangeText={setName}
                  placeholder="Your name"
                />
              </Input>
            </Box>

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
                  placeholder="At least 6 characters"
                  secureTextEntry
                />
              </Input>
            </Box>

            <Box>
              <Text size="sm" color="$textLight500" mb="$1">Confirm Password</Text>
              <Input borderRadius="$lg" size="lg">
                <InputField
                  value={confirmPassword}
                  onChangeText={setConfirmPassword}
                  placeholder="Repeat password"
                  secureTextEntry
                />
              </Input>
            </Box>
          </VStack>

          <AppButton
            title={loading ? 'Creating Account...' : 'Sign Up'}
            onPress={handleRegister}
            size="lg"
            isDisabled={loading}
          />

          <Box mt="$6" alignItems="center">
            <Text color="$textLight500">
              Already have an account?{' '}
              <Text color="$secondary600" fontWeight="$bold" onPress={() => navigation.goBack()}>
                Log In
              </Text>
            </Text>
          </Box>
        </Box>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

export default RegisterScreen;
