import { NotificationBatchService } from './notification-batch.service';

describe('NotificationBatchService — characterization baseline (C3)', () => {
  let service: NotificationBatchService;

  beforeEach(() => {
    service = new NotificationBatchService();
  });

  it('starts uninitialized', () => {
    expect(service.isInitialized()).toBe(false);
  });

  it('registerDefaults sets initialized to true', () => {
    service.registerDefaults();
    expect(service.isInitialized()).toBe(true);
  });

  it('getDefaultPreferences returns 4 preferences', () => {
    const prefs = service.getDefaultPreferences();
    expect(prefs).toHaveLength(4);
  });

  it('getDefaultPreferences returns expected IDs', () => {
    const ids = service.getDefaultPreferences().map((p) => p.id);
    expect(ids).toEqual(['email-statements', 'sms-alerts', 'inapp-servicing', 'email-marketing']);
  });

  it('getDefaultPreferences returns expected enabled states', () => {
    const enabled = service.getDefaultPreferences().map((p) => p.enabled);
    expect(enabled).toEqual([true, true, false, false]);
  });

  it('getDefaultPreferences returns expected categories', () => {
    const categories = service.getDefaultPreferences().map((p) => p.category);
    expect(categories).toEqual(['email', 'sms', 'inApp', 'email']);
  });

  it('recordHandlerInvocation increments count', () => {
    expect(service.getHandlerInvocationCount()).toBe(0);
    service.recordHandlerInvocation();
    service.recordHandlerInvocation();
    expect(service.getHandlerInvocationCount()).toBe(2);
  });

  it('recordRenderCycle increments and returns new count', () => {
    expect(service.getRenderCycleCount()).toBe(0);
    const first = service.recordRenderCycle();
    const second = service.recordRenderCycle();
    expect(first).toBe(1);
    expect(second).toBe(2);
    expect(service.getRenderCycleCount()).toBe(2);
  });

  it('resetCounters resets both counters', () => {
    service.recordHandlerInvocation();
    service.recordRenderCycle();
    service.resetCounters();
    expect(service.getHandlerInvocationCount()).toBe(0);
    expect(service.getRenderCycleCount()).toBe(0);
  });

  it('processRapidToggle records an invocation and returns the input', () => {
    const result = service.processRapidToggle(true);
    expect(result).toBe(true);
    expect(service.getHandlerInvocationCount()).toBe(1);
  });

  it('processRapidToggle called 5 times records 5 invocations', () => {
    for (let i = 0; i < 5; i++) {
      service.processRapidToggle(i % 2 === 0);
    }
    expect(service.getHandlerInvocationCount()).toBe(5);
  });
});
