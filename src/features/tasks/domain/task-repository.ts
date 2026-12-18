import type { Task, TaskInput } from './task';

export interface TaskRepository {
  subscribe(
    userId: string,
    onTasks: (tasks: Task[]) => void,
    onError: (error: Error) => void,
  ): () => void;
  create(userId: string, input: TaskInput): Promise<void>;
  update(userId: string, taskId: string, input: TaskInput): Promise<void>;
  setCompleted(userId: string, taskId: string, completed: boolean): Promise<void>;
  remove(userId: string, taskId: string): Promise<void>;
}
