import {
  RecordingPresets,
  requestRecordingPermissionsAsync,
  setAudioModeAsync,
  useAudioRecorder,
  useAudioRecorderState,
} from 'expo-audio';
import { useEffect, useEffectEvent, useState } from 'react';

import { AppError, toAppError } from '@/core/errors/app-error';

const MAX_SECONDS = 60;

interface VoiceInputOptions {
  /** False while another screen is in front. Recording stops then. */
  active: boolean;
  transcribe: (recordingUri: string) => Promise<string>;
  onText: (text: string) => void;
  onError: (message: string) => void;
}

/** Records speech and turns it into text. Nothing is recorded until the user starts it. */
export function useVoiceInput({ active, transcribe, onText, onError }: VoiceInputOptions) {
  const recorder = useAudioRecorder(RecordingPresets.LOW_QUALITY);
  const { durationMillis } = useAudioRecorderState(recorder, 250);
  const [status, setStatus] = useState<'idle' | 'starting' | 'recording' | 'transcribing'>('idle');
  const seconds = Math.floor(durationMillis / 1000);

  const start = async () => {
    if (status !== 'idle') return;
    setStatus('starting');
    try {
      const { granted } = await requestRecordingPermissionsAsync();
      if (!granted) {
        throw new AppError(
          'mic/denied',
          'Allow the microphone in your device settings to use voice.',
        );
      }
      await setAudioModeAsync({ allowsRecording: true, playsInSilentMode: true });
      await recorder.prepareToRecordAsync();
      recorder.record();
      setStatus('recording');
    } catch (error) {
      setStatus('idle');
      onError(
        error instanceof AppError
          ? error.message
          : "We couldn't start the microphone. Check that one is connected, then try again.",
      );
    }
  };

  const stopRecorder = async () => {
    await recorder.stop();
    await setAudioModeAsync({ allowsRecording: false });
  };

  const cancel = async () => {
    if (status !== 'recording') return;
    setStatus('idle');
    await stopRecorder().catch(() => undefined);
  };

  const finish = async () => {
    if (status !== 'recording') return;
    setStatus('transcribing');
    try {
      await stopRecorder();
      const text = recorder.uri ? await transcribe(recorder.uri) : '';
      if (text) onText(text);
      else onError("We didn't hear any words. Try again.");
    } catch (error) {
      onError(toAppError(error).message);
    }
    setStatus('idle');
  };

  const onTimeLimit = useEffectEvent(() => void finish());
  const onLeave = useEffectEvent(() => void cancel());
  useEffect(() => {
    if (status !== 'recording') return;
    const timer = active
      ? setTimeout(() => onTimeLimit(), MAX_SECONDS * 1000)
      : setTimeout(() => onLeave(), 0);
    return () => clearTimeout(timer);
  }, [status, active]);

  return { status, seconds, start, cancel, finish };
}
