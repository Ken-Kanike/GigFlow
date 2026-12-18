import { useRouter } from 'expo-router';
import { useWindowDimensions } from 'react-native';
import { useStore } from 'zustand';

import { tasksStore } from '@/core/di/container';
import { useIsOffline } from '@/core/network/use-is-offline';
import { layout } from '@/core/theme/theme';
import { useSnackbarStore } from '@/core/ui/snackbar-store';
import { formatLocalDate } from '@/features/tasks/domain/task';
import { CalendarScreen } from '@/features/tasks/presentation/calendar-screen';

export default function CalendarRoute() {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const tasks = useStore(tasksStore, (state) => state.tasks);
  const showSnackbar = useSnackbarStore((state) => state.show);
  const isOffline = useIsOffline();

  return (
    <CalendarScreen
      tasks={tasks}
      today={formatLocalDate(new Date())}
      wide={width >= layout.wideBreakpoint}
      readOnly={isOffline}
      onOpenTask={(taskId) => router.push(`/task/${taskId}`)}
      onToggleCompleted={(task) => tasksStore.getState().setCompleted(task.id, !task.completed)}
      onCreateTask={(date) => router.push({ pathname: '/task/new', params: { date } })}
      onError={showSnackbar}
    />
  );
}
