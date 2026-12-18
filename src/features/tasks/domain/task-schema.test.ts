import { taskInputSchema } from './task-schema';

const valid = {
  title: 'Deliver parcel',
  description: '',
  dueDate: '2026-12-20',
  priority: 'medium',
  startTime: null,
  endTime: null,
};

function issuePaths(input: object): string[] {
  const result = taskInputSchema.safeParse(input);
  return result.success ? [] : result.error.issues.map((issue) => issue.path.join('.'));
}

describe('taskInputSchema', () => {
  it('accepts tasks with no time, a start time, or a full range', () => {
    expect(taskInputSchema.safeParse(valid).success).toBe(true);
    expect(taskInputSchema.safeParse({ ...valid, startTime: '09:00' }).success).toBe(true);
    expect(
      taskInputSchema.safeParse({ ...valid, startTime: '09:00', endTime: '10:30' }).success,
    ).toBe(true);
  });

  it('rejects an end time without a start time', () => {
    expect(issuePaths({ ...valid, endTime: '10:00' })).toEqual(['endTime']);
  });

  it('rejects an end time at or before the start time', () => {
    expect(issuePaths({ ...valid, startTime: '10:00', endTime: '09:00' })).toEqual(['endTime']);
    expect(issuePaths({ ...valid, startTime: '10:00', endTime: '10:00' })).toEqual(['endTime']);
  });

  it('rejects dates that do not exist', () => {
    expect(issuePaths({ ...valid, dueDate: '2026-02-30' })).toEqual(['dueDate']);
  });
});
