import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { RouterTestingModule } from '@angular/router/testing';
import { provideMockStore, MockStore } from '@ngrx/store/testing';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatLegacyCardModule as MatCardModule } from '@angular/material/legacy-card';
import { MatLegacyTableModule as MatTableModule } from '@angular/material/legacy-table';
import { MatLegacyButtonModule as MatButtonModule } from '@angular/material/legacy-button';
import { MatLegacyChipsModule as MatChipsModule } from '@angular/material/legacy-chips';
import { MatLegacyProgressSpinnerModule as MatProgressSpinnerModule } from '@angular/material/legacy-progress-spinner';
import { MatSortModule } from '@angular/material/sort';
import { DashboardComponent } from './dashboard.component';
import { CurrencyCompactPipe } from '../shared/pipes/currency-compact.pipe';
import { clientsAdapter, initialState as clientsInitial } from '../store/clients/clients.reducer';
import { initialState as authInitial } from '../store/auth/auth.reducer';
import { Client } from '../models';

const mockClients: Client[] = [
  {
    id: 'CLT-1001',
    name: 'Acme Corp',
    status: 'Active',
    tier: 'Premier',
    accountManager: 'Jordan',
    balance: 2450000,
    lastContact: '2024-03-15',
    balanceHistory: [2200000, 2350000, 2450000],
  },
  {
    id: 'CLT-1002',
    name: 'Beta Industries',
    status: 'Review',
    tier: 'Standard',
    accountManager: 'Alex',
    balance: 890000,
    lastContact: '2024-03-10',
    balanceHistory: [850000, 870000, 890000],
  },
];

describe('DashboardComponent — characterization baseline', () => {
  let fixture: ComponentFixture<DashboardComponent>;
  let component: DashboardComponent;
  let store: MockStore;

  const loadedClients = clientsAdapter.setAll(mockClients, {
    ...clientsInitial,
    loaded: true,
    loading: false,
  });

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [DashboardComponent, CurrencyCompactPipe],
      imports: [
        NoopAnimationsModule,
        RouterTestingModule,
        MatToolbarModule,
        MatCardModule,
        MatTableModule,
        MatButtonModule,
        MatChipsModule,
        MatProgressSpinnerModule,
        MatSortModule,
      ],
      providers: [
        provideMockStore({
          initialState: {
            auth: {
              ...authInitial,
              user: { username: 'analyst', token: 'tok', displayName: 'Jordan Analyst' },
            },
            clients: loadedClients,
          },
        }),
      ],
    }).compileComponents();

    store = TestBed.inject(MockStore);
    fixture = TestBed.createComponent(DashboardComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('renders the toolbar with title "Servicing Dashboard"', () => {
    const toolbar = fixture.nativeElement.querySelector('mat-toolbar');
    expect(toolbar).toBeTruthy();
    expect(toolbar.textContent).toContain('Servicing Dashboard');
  });

  it('displays the authenticated user name', () => {
    const label = fixture.nativeElement.querySelector('.user-label');
    expect(label).toBeTruthy();
    expect(label.textContent.trim()).toBe('Jordan Analyst');
  });

  it('renders the client table with expected columns', () => {
    const headers = fixture.nativeElement.querySelectorAll('th');
    const headerTexts = Array.from(headers).map((h) => (h as HTMLElement).textContent?.trim());
    expect(headerTexts).toEqual(
      expect.arrayContaining(['Client ID', 'Name', 'Status', 'Tier', 'Balance', 'Account Manager'])
    );
  });

  it('renders client rows with formatted balance', () => {
    const rows = fixture.nativeElement.querySelectorAll('tr.clickable-row');
    expect(rows.length).toBe(2);
    const firstRowCells = rows[0].querySelectorAll('td');
    const cellTexts = Array.from(firstRowCells).map((c) => (c as HTMLElement).textContent?.trim());
    expect(cellTexts).toContain('$2.45M');
  });

  it('displays client count subtitle', () => {
    const subtitle = fixture.nativeElement.querySelector('mat-card-subtitle');
    expect(subtitle).toBeTruthy();
    expect(subtitle.textContent.trim()).toBe('2 clients');
  });

  it('has displayedColumns in the expected order', () => {
    expect(component.displayedColumns).toEqual([
      'id',
      'name',
      'status',
      'tier',
      'balance',
      'accountManager',
    ]);
  });

  it('dispatches loadClients on init', () => {
    const spy = jest.spyOn(store, 'dispatch');
    component.ngOnInit();
    expect(spy).toHaveBeenCalledWith(expect.objectContaining({ type: '[Clients] Load Clients' }));
  });

  it('snapshot: dashboard DOM structure', () => {
    expect(fixture.nativeElement.querySelector('.dashboard').innerHTML).toMatchSnapshot();
  });
});
