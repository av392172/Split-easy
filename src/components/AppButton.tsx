import React from 'react';
import { Button, ButtonText, ButtonProps } from '@gluestack-ui/themed';

type AppButtonProps = ButtonProps & {
  title: string;
};

const AppButton = ({ title, ...props }: AppButtonProps) => {
  return (
    <Button {...props}>
      <ButtonText>{title}</ButtonText>
    </Button>
  );
};

export default AppButton;
