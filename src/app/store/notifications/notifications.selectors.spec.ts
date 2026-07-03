import { selectAllPreferences, selectEnabledPreferenceCount } from './notifications.selectors';

describe('notificationsSelectors — characterization baseline', () => {
  const state = {
    notifications: {
      preferences: [
        { id: 'a', label: 'A', enabled: true, category: 'email' as const },
        { id: 'b', label: 'B', enabled: false, category: 'sms' as const },
        { id: 'c', label: 'C', enabled: true, category: 'inApp' as const },
      ],
      loaded: true,
    },
  };

  it('selectAllPreferences returns all preferences', () => {
    expect(selectAllPreferences(state)).toHaveLength(3);
  });

  it('selectEnabledPreferenceCount returns count of enabled preferences', () => {
    expect(selectEnabledPreferenceCount(state)).toBe(2);
  });
});
