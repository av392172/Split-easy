import React, { useState } from 'react';
import { ScrollView, TouchableOpacity } from 'react-native';
import { Box, Text, HStack, VStack, Divider, Heading } from '@gluestack-ui/themed';
import { Feather } from '@expo/vector-icons';
import ScreenContainer from '../components/ScreenContainer';
import { useColorScheme } from '../hooks/useColorScheme';

type SettingRowProps = {
  icon: string;
  iconColor?: string;
  label: string;
  value?: string;
  onPress?: () => void;
  trailing?: React.ReactNode;
};

const SettingRow = ({ icon, iconColor = '#8E8E93', label, value, onPress, trailing }: SettingRowProps) => (
  <TouchableOpacity onPress={onPress} activeOpacity={onPress ? 0.7 : 1}>
    <HStack alignItems="center" p="$4" space="md">
      <Box
        width={32}
        height={32}
        borderRadius="$lg"
        backgroundColor={iconColor + '20'}
        alignItems="center"
        justifyContent="center"
      >
        <Feather name={icon as any} size={18} color={iconColor} />
      </Box>
      <Text flex={1}>{label}</Text>
      {value && <Text color="$textLight500" size="sm">{value}</Text>}
      {trailing}
      {onPress && !trailing && <Feather name="chevron-right" size={18} color="#C7C7CC" />}
    </HStack>
  </TouchableOpacity>
);

const CURRENCIES = ['USD ($)', 'EUR (\u20AC)', 'GBP (\u00A3)', 'JPY (\u00A5)', 'INR (\u20B9)', 'CAD (C$)', 'AUD (A$)'];

const SettingsScreen = ({ navigation }: any) => {
  const { colorMode, toggleColorMode } = useColorScheme();
  const [currency, setCurrency] = useState('USD ($)');
  const [currencyPickerOpen, setCurrencyPickerOpen] = useState(false);
  const [notifications, setNotifications] = useState(true);
  const [emailNotifications, setEmailNotifications] = useState(true);
  const [defaultSplit, setDefaultSplit] = useState('Equal');

  const Toggle = ({ enabled, onToggle }: { enabled: boolean; onToggle: () => void }) => (
    <TouchableOpacity onPress={onToggle} activeOpacity={0.7}>
      <Box
        width={51}
        height={31}
        borderRadius="$full"
        backgroundColor={enabled ? '$success600' : '$backgroundLight300'}
        justifyContent="center"
        px="$0.5"
      >
        <Box
          width={27}
          height={27}
          borderRadius="$full"
          backgroundColor="$white"
          alignSelf={enabled ? 'flex-end' : 'flex-start'}
        />
      </Box>
    </TouchableOpacity>
  );

  return (
    <ScreenContainer>
      <ScrollView>
        <Box p="$4">
          {/* Preferences */}
          <Text size="xs" color="$textLight500" fontWeight="$bold" mb="$2" ml="$2">
            PREFERENCES
          </Text>
          <Box borderRadius="$lg" backgroundColor="$backgroundLight50" overflow="hidden" mb="$5">
            <SettingRow
              icon="dollar-sign"
              iconColor="#34C759"
              label="Default Currency"
              value={currency}
              onPress={() => setCurrencyPickerOpen(!currencyPickerOpen)}
            />
            {currencyPickerOpen && (
              <Box px="$4" pb="$3">
                {CURRENCIES.map((c) => (
                  <TouchableOpacity
                    key={c}
                    onPress={() => {
                      setCurrency(c);
                      setCurrencyPickerOpen(false);
                    }}
                    activeOpacity={0.7}
                  >
                    <HStack
                      py="$2"
                      px="$3"
                      borderRadius="$md"
                      backgroundColor={currency === c ? '$secondary600' + '15' : 'transparent'}
                      justifyContent="space-between"
                      alignItems="center"
                    >
                      <Text color={currency === c ? '$secondary600' : undefined}>{c}</Text>
                      {currency === c && <Feather name="check" size={16} color="#00A6FF" />}
                    </HStack>
                  </TouchableOpacity>
                ))}
              </Box>
            )}
            <Divider />
            <SettingRow
              icon={colorMode === 'dark' ? 'moon' : 'sun'}
              iconColor="#5856D6"
              label="Dark Mode"
              trailing={<Toggle enabled={colorMode === 'dark'} onToggle={toggleColorMode} />}
            />
            <Divider />
            <SettingRow
              icon="divide"
              iconColor="#007AFF"
              label="Default Split"
              value={defaultSplit}
              onPress={() => setDefaultSplit(defaultSplit === 'Equal' ? 'Exact' : 'Equal')}
            />
          </Box>

          {/* Notifications */}
          <Text size="xs" color="$textLight500" fontWeight="$bold" mb="$2" ml="$2">
            NOTIFICATIONS
          </Text>
          <Box borderRadius="$lg" backgroundColor="$backgroundLight50" overflow="hidden" mb="$5">
            <SettingRow
              icon="bell"
              iconColor="#FF9500"
              label="Push Notifications"
              trailing={<Toggle enabled={notifications} onToggle={() => setNotifications(!notifications)} />}
            />
            <Divider />
            <SettingRow
              icon="mail"
              iconColor="#FF2D55"
              label="Email Notifications"
              trailing={<Toggle enabled={emailNotifications} onToggle={() => setEmailNotifications(!emailNotifications)} />}
            />
          </Box>

          {/* Account */}
          <Text size="xs" color="$textLight500" fontWeight="$bold" mb="$2" ml="$2">
            ACCOUNT
          </Text>
          <Box borderRadius="$lg" backgroundColor="$backgroundLight50" overflow="hidden" mb="$5">
            <SettingRow
              icon="lock"
              iconColor="#8E8E93"
              label="Change Password"
              onPress={() => {}}
            />
            <Divider />
            <SettingRow
              icon="download"
              iconColor="#007AFF"
              label="Export Data"
              onPress={() => {}}
            />
            <Divider />
            <SettingRow
              icon="help-circle"
              iconColor="#34C759"
              label="Help & Support"
              onPress={() => {}}
            />
          </Box>

          {/* Danger Zone */}
          <Text size="xs" color="$textLight500" fontWeight="$bold" mb="$2" ml="$2">
            DANGER ZONE
          </Text>
          <Box borderRadius="$lg" backgroundColor="$backgroundLight50" overflow="hidden" mb="$5">
            <SettingRow
              icon="log-out"
              iconColor="#FF3B30"
              label="Log Out"
              onPress={() => {}}
            />
            <Divider />
            <SettingRow
              icon="trash-2"
              iconColor="#FF3B30"
              label="Delete Account"
              onPress={() => {}}
            />
          </Box>

          <Text size="xs" color="$textLight400" textAlign="center" mt="$2" mb="$4">
            SplitEasy v1.0.0
          </Text>
        </Box>
      </ScrollView>
    </ScreenContainer>
  );
};

export default SettingsScreen;
