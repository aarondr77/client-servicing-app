import { TestBed } from '@angular/core/testing';
import { NotificationBatchService } from './notification-batch.service';

/**
 * Characterization baseline for the C3 timing-sensitive specimen.
 * Pins the counter / default-preference behavior on Angular 14 so any
 * behavior drift across an upgrade hop is caught by a failing test rather
 * than found in production. (Knowledge: Decision policy 8 — silent behavior
 * changes wrapped in a characterization test before the hop.)
 */
describe('NotificationBatchService (characterization baseline)', () => {
  let service: NotificationBatchService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(NotificationBatchService);
  });

  it('starts uninitialized with zeroed counters', () => {
    expect(service.isInitialized()).toBe(false);
    expect(service.getHandlerInvocationCount()).toBe(0);
    expect(service.getRenderCycleCount()).toBe(0);
  });

  it('registers defaults', () => {
    service.registerDefaults();
    expect(service.isInitialized()).toBe(true);
  });

  it('returns the four default preferences in stable order', () => {
    expect(service.getDefaultPreferences()).toEqual([
      {
        id: 'email-statements',
        label: 'Monthly statement emails',
        enabled: true,
        category: 'email',
      },
      { id: 'sms-alerts', label: 'Critical account SMS alerts', enabled: true, category: 'sms' },
      {
        id: 'inapp-servicing',
        label: 'In-app servicing updates',
        enabled: false,
        category: 'inApp',
      },
      {
        id: 'email-marketing',
        label: 'Product marketing emails',
        enabled: false,
        category: 'email',
      },
    ]);
  });

  it('increments the handler invocation count on each record', () => {
    service.recordHandlerInvocation();
    service.recordHandlerInvocation();
    expect(service.getHandlerInvocationCount()).toBe(2);
  });

  it('returns a monotonically increasing render cycle count', () => {
    expect(service.recordRenderCycle()).toBe(1);
    expect(service.recordRenderCycle()).toBe(2);
    expect(service.getRenderCycleCount()).toBe(2);
  });

  it('records a handler invocation and echoes the flag on processRapidToggle', () => {
    expect(service.processRapidToggle(true)).toBe(true);
    expect(service.processRapidToggle(false)).toBe(false);
    expect(service.getHandlerInvocationCount()).toBe(2);
  });

  it('resets counters without clearing registration', () => {
    service.registerDefaults();
    service.recordHandlerInvocation();
    service.recordRenderCycle();
    service.resetCounters();
    expect(service.getHandlerInvocationCount()).toBe(0);
    expect(service.getRenderCycleCount()).toBe(0);
    expect(service.isInitialized()).toBe(true);
  });
});
