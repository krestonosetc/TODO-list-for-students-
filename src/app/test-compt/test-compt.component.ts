import { AfterContentChecked, AfterContentInit, AfterViewChecked, AfterViewInit, ChangeDetectorRef, Component, DoCheck, effect, inject, input, Input, OnChanges, OnDestroy, OnInit, output, SimpleChanges } from '@angular/core';
import { TaskService } from '@app/services/task.service';

@Component({
  selector: 'test-compt',
  templateUrl: './test-compt.component.html',
  styleUrls: ['./test-compt.component.scss'],
  standalone: true,
})
export class TestComptComponent implements OnChanges, OnInit, DoCheck, AfterContentInit, AfterContentChecked, AfterViewInit, AfterViewChecked, OnDestroy {
  public data = input<{value: string} | null>(null);
  public changeDetectionRef = inject(ChangeDetectorRef);

  public readonly taskService = inject(TaskService);

  public dataChanged = output<string>();



  public constructor() {
    console.log('constructor - создание компонента', this.data());

    let changesCount = 0;

    effect(() => {
      const dataValue = this.data();

       setTimeout(() => {
          this.dataChanged.emit(dataValue + ' - изменено в дочернем компоненте' + ` (изменений: ${++changesCount})`);
        }, 1000);
    });
  }

  public ngOnChanges(changes: SimpleChanges): void {
    console.log('ngOnChanges - изменения в компоненте', changes);
  }

  public ngOnInit(): void {
    console.log('ngOnInit - инициализация компонента', this.data());
  }

  public ngDoCheck(): void {
    // if(window.x !== this.test) {
    //   this.test = window.x;
    //   this.changeDetectionRef.detectChanges();
    // }

    console.log('ngDoCheck - проверка изменений', this.data());
  }

  public ngAfterContentInit(): void {
    // У проецируемого контента (ng-content) вызван ngAfterViewInit
      // angularQuerySelectorAll('ng-content')
    console.log('ngAfterContentInit - инициализация проецируемого контента компонента');
  }

  public ngAfterContentChecked(): void {
    // У проецируемого контента (ng-content) вызван ngDoCheck
    console.log('ngAfterContentChecked - проверка изменений проецируемого контента компонента');
  }

  public ngAfterViewInit(): void {
    // angularQuerySelectorAll('div')
    console.log('afterViewInit - инициализация шаблона компонента');
  }

  public ngAfterViewChecked(): void {
    // angularQuerySelectorAll('div')
    console.log('afterViewChecked - проверка изменений шаблона компонента');
  }


  public ngOnDestroy(): void {
    console.log('ngOnDestroy - уничтожение компонента');
  }
}
 