import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { RenderCountComponent } from './render-count.component';
import { NotificationBatchService } from '../notification-batch.service';

/**
 * Characterization baseline for the C3 event-timing specimen component
 * (untested at baseline). Locks the handler-invocation vs render-cycle
 * counting behavior on Angular 14 before any hop. (Knowledge: Decision
 * policy 8 — pin silent timing behavior with a characterization test first.)
 */
describe('RenderCountComponent (characterization baseline)', () => {
  let fixture: ComponentFixture<RenderCountComponent>;
  let service: NotificationBatchService;

  const text = (testId: string): string =>
    fixture.debugElement
      .query(By.css(`[data-testid="${testId}"]`))
      .nativeElement.textContent.trim();

  const click = (testId: string): void => {
    fixture.debugElement.query(By.css(`[data-testid="${testId}"]`)).nativeElement.click();
    fixture.detectChanges();
  };

  beforeEach(() => {
    TestBed.configureTestingModule({ declarations: [RenderCountComponent] });
    service = TestBed.inject(NotificationBatchService);
    service.resetCounters();
    fixture = TestBed.createComponent(RenderCountComponent);
    fixture.detectChanges();
  });

  it('renders one render cycle and zero handlers on init', () => {
    expect(text('render-count')).toBe('Renders: 1');
    expect(text('handler-count')).toBe('Handlers: 0');
  });

  it('records five handler invocations on a rapid-toggle burst (button not in bubble zone)', () => {
    click('rapid-toggle-btn');
    expect(text('handler-count')).toBe('Handlers: 5');
    expect(text('render-count')).toBe('Renders: 2');
  });

  it('records one handler invocation on a parent bubble-zone click', () => {
    click('bubble-zone');
    expect(text('handler-count')).toBe('Handlers: 1');
    expect(text('render-count')).toBe('Renders: 2');
  });

  it('accumulates counts across successive interactions', () => {
    click('rapid-toggle-btn');
    click('bubble-zone');
    expect(text('handler-count')).toBe('Handlers: 6');
    expect(text('render-count')).toBe('Renders: 3');
  });
});
