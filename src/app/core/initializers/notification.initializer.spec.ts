import { TestBed } from '@angular/core/testing';
import { provideMockStore, MockStore } from '@ngrx/store/testing';
import { NotificationBatchService } from '../../notifications/notification-batch.service';
import { initializeNotifications } from './notification.initializer';

describe('NotificationInitializer — characterization baseline', () => {
  let batchService: NotificationBatchService;
  let store: MockStore;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        NotificationBatchService,
        provideMockStore({ initialState: { notifications: { preferences: [], loaded: false } } }),
      ],
    });

    batchService = TestBed.inject(NotificationBatchService);
    store = TestBed.inject(MockStore);
  });

  it('registers defaults on the batch service', async () => {
    const initFn = initializeNotifications(batchService, store);
    await initFn();
    expect(batchService.isInitialized()).toBe(true);
  });

  it('dispatches loadPreferencesSuccess with default preferences', async () => {
    const spy = jest.spyOn(store, 'dispatch');
    const initFn = initializeNotifications(batchService, store);
    await initFn();
    expect(spy).toHaveBeenCalledWith(
      expect.objectContaining({
        type: '[Notifications] Load Preferences Success',
        preferences: batchService.getDefaultPreferences(),
      })
    );
  });

  it('returns a resolved promise', async () => {
    const initFn = initializeNotifications(batchService, store);
    await expect(initFn()).resolves.toBeUndefined();
  });
});
