import { TestBed } from '@angular/core/testing';
import { SessionService } from './session.service';

/**
 * Characterization baseline for the A2 RxJS specimen (toPromise()).
 * Locks the token emission semantics on Angular 14 / RxJS 7.5 so the
 * documented toPromise() -> firstValueFrom() replacement preserves behavior.
 * (Knowledge: Decision policy 7 — apply documented RxJS replacements,
 * preserve emission semantics, cover with characterization tests.)
 */
describe('SessionService (characterization baseline)', () => {
  let service: SessionService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(SessionService);
    sessionStorage.clear();
  });

  afterEach(() => sessionStorage.clear());

  it('returns null when no token is stored (both RxJS paths agree)', async () => {
    expect(await service.getToken()).toBeNull();
    expect(await service.loadTokenViaObservable()).toBeNull();
    expect(await service.loadTokenViaFirstValueFrom()).toBeNull();
  });

  it('round-trips a saved token identically across getToken / toPromise / firstValueFrom', async () => {
    await service.saveToken('tok-123').toPromise();
    expect(await service.getToken()).toBe('tok-123');
    expect(await service.loadTokenViaObservable()).toBe('tok-123');
    expect(await service.loadTokenViaFirstValueFrom()).toBe('tok-123');
  });

  it('clears the token', async () => {
    await service.saveToken('tok-xyz').toPromise();
    await service.clearToken();
    expect(await service.getToken()).toBeNull();
  });
});
