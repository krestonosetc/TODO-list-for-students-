import { Injectable } from "@angular/core";

@Injectable({providedIn: 'root'})
export class TestService {
    toLowerCase(value: string): string {
        return value.toLowerCase();
    }
}