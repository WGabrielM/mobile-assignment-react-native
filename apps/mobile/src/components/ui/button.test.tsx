import { fireEvent, render, screen } from '@testing-library/react-native';

import { Button } from './button';

describe('Button', () => {
  it('calls onPress', async () => {
    const onPress = jest.fn();
    await render(<Button label="Salvar" onPress={onPress} />);

    await fireEvent.press(screen.getByRole('button', { name: 'Salvar' }));

    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it('shows a spinner and blocks presses while loading', async () => {
    const onPress = jest.fn();
    await render(<Button label="Salvar" loading onPress={onPress} />);

    const button = screen.getByRole('button', { name: 'Salvar' });
    await fireEvent.press(button);

    expect(onPress).not.toHaveBeenCalled();
    expect(screen.getByTestId('button-spinner')).toBeOnTheScreen();
    expect(button).toBeDisabled();
    expect(button).toBeBusy();
  });

  it('blocks presses when disabled', async () => {
    const onPress = jest.fn();
    await render(<Button label="Excluir" variant="danger" disabled onPress={onPress} />);

    await fireEvent.press(screen.getByRole('button', { name: 'Excluir' }));

    expect(onPress).not.toHaveBeenCalled();
    expect(screen.queryByTestId('button-spinner')).not.toBeOnTheScreen();
  });
});
