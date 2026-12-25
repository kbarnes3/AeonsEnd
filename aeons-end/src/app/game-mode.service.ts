import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { GameMode, ExpeditionLoseChoice } from './game-mode';

@Injectable({
  providedIn: 'root'
})
export class GameModeService {
  private initialGameMode: GameMode = GameMode.SingleGame;
  private storageId = 'GameMode';
  private selectedGameModeSubject: BehaviorSubject<GameMode>;
  private expeditionLoseChoiceSubject: BehaviorSubject<ExpeditionLoseChoice>;

  selectedGameMode$: Observable<GameMode>;
  selectedExpeditionLoseChoice$: Observable<ExpeditionLoseChoice>;

  constructor() {
    const selectedGameMode: GameMode = this.initializeSelectedGameMode();
    this.selectedGameModeSubject = new BehaviorSubject<GameMode>(selectedGameMode);
    this.selectedGameMode$ = this.selectedGameModeSubject.asObservable();
    this.expeditionLoseChoiceSubject = new BehaviorSubject<ExpeditionLoseChoice>(ExpeditionLoseChoice.NoChoice);
    this.selectedExpeditionLoseChoice$ = this.expeditionLoseChoiceSubject.asObservable();
  }

  private initializeSelectedGameMode(): GameMode {
    let jsonGameMode: string | null;
    try {
      jsonGameMode = localStorage.getItem(this.storageId);
    } catch {
      // Browser settings can block storage
      return this.initialGameMode;
    }
    if (!jsonGameMode) {
      return this.initialGameMode;
    } else {
      return JSON.parse(jsonGameMode);
    }
  }

  get selectedGameMode(): GameMode {
    return this.selectedGameModeSubject.getValue();
  }

  set selectedGameMode(newSelection: GameMode) {
    if (newSelection !== this.selectedGameMode) {
      const jsonGameMode: string = JSON.stringify(newSelection);
      try {
        localStorage.setItem(this.storageId, jsonGameMode);
      } catch {
        console.warn('Failed to save selected game mode to localStorage');
      }
      this.selectedGameModeSubject.next(newSelection);

      this.selectedExpeditionLoseChoice = ExpeditionLoseChoice.NoChoice;
    }
  }

  get selectedExpeditionLoseChoice(): ExpeditionLoseChoice {
    return this.expeditionLoseChoiceSubject.getValue();
  }

  set selectedExpeditionLoseChoice(choice: ExpeditionLoseChoice) {
    this.expeditionLoseChoiceSubject.next(choice);
  }
}
