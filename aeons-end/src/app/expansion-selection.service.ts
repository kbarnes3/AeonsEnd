import {Injectable} from '@angular/core';
import {Expansion} from './expansion';
import {BehaviorSubject, Observable} from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class ExpansionSelectionService {
  private initialExpansionSelection: Expansion[] = [ Expansion.Base ];
  private storageId = 'Expansions';
  private selectedExpansionsSubject: BehaviorSubject<Expansion[]>;

  selectedExpansions$: Observable<Expansion[]>;

  constructor() {
    const selectedExpansions: Expansion[] = this.initializeSelectedExpansions();
    this.selectedExpansionsSubject = new BehaviorSubject<Expansion[]>(selectedExpansions);
    this.selectedExpansions$ = this.selectedExpansionsSubject.asObservable();
  }

  private initializeSelectedExpansions(): Expansion[] {
    let jsonExpansions: string | null;
    try {
      jsonExpansions = localStorage.getItem(this.storageId);
    } catch {
      // Browser settings can block storage
      return this.initialExpansionSelection;
    }
    if (!jsonExpansions) {
      return this.initialExpansionSelection;
    } else {
      return JSON.parse(jsonExpansions);
    }
  }

  get selectedExpansions(): Expansion[] {
    return this.selectedExpansionsSubject.getValue();
  }

  set selectedExpansions(newSelection: Expansion[]) {
    const jsonExpansions: string = JSON.stringify(newSelection);
    try {
      localStorage.setItem(this.storageId, jsonExpansions);
    } catch {
      console.warn('Failed to save selected expansions to localStorage');
    }
    this.selectedExpansionsSubject.next(newSelection);
  }
}
