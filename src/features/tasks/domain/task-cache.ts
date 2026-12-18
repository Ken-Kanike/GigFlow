import type { Task } from './task';

export interface TaskCache {
  load(userId: string): Promise<Task[]>;
  save(userId: string, tasks: Task[]): Promise<void>;
  clear(userId: string): Promise<void>;
}
