import { Routes } from '@angular/router';
import { FormTestsPage } from '@app/form-tests/form-tests';
import { TodoPage } from '@app/todo-page/todo-page';

export const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    redirectTo: 'todo'
  },
  {
    path: 'todo',
    component: TodoPage
  },
  {
    path: 'form-tests',
    component: FormTestsPage
  },
  {
    path: '**',
    redirectTo: 'todo'
  }
];
