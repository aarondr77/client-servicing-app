import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { RouterTestingModule } from '@angular/router/testing';
import { ActivatedRoute } from '@angular/router';
import { provideMockStore } from '@ngrx/store/testing';
import { FormsModule } from '@angular/forms';
import { FlexLayoutModule } from '@angular/flex-layout';
import { MatLegacyButtonModule as MatButtonModule } from '@angular/material/legacy-button';
import { MatLegacyCardModule as MatCardModule } from '@angular/material/legacy-card';
import { MatLegacyFormFieldModule as MatFormFieldModule } from '@angular/material/legacy-form-field';
import { MatLegacyInputModule as MatInputModule } from '@angular/material/legacy-input';
import { MatIconModule } from '@angular/material/icon';
import { MatLegacyProgressSpinnerModule as MatProgressSpinnerModule } from '@angular/material/legacy-progress-spinner';
import { Component, Input } from '@angular/core';
import { ClientDetailComponent } from './client-detail.component';
import { CurrencyCompactPipe } from '../shared/pipes/currency-compact.pipe';
import { clientsAdapter, initialState as clientsInitial } from '../store/clients/clients.reducer';
import { Client } from '../models';

@Component({
  // eslint-disable-next-line @angular-eslint/component-selector
  selector: 'bofa-legacy-sparkline',
  template: '<div data-testid="legacy-sparkline">mock</div>',
})
class MockSparklineComponent {
  @Input() data: number[] = [];
  @Input() ariaLabel = '';
}

const mockClient: Client = {
  id: 'CLT-1001',
  name: 'Acme Corp',
  status: 'Active',
  tier: 'Premier',
  accountManager: 'Jordan',
  balance: 2450000,
  lastContact: '2024-03-15',
  balanceHistory: [2200000, 2350000, 2450000],
};

describe('ClientDetailComponent — characterization baseline', () => {
  let fixture: ComponentFixture<ClientDetailComponent>;
  let component: ClientDetailComponent;

  const loadedClients = clientsAdapter.setAll([mockClient], {
    ...clientsInitial,
    loaded: true,
    loading: false,
    selectedClientId: 'CLT-1001',
  });

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ClientDetailComponent, CurrencyCompactPipe, MockSparklineComponent],
      imports: [
        NoopAnimationsModule,
        RouterTestingModule,
        FormsModule,
        FlexLayoutModule,
        MatButtonModule,
        MatCardModule,
        MatFormFieldModule,
        MatInputModule,
        MatIconModule,
        MatProgressSpinnerModule,
      ],
      providers: [
        provideMockStore({
          initialState: {
            auth: { user: null, loading: false, error: null },
            clients: loadedClients,
            notifications: { preferences: [], loaded: false },
          },
        }),
        {
          provide: ActivatedRoute,
          useValue: {
            snapshot: { paramMap: { get: (_key: string) => 'CLT-1001' } },
            paramMap: {
              subscribe: (fn: (val: { get: (k: string) => string }) => void) => {
                fn({ get: () => 'CLT-1001' });
                return {
                  unsubscribe: () => {
                    /* noop */
                  },
                };
              },
            },
          },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(ClientDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('renders client name in header card', () => {
    const title = fixture.nativeElement.querySelector('mat-card-title');
    expect(title).toBeTruthy();
    expect(title.textContent.trim()).toBe('Acme Corp');
  });

  it('renders client ID and tier in subtitle', () => {
    const subtitle = fixture.nativeElement.querySelector('mat-card-subtitle');
    expect(subtitle).toBeTruthy();
    expect(subtitle.textContent.trim()).toContain('CLT-1001');
    expect(subtitle.textContent.trim()).toContain('Premier');
  });

  it('renders formatted balance', () => {
    const values = fixture.nativeElement.querySelectorAll('.value');
    const balanceEl = values[0];
    expect(balanceEl.textContent.trim()).toBe('$2.45M');
  });

  it('renders account manager', () => {
    const values = fixture.nativeElement.querySelectorAll('.value');
    const managerEl = values[1];
    expect(managerEl.textContent.trim()).toBe('Jordan');
  });

  it('renders status badge with correct class', () => {
    const badge = fixture.nativeElement.querySelector('[data-testid="client-status-badge"]');
    expect(badge).toBeTruthy();
    expect(badge.textContent.trim()).toBe('Active');
  });

  it('statusClass returns lowercased status', () => {
    expect(component.statusClass('Active')).toBe('active');
    expect(component.statusClass('Review')).toBe('review');
    expect(component.statusClass('Inactive')).toBe('inactive');
  });

  it('renders balance history timeline', () => {
    const items = fixture.nativeElement.querySelectorAll('.timeline li');
    expect(items.length).toBe(3);
    expect(items[0].textContent).toContain('Period 1');
  });

  it('renders the sparkline widget', () => {
    const sparkline = fixture.nativeElement.querySelector('[data-testid="legacy-sparkline"]');
    expect(sparkline).toBeTruthy();
  });

  it('renders the servicing notes textarea', () => {
    const textarea = fixture.nativeElement.querySelector('textarea[matInput]');
    expect(textarea).toBeTruthy();
  });

  it('has flex-layout directives (fxLayout/fxFlex) in the DOM', () => {
    const fxLayoutEls = fixture.nativeElement.querySelectorAll('[fxLayout]');
    expect(fxLayoutEls.length).toBeGreaterThan(0);
  });

  it('snapshot: client detail DOM structure', () => {
    const page = fixture.nativeElement.querySelector('[data-testid="client-detail-page"]');
    expect(page).toBeTruthy();
    expect(page.innerHTML).toMatchSnapshot();
  });
});
