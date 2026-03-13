import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'ngxUpperCase',
})
export class NgxUpperCasePipe implements PipeTransform {
 public transform(value: string): string {
    return value.toUpperCase();
 }
}
