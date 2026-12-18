import { fireEvent, render, screen } from '@testing-library/react-native';
import { PaperProvider } from 'react-native-paper';

import { lightTheme } from '@/core/theme/theme';

import { TaskFilterBar } from './task-filter-bar';

describe('TaskFilterBar', () => {
  it('updates status and priority filters independently', async () => {
    const onChangeFilter = jest.fn();
    await render(
      <PaperProvider theme={lightTheme}>
        <TaskFilterBar
          filter={{ status: 'all', priority: 'all' }}
          summary={{ total: 4, completed: 1, incomplete: 3, overdue: 0, dueToday: 2 }}
          onChangeFilter={onChangeFilter}
        />
      </PaperProvider>,
    );

    await fireEvent.press(screen.getByText('To do'));
    expect(onChangeFilter).toHaveBeenCalledWith({ status: 'incomplete' });

    await fireEvent.press(screen.getByText('High'));
    expect(onChangeFilter).toHaveBeenCalledWith({ priority: 'high' });

    await fireEvent.press(screen.getByText('Done'));
    expect(onChangeFilter).toHaveBeenCalledWith({ status: 'completed' });
  });
});
