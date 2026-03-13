import { DestroyRef, Directive, HostListener, inject, input } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MatDialog } from '@angular/material/dialog';
import { switchMap, filter, Observable } from 'rxjs';
import { Modal } from '@app/modal/modal';
import { TaskService } from '@app/services/task.service';

@Directive({
  selector: '[openCommentModal]',
  standalone: true
})
export class OpenCommentModal {

  private readonly taskService = inject(TaskService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly dialog = inject(MatDialog); 

  public constructor() {}

  public readonly taskId = input.required<number>({alias: 'openCommentModal'});

  @HostListener('click')
  public onClick(): void {
    this.openCommentsModal();
  }

  public openCommentsModal(): void {
    if(!this.taskId()) {
      alert('Task ID is required');
      return;
    }

    this.taskService
      .getTasksComments(this.taskId())
      .pipe(
        switchMap((taskComments) => this.openModal(taskComments?.comments)),
        filter((comment) => typeof comment === 'string'),
        // ЕСЛИ СТРОКА - КОД ПОЙДЕТ НИЖЕ. ЕСЛИ НЕ СТРОКА, ОСТАНОВИТСЯ НА FILTER И НЕ БУДЕТ ВЫПОЛНЯТЬСЯ ДАЛЬШЕ
        switchMap((comment: string) => this.taskService.updateTaskComments(this.taskId(), comment)),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe();
  }

  public openModal(comment?: string): Observable<string | void> {
    const openedModal = this.dialog
      .open(Modal, { data: { comment }, minHeight: '70dvh', minWidth: '60dvw' });

      return openedModal.afterClosed();
  }


}
