import { ChangeDetectionStrategy, Component, inject, OnInit } from '@angular/core';
import { FormArray, FormBuilder, FormControl, FormGroup, FormsModule, NgModel, ReactiveFormsModule, Validators } from '@angular/forms';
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
  private readonly taskService = inject(TaskService);
  public test = 'asdasd';

  protected readonly tasks = this.taskService.tasks;
  protected readonly isLoading = this.taskService.isLoading;
  protected readonly errorMessage = this.taskService.errorMessage;
  

  public readonly formControlTest = new FormControl<string | null>('REACTIVE FORM HI');


  public users = [
    {
      id: 'asdas',
      name: 'asdasd'
    },
    {
      id: 'asdas',
      name: 'asdasd'
    },
    {
      id: 'asdas',
      name: 'asdasd'
    },
    {
      id: 'asdas',
      name: 'asdasd'
    }
  ]

  public get email(): FormArray<FormControl<string>> {
    return this.form.controls.email;
  }

  
  public readonly form = new FormGroup({
    name: new FormControl<string>('', {
      validators: [Validators.minLength(3), Validators.maxLength(20), Validators.required],
      nonNullable: true
  }),
    email: new FormArray<FormControl<string>>([], [Validators.email, Validators.required]),
    taskId: new FormControl<string>('', [Validators.required]),
    comment: new FormControl<string>('', [Validators.minLength(10), Validators.maxLength(300)]),
  })

// 1) Описать структуры - классами форм
// 2) Сверстать форму в шаблоне
// 3) Связать классы форм с шаблоном

  // FormControl - для одного поля формы (селект, инпут, чекбокс)
  // FormGroup - для группы полей формы (форма в целом, группа чекбоксов)
  // FormArray - для массива полей формы (список инпутов для ввода email-ов)
  

  public ngOnInit(): void {
    console.log(this.formControlTest, this.form);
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


  public submit(): void {
    console.log(this.form.value)
  }

  public addEmail(): void {
    this.email.push(new FormControl('', {
      validators: [Validators.email, Validators.required],
      nonNullable: true
    }));
  }

  public removeEmail(index: number): void {
    this.email.removeAt(index);
  }

  public templateInputLog($event: string): void {
    console.log('templateInputLog', $event);
  }

  protected getTodoOptionLabel(task: Task): string {
    const status = task.isCompleted ? 'выполнено' : 'в работе';
    return `${task.task} (${status})`;
  }
}

