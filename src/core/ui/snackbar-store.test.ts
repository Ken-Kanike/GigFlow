import { useSnackbarStore } from './snackbar-store';

it('gives every message a new id, even when the text repeats', () => {
  const { show } = useSnackbarStore.getState();
  show('Task saved');
  const first = useSnackbarStore.getState().id;
  show('Task saved');
  expect(useSnackbarStore.getState().id).not.toBe(first);

  useSnackbarStore.getState().dismiss();
  expect(useSnackbarStore.getState().message).toBeNull();
});
