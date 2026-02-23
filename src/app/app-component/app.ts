import { Component, DestroyRef, inject, OnDestroy, OnInit } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import type { Task } from '@app/interfaces/task.interface';
import { TaskService } from '@app/services/task.service';
import { debounceTime, distinctUntilChanged, filter, Observable, switchMap, takeUntil, tap } from 'rxjs';
import { MatDialog } from '@angular/material/dialog';
import { Modal } from '@app/modal/modal';

// 1) Создать компонент модалки с input с комментарием
// 2) Заполнять инпут комментария данными которые прокидываются при открытии
// 3) Возвращать из модалки при закрытии - актуальное значение из input коментария
// 4) при клике на задачу загружать комментарий и открывать модалку
// 5) при закрытии модалки, если она возвращает комментарий, сохранять его на бек

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [ReactiveFormsModule, FormsModule, MatButtonModule],
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App implements OnInit, OnDestroy {
  private readonly taskService = inject(TaskService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly dialog = inject(MatDialog);

  protected readonly tasks = this.taskService.tasks;
  protected readonly isLoading = this.taskService.isLoading;
  protected readonly errorMessage = this.taskService.errorMessage;
  protected readonly isCreatingTask = this.taskService.isCreatingTask;
  protected readonly filterQuery = this.taskService.filterQuery;
  protected readonly newTaskName = this.taskService.newTaskName;
  protected readonly editingTaskId = this.taskService.editingTaskId;
  protected readonly editingDraft = this.taskService.editingDraft;
  protected readonly taskToDelete = this.taskService.taskToDelete;
  protected readonly busyTaskIds = this.taskService.busyTaskIds;
  protected readonly filteredTasks = this.taskService.filteredTasks;

  public readonly formControlQuery = new FormControl(this.filterQuery());

  public ngOnInit(): void {
    this.taskService.loadTasks();
    this.startUpdateFilter();
  }

  public ngOnDestroy(): void {
    throw new Error('Method not implemented.');
  }

  public openCommentsModal(id: number): void {
    this.taskService
      .getTasksComments(id)
      .pipe(
        switchMap((taskComments) => this.openModal(taskComments?.comments))),
        filter((comment) => typeof comment === 'string'),
        // ЕСЛИ СТРОКА - КОД ПОЙДЕТ НИЖЕ. ЕСЛИ НЕ СТРОКА, ОСТАНОВИТСЯ НА FILTER И НЕ БУДЕТ ВЫПОЛНЯТЬСЯ ДАЛЬШЕ
        switchMap((comment) => this.taskService.updateTaskComments(id, comment)),
        tap((comment) => {
          alert('Комментарий обновлен')
        }),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe();
  }

  public openModal(comment?: string): Observable<string | void> {
    const openedModal = this.dialog
      .open(Modal, { data: { comment }, minHeight: '70dvh', minWidth: '60dvw' });

      return openedModal.afterClosed();
  }

  protected startUpdateFilter(): void {
    this.formControlQuery.valueChanges
      .pipe(
        debounceTime(600),
        distinctUntilChanged(),
        tap((value: string | null) => this.taskService.updateFilter(value ?? '')),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe();
  }

  protected updateNewTaskName(value: string): void {
    this.taskService.updateNewTaskName(value);
  }

  protected isEditing(taskId: number): boolean {
    return this.taskService.isEditing(taskId);
  }

  protected isTaskBusy(taskId: number): boolean {
    return this.taskService.isTaskBusy(taskId);
  }

  protected getTaskTextValue(task: Task): string {
    return this.taskService.getTaskTextValue(task);
  }

  protected getTaskCompletedValue(task: Task): boolean {
    return this.taskService.getTaskCompletedValue(task);
  }

  protected startEditTask(task: Task): void {
    this.taskService.startEditTask(task);
  }

  protected updateEditTaskName(value: string): void {
    this.taskService.updateEditTaskName(value);
  }

  protected updateEditTaskStatus(value: boolean): void {
    this.taskService.updateEditTaskStatus(value);
  }

  protected cancelEditTask(): void {
    this.taskService.cancelEditTask();
  }

  protected saveEditedTask(task: Task): void {
    this.taskService.saveEditedTask(task);
  }

  protected createTask(): void {
    this.taskService.createTask();
  }

  protected askDeleteTask(task: Task): void {
    this.taskService.askDeleteTask(task);
  }

  protected closeDeleteModal(): void {
    this.taskService.closeDeleteModal();
  }

  protected confirmDeleteTask(): void {
    this.taskService.confirmDeleteTask();
  }

  protected toggleTaskStatus(task: Task, completed: boolean): void {
    this.taskService.toggleTaskStatus(task, completed);
  }
}
