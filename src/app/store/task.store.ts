import { patchState, signalStore, withMethods, withState } from '@ngrx/signals';
import type { Task } from '@app/interfaces/task.interface';

type TaskDraft = Pick<Task, 'task' | 'isCompleted'>;

interface TaskState {
  tasks: Task[];
  isLoading: boolean;
  errorMessage: string | null;
  isCreatingTask: boolean;
  filterQuery: string;
  newTaskName: string;
  editingTaskId: number | null;
  editingDraft: TaskDraft | null;
  taskToDelete: Task | null;
  busyTaskIds: Set<number>;
}

const initialTaskState: TaskState = {
  tasks: [],
  isLoading: false,
  errorMessage: null,
  isCreatingTask: false,
  filterQuery: '',
  newTaskName: '',
  editingTaskId: null,
  editingDraft: null,
  taskToDelete: null,
  busyTaskIds: new Set()
};

export const TaskStore = signalStore(
  { providedIn: 'root' },
  withState(initialTaskState),
  withMethods((store) => ({
    patch(partialState: Partial<TaskState>): void {
      patchState(store, partialState);
    },
    update(updater: (state: TaskState) => Partial<TaskState>): void {
      patchState(store, updater);
    }
  }))
);
