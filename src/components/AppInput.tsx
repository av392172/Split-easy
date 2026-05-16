import React from 'react';
import {
  FormControl,
  FormControlLabel,
  FormControlLabelText,
  Input,
  InputField,
  FormControlHelper,
  FormControlHelperText,
  FormControlError,
  FormControlErrorIcon,
  FormControlErrorText,
  AlertCircleIcon,
} from '@gluestack-ui/themed';
import { Controller } from 'react-hook-form';

type AppInputProps = {
  name: string;
  label: string;
  control: any;
  error?: any;
  helperText?: string;
};

const AppInput = ({
  name,
  label,
  control,
  error,
  helperText,
}: AppInputProps) => {
  return (
    <FormControl isInvalid={!!error}>
      <FormControlLabel>
        <FormControlLabelText>{label}</FormControlLabelText>
      </FormControlLabel>
      <Controller
        control={control}
        name={name}
        render={({ field: { onChange, onBlur, value } }) => (
          <Input>
            <InputField
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
            />
          </Input>
        )}
      />
      {helperText && (
        <FormControlHelper>
          <FormControlHelperText>{helperText}</FormControlHelperText>
        </FormControlHelper>
      )}
      {error && (
        <FormControlError>
          <FormControlErrorIcon as={AlertCircleIcon} />
          <FormControlErrorText>{error.message}</FormControlErrorText>
        </FormControlError>
      )}
    </FormControl>
  );
};

export default AppInput;
