import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject } from '@angular/core';
import { EMPTY, Observable } from 'rxjs';
import { catchError, delay, finalize, tap } from 'rxjs/operators';
import type { Task } from '@app/interfaces/task.interface';
import { TaskStore } from '@app/store/task.store';
import { TaskComments } from '@app/interfaces/taskComments.interface';

@Injectable({ providedIn: 'root' })
export class TaskService {
  private readonly http = inject(HttpClient);
  private readonly store = inject(TaskStore);

  private readonly apiTasksUrl = 'http://localhost:3000/tasks';
  private readonly apiCommentsUrl = 'http://localhost:3000/comments';
  private readonly filterStorageKey = 'todo-app-filter';

  public readonly tasks = this.store.tasks;
  public readonly isLoading = this.store.isLoading;
  public readonly errorMessage = this.store.errorMessage;
  public readonly isCreatingTask = this.store.isCreatingTask;
  public readonly filterQuery = this.store.filterQuery;
  public readonly newTaskName = this.store.newTaskName;
  public readonly editingTaskId = this.store.editingTaskId;
  public readonly editingDraft = this.store.editingDraft;
  public readonly taskToDelete = this.store.taskToDelete;
  public readonly busyTaskIds = this.store.busyTaskIds;
  public readonly filteredTasks = computed(() => {
    const normalizedFilter = this.store.filterQuery().trim().toLowerCase();
    if (!normalizedFilter) {
      return this.store.tasks();
    }


    console.log("!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!")
    return this.store.tasks().filter((task) => task.task.toLowerCase().includes(normalizedFilter));
  });

  public constructor() {
    this.store.patch({
      filterQuery: localStorage.getItem(this.filterStorageKey) ?? ''
    });
  }

  public loadTasks(): void {
    this.store.patch({ isLoading: true, errorMessage: null });

    this.http
      .get<Task[]>(this.apiTasksUrl)
      .pipe(
        delay(300),
        tap((loadedTasks) => this.store.patch({ tasks: loadedTasks })),
        catchError(() => {
          this.store.patch({
            errorMessage: 'Не удалось загрузить список задач. Проверьте, что json-server запущен.'
          });
          return EMPTY;
        }),
        finalize(() => this.store.patch({ isLoading: false }))
      )
      .subscribe();
  }

  public getTasksComments(id: number): Observable<TaskComments | void> {

    return this.http
      .get<TaskComments>(`${this.apiCommentsUrl}/?taskId=${id}`)
      .pipe(
        delay(500)
      );
  }

  public updateTaskComments(taskId: number, comments: string): Observable<void> {
    return this.http
      .put<void>(`${this.apiCommentsUrl}/?taskId=${taskId}`, {
        taskId,
        comments
      })
      .pipe(
        delay(500),
      );
  }
    
  public updateFilter(value: string): void {
    this.store.patch({ filterQuery: value });
    localStorage.setItem(this.filterStorageKey, value);
  }

  public updateNewTaskName(value: string): void {
    this.store.patch({ newTaskName: value });
  }

  public isEditing(taskId: number): boolean {
    return this.store.editingTaskId() === taskId;
  }

  public isTaskBusy(taskId: number): boolean {
    return this.store.busyTaskIds().has(taskId);
  }

  public getTaskTextValue(task: Task): string {
    const draft = this.store.editingDraft();
    if (this.isEditing(task.id) && draft) {
      return draft.task;
    }
    return task.task;
  }

  public getTaskCompletedValue(task: Task): boolean {
    const draft = this.store.editingDraft();
    if (this.isEditing(task.id) && draft) {
      return draft.isCompleted;
    }
    return task.isCompleted;
  }

  public startEditTask(task: Task): void {
    if (this.isTaskBusy(task.id)) {
      return;
    }

    this.store.patch({
      editingTaskId: task.id,
      editingDraft: {
        task: task.task,
        isCompleted: task.isCompleted
      }
    });
  }

  public updateEditTaskName(value: string): void {
    const currentDraft = this.store.editingDraft();
    if (!currentDraft) {
      return;
    }

    this.store.patch({
      editingDraft: {
        ...currentDraft,
        task: value
      }
    });
  }

  public updateEditTaskStatus(value: boolean): void {
    const currentDraft = this.store.editingDraft();
    if (!currentDraft) {
      return;
    }

    this.store.patch({
      editingDraft: {
        ...currentDraft,
        isCompleted: value
      }
    });
  }

