import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import { PaperProvider } from 'react-native-paper';
import { enGB, registerTranslation } from 'react-native-paper-dates';

import { lightTheme } from '@/core/theme/theme';

import { TaskForm } from './task-form';

registerTranslation('en-GB', enGB);

describe('TaskForm', () => {
  it('shows validation errors and does not submit an empty title or missing due date', async () => {
    const onSubmit = jest.fn();
    await render(
      <PaperProvider theme={lightTheme}>
        <TaskForm onSubmit={onSubmit} />
      </PaperProvider>,
    );

    await fireEvent.press(screen.getByText('Save task'));

    expect(await screen.findByText('Enter a title')).toBeTruthy();
    expect(screen.getByText('Choose a due date')).toBeTruthy();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('submits trimmed task input when initial values or edits are valid', async () => {
    const onSubmit = jest.fn().mockResolvedValue(undefined);
    await render(
      <PaperProvider theme={lightTheme}>
        <TaskForm
          initialValues={{
            title: 'Deliver parcel',
            description: 'Ring bell',
            dueDate: '2026-12-20',
            priority: 'medium',
            startTime: null,
            endTime: null,
          }}
          onSubmit={onSubmit}
        />
      </PaperProvider>,
    );

    await fireEvent.changeText(screen.getByLabelText('Title'), '  Deliver urgent parcel  ');
    await fireEvent.press(screen.getByText('High'));
    await fireEvent.press(screen.getByText('Save task'));

    await waitFor(() => {
      expect(onSubmit).toHaveBeenCalledWith({
        title: 'Deliver urgent parcel',
        description: 'Ring bell',
        dueDate: '2026-12-20',
        priority: 'high',
        startTime: null,
        endTime: null,
      });
    });
  });
});
