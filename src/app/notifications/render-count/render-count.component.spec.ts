import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RenderCountComponent } from './render-count.component';
import { NotificationBatchService } from '../notification-batch.service';

describe('RenderCountComponent — characterization baseline (C3)', () => {
  let fixture: ComponentFixture<RenderCountComponent>;
  let component: RenderCountComponent;
  let batchService: NotificationBatchService;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [RenderCountComponent],
      providers: [NotificationBatchService],
    }).compileComponents();

    batchService = TestBed.inject(NotificationBatchService);
    batchService.resetCounters();
    fixture = TestBed.createComponent(RenderCountComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('initializes with render count of 1 after first detectChanges', () => {
    expect(component.renderCount).toBe(1);
  });

  it('initializes with handler count of 0', () => {
    expect(component.handlerCount).toBe(0);
  });

  it('displays render count in the DOM', () => {
    const el = fixture.nativeElement.querySelector('[data-testid="render-count"]');
    expect(el.textContent).toContain('Renders: 1');
  });

  it('displays handler count in the DOM', () => {
    const el = fixture.nativeElement.querySelector('[data-testid="handler-count"]');
    expect(el.textContent).toContain('Handlers: 0');
  });

  it('increments handler count on parent click', () => {
    component.onParentClick();
    fixture.detectChanges();
    expect(component.handlerCount).toBe(1);
    const el = fixture.nativeElement.querySelector('[data-testid="handler-count"]');
    expect(el.textContent).toContain('Handlers: 1');
  });

  it('onChildClick triggers 5 rapid toggles and increments handler count by 5', () => {
    const event = { target: document.createElement('button') } as unknown as Event;
    component.onChildClick(event);
    fixture.detectChanges();
    expect(batchService.getHandlerInvocationCount()).toBe(5);
  });

  it('onChildClick with bubble-zone parent also triggers onParentClick', () => {
    const bubbleZone = document.createElement('div');
    bubbleZone.classList.add('bubble-zone');
    const button = document.createElement('button');
    bubbleZone.appendChild(button);
    const event = { target: button } as unknown as Event;

    component.onChildClick(event);
    fixture.detectChanges();
    expect(batchService.getHandlerInvocationCount()).toBe(6);
  });

  it('render count increments with each refreshCounts call path', () => {
    component.onParentClick();
    component.onParentClick();
    fixture.detectChanges();
    expect(component.renderCount).toBe(3);
  });
});
