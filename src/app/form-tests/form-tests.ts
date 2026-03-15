import { ChangeDetectionStrategy, Component, inject, OnInit } from '@angular/core';
import { FormArray, FormBuilder, FormControl, FormsModule, NgModel, ReactiveFormsModule, Validators } from '@angular/forms';
import type { Task } from '@app/interfaces/task.interface';
import { TaskService } from '@app/services/task.service';

@Component({
  selector: 'app-form-tests-page',
  standalone: true,
  imports: [ReactiveFormsModule, FormsModule],
  templateUrl: './form-tests.html',
  styleUrl: './form-tests.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class FormTestsPage implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly taskService = inject(TaskService);
  public test = 'asdasd';

  protected readonly tasks = this.taskService.tasks;
  protected readonly isLoading = this.taskService.isLoading;
  protected readonly errorMessage = this.taskService.errorMessage;

  public readonly formControlTest = new FormControl<string | null>('REACTIVE FORM HI');

  // FormControl - для одного поля формы (селект, инпут, чекбокс)
  // FormGroup - для группы полей формы (форма в целом, группа чекбоксов)
  // FormArray - для массива полей формы (список инпутов для ввода email-ов)

  // Изменение 1
  // Изменение 2
  // Изменение 3
  // Изменение 4
  // Изменение 5
  // Изменение 6
  // начало фичи + доработка + доработка еще одна
  
  protected readonly form = this.fb.nonNullable.group({
    firstName: ['', Validators.required],
    lastName: [''],
    taskId: [''],
    emails: this.fb.array<FormControl<string>>([this.createEmailControl()])
  });

  protected get emails(): FormArray<FormControl<string>> {
    return this.form.controls.emails;
  }

  public ngOnInit(): void {
    console.log(this.formControlTest);
    if (!this.tasks().length) {
      this.taskService.loadTasks();
    }

    let lastValue: string | null = null;

    setInterval(() => {
      if(this.test !== lastValue) {
        lastValue = this.test;
        console.log('test value changed:', this.test);
      }
    }, 1000);
  }

  public templateInputLog($event: string): void {
    console.log('templateInputLog', $event);
  }

  protected submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    window.alert(JSON.stringify(this.form.getRawValue(), null, 2));
  }

  protected isFirstNameInvalid(): boolean {
    const control = this.form.controls.firstName;
    return control.invalid && (control.touched || control.dirty);
  }

  protected isEmailInvalid(index: number): boolean {
    const control = this.emails.at(index);
    if (!control) {
      return false;
    }

    return control.invalid && (control.touched || control.dirty);
  }

  protected addEmail(): void {
    this.emails.push(this.createEmailControl());
  }

  protected removeEmail(index: number): void {
    if (index < 0 || index >= this.emails.length) {
      return;
    }

    this.emails.removeAt(index);
  }

  protected getTodoOptionLabel(task: Task): string {
    const status = task.isCompleted ? 'выполнено' : 'в работе';
    return `${task.task} (${status})`;
  }

  private createEmailControl(): FormControl<string> {
    return this.fb.nonNullable.control('', [Validators.required, Validators.email]);
  }
}
