import { type Firestore, onSnapshot } from 'firebase/firestore';

import { createFirestoreTaskRepository } from './firestore-task-repository';

jest.mock('firebase/firestore', () => ({
  collection: jest.fn(),
  deleteField: jest.fn(),
  doc: jest.fn(),
  onSnapshot: jest.fn(() => jest.fn()),
  orderBy: jest.fn(),
  query: jest.fn(),
}));

const data = {
  title: 'A',
  description: '',
  dueDate: '2026-12-20',
  priority: 'low',
  completed: false,
  startTime: null,
  endTime: null,
};
const snapshot = (fromCache: boolean, documents: object[]) => ({
  metadata: { fromCache },
  forEach: (visit: (item: object) => void) =>
    documents.forEach((value, index) => visit({ id: String(index), data: () => value })),
});

it('ignores the empty offline cache, then reports server data and skips invalid documents', () => {
  const onTasks = jest.fn();
  createFirestoreTaskRepository({} as Firestore).subscribe('ana', onTasks, jest.fn());
  const emit = jest.mocked(onSnapshot).mock.calls[0]?.[2] as unknown as (value: object) => void;

  emit(snapshot(true, []));
  expect(onTasks).not.toHaveBeenCalled();

  emit(snapshot(false, [data, { title: 1 }]));
  expect(onTasks).toHaveBeenLastCalledWith([{ id: '0', ...data }]);

  emit(snapshot(true, []));
  expect(onTasks).toHaveBeenLastCalledWith([]);
});
