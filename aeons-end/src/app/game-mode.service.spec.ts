import {TestBed} from '@angular/core/testing';

import {GameModeService} from './game-mode.service';
import {ExpeditionLoseChoice, GameMode} from './game-mode';

describe('GameModeService', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({});
    localStorage.clear();
  });

  it('should be created', () => {
    const service: GameModeService = TestBed.inject(GameModeService);
    expect(service).toBeTruthy();
  });

  it('should start with a default value', () => {
    const service: GameModeService = TestBed.inject(GameModeService);
    const selectedGameMode: GameMode = service.selectedGameMode;
    expect(selectedGameMode).toBe(GameMode.SingleGame);
  });

  it('should allow components to update the selected expansions', () => {
    const service: GameModeService = TestBed.inject(GameModeService);
    let selectedGameMode: GameMode = service.selectedGameMode;
    service.selectedGameMode$.subscribe((value: GameMode) => {
      selectedGameMode = value;
    });

    service.selectedGameMode = GameMode.ExpeditionStartBattle1;

    expect(selectedGameMode).toBe(GameMode.ExpeditionStartBattle1);
  });

  it('should persist values to local storage', () => {
    const service: GameModeService = TestBed.inject(GameModeService);
    service.selectedGameMode = GameMode.ExpeditionLoseBattle1;

    const json = localStorage.getItem('GameMode');
    const storedGameMode: GameMode = JSON.parse(json!);
    expect(storedGameMode).toBe(GameMode.ExpeditionLoseBattle1);
  });

  describe('when storage is blocked', () => {
    const blockStorage = (): void => {
      vi.spyOn(globalThis, 'localStorage', 'get').mockImplementation(() => {
        throw new DOMException('Blocked', 'SecurityError');
      });
    };

    afterEach(() => {
      vi.restoreAllMocks();
    });

    it('should fall back to the default game mode', () => {
      localStorage.setItem('GameMode', JSON.stringify(GameMode.ExpeditionStartBattle1));
      blockStorage();
      const service: GameModeService = TestBed.inject(GameModeService);
      expect(service.selectedGameMode).toBe(GameMode.SingleGame);
    });

    it('should still update the game mode and reset the lose choice', () => {
      const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
      const service: GameModeService = TestBed.inject(GameModeService);
      service.selectedExpeditionLoseChoice = ExpeditionLoseChoice.AddGem;
      blockStorage();
      service.selectedGameMode = GameMode.ExpeditionLoseBattle1;
      expect(warn).toHaveBeenCalledOnce();
      expect(service.selectedGameMode).toBe(GameMode.ExpeditionLoseBattle1);
      expect(service.selectedExpeditionLoseChoice).toBe(ExpeditionLoseChoice.NoChoice);
    });
  });
});
