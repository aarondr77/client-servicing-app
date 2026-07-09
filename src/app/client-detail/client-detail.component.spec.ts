import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { ActivatedRoute } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { provideMockStore } from '@ngrx/store/testing';
import { of } from 'rxjs';
import { LegacySparklineModule } from '@bofa/legacy-sparkline-widget';
import { Client } from '../models';
import { clientsAdapter, initialState } from '../store/clients/clients.reducer';
import { SharedModule } from '../shared/shared.module';
import { ClientDetailComponent } from './client-detail.component';

/**
 * Characterization baseline for the C1 (@angular/flex-layout) and C2
 * (Angular Material + branded SCSS) judgment cells on the client-detail
 * screen. Locks the branded DOM contract on Angular 14 — legacy Material
 * class names (`mat-card`, `mat-raised-button`), the flex-layout row
 * container, the currency-compact formatting, and the legacy sparkline SVG
 * output — so the v15 MDC migration must hold parity via the legacy bridge.
 * (Knowledge: Decision policies 5 & 6 — hold pixel/DOM parity on branded
 * screens with a regression oracle; replace flex-layout only with a baseline.)
 */
const client: Client = {
  id: 'CLT-1001',
  name: 'Acme Holdings LLC',
  status: 'Active',
  tier: 'Premier',
  accountManager: 'Sarah Chen',
  balance: 2450000,
  lastContact: '2024-03-15',
  balanceHistory: [2100000, 2180000, 2250000, 2310000, 2380000, 2420000, 2450000],
};

const loadedClients = clientsAdapter.setAll([client], {
  ...initialState,
  loaded: true,
  loading: false,
});

describe('ClientDetailComponent (characterization baseline)', () => {
  let fixture: ComponentFixture<ClientDetailComponent>;
  let el: HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ClientDetailComponent],
      imports: [NoopAnimationsModule, RouterTestingModule, SharedModule, LegacySparklineModule],
      providers: [
        provideMockStore({ initialState: { clients: loadedClients } }),
        {
          provide: ActivatedRoute,
          useValue: {
            snapshot: { paramMap: { get: () => 'CLT-1001' } },
            paramMap: of({ get: () => 'CLT-1001' }),
          },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(ClientDetailComponent);
    fixture.detectChanges();
    el = fixture.nativeElement as HTMLElement;
  });

  it('renders the branded page with the selected client', () => {
    expect(el.querySelector('[data-testid="client-detail-page"]')).toBeTruthy();
    expect(el.querySelector('mat-card-title')?.textContent).toContain('Acme Holdings LLC');
    expect(el.querySelector('mat-card-subtitle')?.textContent).toContain('CLT-1001');
    expect(el.querySelector('mat-card-subtitle')?.textContent).toContain('Premier tier');
  });

  it('keeps legacy Material class names (MDC parity guard for the v15 hop)', () => {
    expect(el.querySelectorAll('.mat-card.client-detail-header-card').length).toBe(1);
    const badge = el.querySelector('[data-testid="client-status-badge"]') as HTMLElement;
    expect(badge.classList).toContain('mat-raised-button');
    expect(badge.classList).toContain('active');
  });

  // C1 guard. At the Angular-14 baseline this asserted flex-layout's inline
  // style output (`header.style.flexDirection === 'row'`). At 15->16 the
  // @angular/flex-layout directive is replaced by scoped component CSS (KB-6),
  // so the row layout is no longer an inline style and jsdom does not apply
  // component stylesheets. The observable layout parity is now enforced by the
  // Cypress visual-regression snapshot (client-detail-branded); this unit guard
  // pins the surviving structural contract: the flex container and its two
  // space-between children (nav group + status badge) in order.
  it('keeps the header flex container contract (C1 guard)', () => {
    const header = el.querySelector('.client-detail-header') as HTMLElement;
    expect(header).toBeTruthy();
    const children = Array.from(header.children);
    expect(children.length).toBe(2);
    expect(children[0].querySelector('[data-testid="back-btn"]')).toBeTruthy();
    expect(children[1].getAttribute('data-testid')).toBe('client-status-badge');
  });

  it('formats the balance with the currency-compact pipe', () => {
    const values = Array.from(el.querySelectorAll('.value')).map((n) => n.textContent?.trim());
    expect(values).toContain('$2.45M');
  });

  it('renders the legacy sparkline SVG (snapshot of deterministic output)', () => {
    const svg = el.querySelector('[data-testid="legacy-sparkline"]') as SVGElement;
    expect(svg).toBeTruthy();
    expect(svg.querySelectorAll('circle').length).toBe(client.balanceHistory.length);
    expect(svg.querySelector('polyline')?.getAttribute('points')).toMatchSnapshot();
  });
});
