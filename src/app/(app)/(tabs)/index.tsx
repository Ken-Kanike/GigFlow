import { useRouter } from 'expo-router';
import { useStore } from 'zustand';

import { authStore, tasksStore } from '@/core/di/container';
import { useIsOffline } from '@/core/network/use-is-offline';
import { useSnackbarStore } from '@/core/ui/snackbar-store';
import { formatLocalDate } from '@/features/tasks/domain/task';
import { TaskListScreen } from '@/features/tasks/presentation/task-list-screen';

export default function TasksHomeRoute() {
  const router = useRouter();
  const userId = useStore(authStore, (state) => state.user?.id);
  const tasks = useStore(tasksStore, (state) => state.tasks);
  const status = useStore(tasksStore, (state) => state.status);
  const filter = useStore(tasksStore, (state) => state.filter);
  const showSnackbar = useSnackbarStore((state) => state.show);
  const isOffline = useIsOffline();

  const today = formatLocalDate(new Date());

  return (
    <TaskListScreen
      tasks={tasks}
      status={status}
      filter={filter}
      today={today}
      readOnly={isOffline}
      onChangeFilter={(patch) => tasksStore.getState().setFilter(patch)}
      onClearFilter={() => tasksStore.getState().clearFilter()}
      onRetry={() => {
        if (userId) tasksStore.getState().start(userId);
      }}
      onCreateTask={() => router.push('/task/new')}
      onOpenTask={(taskId) => router.push(`/task/${taskId}`)}
      onToggleCompleted={(task) => tasksStore.getState().setCompleted(task.id, !task.completed)}
      onError={showSnackbar}
    />
  );
}
