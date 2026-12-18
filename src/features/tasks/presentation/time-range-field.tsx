import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { TimePickerModal } from 'react-native-paper-dates';

import { spacing } from '@/core/theme/theme';
import { FieldFrame } from '@/core/ui/form-text-field';

import { formatTime } from '../domain/task';
import { PickerField } from './picker-field';

export interface TimeRange {
  startTime: string | null;
  endTime: string | null;
}

interface TimeRangeFieldProps extends TimeRange {
  onChange: (next: TimeRange) => void;
  errorMessage?: string;
  disabled?: boolean;
}

type Target = 'start' | 'end';

function toHhMm(hours: number, minutes: number): string {
  return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;
}

function parts(time: string | null): { hours?: number; minutes?: number } {
  if (!time) return {};
  const [hours, minutes] = time.split(':').map(Number);
  return { hours, minutes };
}

export function TimeRangeField({
  startTime,
  endTime,
  onChange,
  errorMessage,
  disabled = false,
}: TimeRangeFieldProps) {
  const [picking, setPicking] = useState<Target | null>(null);

  const confirm = (target: Target, picked: string) => {
    setPicking(null);
    if (target === 'start') {
      onChange({
        startTime: picked,
        endTime: endTime !== null && endTime <= picked ? null : endTime,
      });
    } else {
      onChange({ startTime, endTime: picked });
    }
  };

  const renderField = (target: Target, label: string, value: string | null) => {
    const isEnd = target === 'end';
    const valueText = value ? formatTime(value) : label;
    return (
      <View style={styles.half}>
        <PickerField
          icon={isEnd ? 'clock-end' : 'clock-start'}
          accessibilityLabel={`${label} time, ${value ? valueText : 'not set'}`}
          valueText={valueText}
          hasValue={Boolean(value)}
          hasError={Boolean(errorMessage) && isEnd}
          disabled={disabled || (isEnd && startTime === null)}
          onPress={() => setPicking(target)}
          onClear={() =>
            onChange(isEnd ? { startTime, endTime: null } : { startTime: null, endTime: null })
          }
          clearLabel={`Clear ${label.toLowerCase()} time`}
        />
      </View>
    );
  };

  const current = picking === 'end' ? endTime : startTime;

  return (
    <FieldFrame label="Time" hint="Optional" errorMessage={errorMessage}>
      <View style={styles.row}>
        {renderField('start', 'Start', startTime)}
        {renderField('end', 'End', endTime)}
      </View>
      <TimePickerModal
        locale="en-GB"
        label={picking === 'end' ? 'End time' : 'Start time'}
        visible={picking !== null}
        {...parts(current)}
        onDismiss={() => setPicking(null)}
        onConfirm={({ hours, minutes }) => {
          if (picking) confirm(picking, toHhMm(hours, minutes));
        }}
      />
    </FieldFrame>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  half: {
    flex: 1,
  },
});
