import { Component, inject } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';

@Component({
  selector: 'app-modal',
  imports: [ReactiveFormsModule],
  standalone: true,
  templateUrl: './modal.html',
  styleUrl: './modal.scss',
})
export class Modal {
  public readonly commentControl:  FormControl<string | null> = new FormControl('');
  public readonly matDialogRef: MatDialogRef<Modal> = inject(MatDialogRef);
  public readonly data: { comment: string | undefined } =  inject(MAT_DIALOG_DATA); 

  public constructor() {
    if (this.data && this.data.comment) {
      this.commentControl.setValue(this.data.comment);
    }
  }
  
  public close(comment?: string | null): void {
    this.matDialogRef.close(comment);
  }
}
