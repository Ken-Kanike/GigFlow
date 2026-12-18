import type { Task } from '@/features/tasks/domain/task';

/** Short names such as "e3" for events. They cost fewer tokens than database ids. */
export interface EventRefs {
  refOf(task: Task): string;
  taskIdOf(ref: string): string | undefined;
}

export function createEventRefs(): EventRefs {
  const refs = new Map<string, string>();
  const ids = new Map<string, string>();

  return {
    refOf(task) {
      const existing = refs.get(task.id);
      if (existing) return existing;
      const ref = `e${refs.size + 1}`;
      refs.set(task.id, ref);
      ids.set(ref, task.id);
      return ref;
    },
    taskIdOf: (ref) => ids.get(ref.trim()),
  };
}
