import { fireEvent, render, screen } from '@testing-library/react-native';
import type { ComponentProps } from 'react';
import { PaperProvider } from 'react-native-paper';

import { lightTheme } from '@/core/theme/theme';

import { AssistantScreen } from './assistant-screen';

const mockRecorder = {
  uri: 'file:///voice.m4a',
  prepareToRecordAsync: jest.fn().mockResolvedValue(undefined),
  record: jest.fn(),
  stop: jest.fn().mockResolvedValue(undefined),
};
const mockPermission = jest.fn();
jest.mock('expo-audio', () => ({
  RecordingPresets: { LOW_QUALITY: {} },
  requestRecordingPermissionsAsync: () => mockPermission(),
  setAudioModeAsync: async () => undefined,
  useAudioRecorder: () => mockRecorder,
  useAudioRecorderState: () => ({ durationMillis: 5000 }),
}));

async function renderScreen(props: Partial<ComponentProps<typeof AssistantScreen>> = {}) {
  const handlers = {
    onSend: jest.fn(),
    onTranscribe: jest.fn().mockResolvedValue('Add a delivery tomorrow'),
    onError: jest.fn(),
    onAnswerDelete: jest.fn(),
    onOpenSetup: jest.fn(),
  };
  await render(
    <PaperProvider theme={lightTheme}>
      <AssistantScreen
        items={[]}
        busy={false}
        pendingDelete={null}
        providerName="Groq"
        {...handlers}
        {...props}
      />
    </PaperProvider>,
  );
  return handlers;
}

describe('AssistantScreen', () => {
  it('asks for an API key when none is set up', async () => {
    const { onOpenSetup } = await renderScreen({ providerName: null });

    expect(screen.getByText('Please enter your API key')).toBeTruthy();
    expect(screen.queryByLabelText('Message')).toBeNull();
    await fireEvent.press(screen.getByText('Add API key'));
    expect(onOpenSetup).toHaveBeenCalled();
  });

  it('sends a typed message and clears the field', async () => {
    const { onSend } = await renderScreen();
    await fireEvent.changeText(screen.getByLabelText('Message'), 'What is next?');
    await fireEvent.press(screen.getByLabelText('Send'));

    expect(onSend).toHaveBeenCalledWith('What is next?');
    expect(screen.getByLabelText('Message').props.value).toBe('');
  });

  it('puts spoken words in the field, and sends nothing by itself', async () => {
    mockPermission.mockResolvedValue({ granted: true });
    const { onSend, onTranscribe } = await renderScreen();
    await fireEvent.press(screen.getByLabelText('Speak'));
    expect(await screen.findByText('Listening...')).toBeTruthy();
    await fireEvent.press(screen.getByLabelText('Stop and use text'));

    expect(await screen.findByDisplayValue('Add a delivery tomorrow')).toBeTruthy();
    expect(onTranscribe).toHaveBeenCalledWith('file:///voice.m4a');
    expect(onSend).not.toHaveBeenCalled();
  });

  it('explains a blocked microphone', async () => {
    mockPermission.mockResolvedValue({ granted: false });
    mockRecorder.record.mockClear();
    const { onError } = await renderScreen();
    await fireEvent.press(screen.getByLabelText('Speak'));

    expect(onError).toHaveBeenCalledWith(expect.stringContaining('Allow the microphone'));
    expect(mockRecorder.record).not.toHaveBeenCalled();
  });

  it('lists the events before it deletes them', async () => {
    const { onAnswerDelete } = await renderScreen({
      busy: true,
      pendingDelete: [
        {
          id: 't1',
          title: 'Parcel run',
          description: '',
          dueDate: '2026-12-16',
          startTime: '10:30',
          endTime: '11:30',
          priority: 'medium',
          completed: false,
        },
      ],
    });

    expect(screen.getByText('Delete this event?')).toBeTruthy();
    expect(screen.getByText('Parcel run')).toBeTruthy();
    await fireEvent.press(screen.getByText('Delete'));
    expect(onAnswerDelete).toHaveBeenCalledWith(true);
  });
});