  public cancelEditTask(): void {
    this.store.patch({
      editingTaskId: null,
      editingDraft: null
    });
  }

  public saveEditedTask(task: Task): void {
    const draft = this.store.editingDraft();
    if (!draft || this.store.editingTaskId() !== task.id || this.isTaskBusy(task.id)) {
      return;
    }

    const normalizedTaskName = draft.task.trim();
    if (!normalizedTaskName) {
      this.store.patch({ errorMessage: 'Название задачи не может быть пустым.' });
      return;
    }

    this.store.patch({ errorMessage: null });
    this.setTaskBusy(task.id, true);

    // create read update            delete
    //  post   get   put/update       delete

    this.http
      .put<Task>(`${this.apiTasksUrl}/${task.id}`, {
        ...task,
        task: normalizedTaskName,
        isCompleted: draft.isCompleted
      })
      .pipe(
        tap((updatedTask) => {
          this.store.update((state) => ({
            tasks: state.tasks.map((item) => (item.id === task.id ? updatedTask : item)),
            editingTaskId: null,
            editingDraft: null
          }));
        }),
        catchError(() => {
          this.store.patch({ errorMessage: 'Не удалось сохранить изменения задачи.' });
          return EMPTY;
        }),
        finalize(() => this.setTaskBusy(task.id, false))
      )
      .subscribe();
  }

  public createTask(): void {
    const taskName = this.store.newTaskName().trim();
    if (!taskName || this.store.isCreatingTask()) {
      return;
    }

    this.store.patch({ errorMessage: null, isCreatingTask: true });

    this.http
      .post<Task>(this.apiTasksUrl, {
        task: taskName,
        isCompleted: false
      })
      .pipe(
        tap((createdTask) => {
          this.store.update((state) => ({
            tasks: [...state.tasks, createdTask],
            newTaskName: ''
          }));
        }),
        catchError(() => {
          this.store.patch({ errorMessage: 'Не удалось добавить задачу.' });
          return EMPTY;
        }),
        finalize(() => this.store.patch({ isCreatingTask: false }))
      )
      .subscribe();
  }

  public askDeleteTask(task: Task): void {
    if (this.isTaskBusy(task.id)) {
      return;
    }
    this.store.patch({ taskToDelete: task });
  }

  public closeDeleteModal(): void {
    this.store.patch({ taskToDelete: null });
  }

  public confirmDeleteTask(): void {
    const task = this.store.taskToDelete();
    if (!task || this.isTaskBusy(task.id)) {
      return;
    }

    this.store.patch({ errorMessage: null });
    this.setTaskBusy(task.id, true);

    this.http
      .delete<void>(`${this.apiTasksUrl}/${task.id}`)
      .pipe(
        tap(() => {
          this.store.update((state) => ({
            tasks: state.tasks.filter((item) => item.id !== task.id),
            taskToDelete: null,
            editingTaskId: state.editingTaskId === task.id ? null : state.editingTaskId,
            editingDraft: state.editingTaskId === task.id ? null : state.editingDraft
          }));
        }),
        catchError(() => {
          this.store.patch({ errorMessage: 'Не удалось удалить задачу.' });
          return EMPTY;
        }),
        finalize(() => this.setTaskBusy(task.id, false))
      )
      .subscribe();
  }

  public toggleTaskStatus(task: Task, completed: boolean): void {
    if (this.isEditing(task.id)) {
      this.updateEditTaskStatus(completed);
      return;
    }

    if (this.isTaskBusy(task.id)) {
      return;
    }

    this.store.patch({ errorMessage: null });
    this.setTaskBusy(task.id, true);

    this.http
      .put<Task>(`${this.apiTasksUrl}/${task.id}`, {
        ...task,
        isCompleted: completed
      })
      .pipe(
        tap((updatedTask) => {
          this.store.update((state) => ({
            tasks: state.tasks.map((item) => (item.id === task.id ? updatedTask : item))
          }));
        }),
        catchError(() => {
          this.store.patch({ errorMessage: 'Не удалось обновить статус задачи.' });
          return EMPTY;
        }),
        finalize(() => this.setTaskBusy(task.id, false))
      )
      .subscribe();
  }

  private setTaskBusy(taskId: number, isBusy: boolean): void {
    this.store.update((state) => {
      const updatedSet = new Set(state.busyTaskIds);
      if (isBusy) {
        updatedSet.add(taskId);
      } else {
        updatedSet.delete(taskId);
      }

      return { busyTaskIds: updatedSet };
    });
  }
}
