import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { provideMockStore, MockStore } from '@ngrx/store/testing';
import { FlexLayoutModule } from '@angular/flex-layout';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatLegacyCardModule as MatCardModule } from '@angular/material/legacy-card';
import {
  MatLegacyDialogModule as MatDialogModule,
  MatLegacyDialog as MatDialog,
} from '@angular/material/legacy-dialog';
import { MatLegacySlideToggleModule as MatSlideToggleModule } from '@angular/material/legacy-slide-toggle';
import { MatLegacyButtonModule as MatButtonModule } from '@angular/material/legacy-button';
import { NotificationsComponent } from './notifications.component';
import { RenderCountComponent } from './render-count/render-count.component';
import { NotificationBatchService } from './notification-batch.service';

const mockPreferences = [
  {
    id: 'email-statements',
    label: 'Monthly statement emails',
    enabled: true,
    category: 'email' as const,
  },
  {
    id: 'sms-alerts',
    label: 'Critical account SMS alerts',
    enabled: true,
    category: 'sms' as const,
  },
  {
    id: 'inapp-servicing',
    label: 'In-app servicing updates',
    enabled: false,
    category: 'inApp' as const,
  },
  {
    id: 'email-marketing',
    label: 'Product marketing emails',
    enabled: false,
    category: 'email' as const,
  },
];

describe('NotificationsComponent — characterization baseline', () => {
  let fixture: ComponentFixture<NotificationsComponent>;
  let component: NotificationsComponent;
  let store: MockStore;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [NotificationsComponent, RenderCountComponent],
      imports: [
        NoopAnimationsModule,
        FlexLayoutModule,
        MatToolbarModule,
        MatCardModule,
        MatSlideToggleModule,
        MatButtonModule,
        MatDialogModule,
      ],
      providers: [
        NotificationBatchService,
        provideMockStore({
          initialState: {
            notifications: {
              preferences: mockPreferences,
              loaded: true,
            },
          },
        }),
      ],
    }).compileComponents();

    store = TestBed.inject(MockStore);
    fixture = TestBed.createComponent(NotificationsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('renders the toolbar with "Notification Settings"', () => {
    const toolbar = fixture.nativeElement.querySelector('mat-toolbar');
    expect(toolbar.textContent).toContain('Notification Settings');
  });

  it('renders all 4 preference toggles', () => {
    const toggles = fixture.nativeElement.querySelectorAll('mat-slide-toggle');
    expect(toggles.length).toBe(4);
  });

  it('renders preference labels correctly', () => {
    const toggles = fixture.nativeElement.querySelectorAll('mat-slide-toggle');
    const labels = Array.from(toggles).map((t) => (t as HTMLElement).textContent?.trim());
    expect(labels).toEqual([
      'Monthly statement emails',
      'Critical account SMS alerts',
      'In-app servicing updates',
      'Product marketing emails',
    ]);
  });

  it('displays enabled count subtitle', () => {
    const subtitle = fixture.nativeElement.querySelector('mat-card-subtitle');
    expect(subtitle).toBeTruthy();
    expect(subtitle.textContent.trim()).toBe('2 channels enabled');
  });

  it('dispatches togglePreference on toggle click', () => {
    const spy = jest.spyOn(store, 'dispatch');
    component.togglePreference('email-statements');
    expect(spy).toHaveBeenCalledWith(
      expect.objectContaining({ type: '[Notifications] Toggle Preference', id: 'email-statements' })
    );
  });

  it('opens save dialog when save button clicked', () => {
    const dialogSpy = jest.spyOn(TestBed.inject(MatDialog), 'open');
    component.openSaveDialog();
    expect(dialogSpy).toHaveBeenCalled();
  });

  it('renders the render-count component', () => {
    const panel = fixture.nativeElement.querySelector('[data-testid="render-count-panel"]');
    expect(panel).toBeTruthy();
  });

  it('has flex-layout directives in preference rows', () => {
    const fxRows = fixture.nativeElement.querySelectorAll('[fxLayout]');
    expect(fxRows.length).toBeGreaterThan(0);
  });

  it('snapshot: notifications DOM structure', () => {
    const page = fixture.nativeElement.querySelector('[data-testid="notifications-page"]');
    expect(page.innerHTML).toMatchSnapshot();
  });
});
