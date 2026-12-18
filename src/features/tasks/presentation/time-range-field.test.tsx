import { fireEvent, render, screen } from '@testing-library/react-native';
import { PaperProvider } from 'react-native-paper';
import { enGB, registerTranslation } from 'react-native-paper-dates';

import { lightTheme } from '@/core/theme/theme';

import { TimeRangeField } from './time-range-field';

registerTranslation('en-GB', enGB);

async function renderField(startTime: string | null, endTime: string | null) {
  const onChange = jest.fn();
  await render(
    <PaperProvider theme={lightTheme}>
      <TimeRangeField startTime={startTime} endTime={endTime} onChange={onChange} />
    </PaperProvider>,
  );
  return onChange;
}

describe('TimeRangeField', () => {
  it('disables the end time until a start time is set', async () => {
    await renderField(null, null);
    expect(screen.getByLabelText('Start time, not set')).toBeEnabled();
    expect(screen.getByLabelText('End time, not set')).toBeDisabled();
  });

  it('shows formatted times and enables the end time once started', async () => {
    await renderField('10:00', null);
    expect(screen.getByLabelText('Start time, 10:00 AM')).toBeTruthy();
    expect(screen.getByLabelText('End time, not set')).toBeEnabled();
  });

  it('clears both times when the start time is cleared', async () => {
    const onChange = await renderField('10:00', '11:00');
    await fireEvent.press(screen.getByLabelText('Clear start time'));
    expect(onChange).toHaveBeenCalledWith({ startTime: null, endTime: null });
  });

  it('clears only the end time when the end time is cleared', async () => {
    const onChange = await renderField('10:00', '11:00');
    await fireEvent.press(screen.getByLabelText('Clear end time'));
    expect(onChange).toHaveBeenCalledWith({ startTime: '10:00', endTime: null });
  });
});
