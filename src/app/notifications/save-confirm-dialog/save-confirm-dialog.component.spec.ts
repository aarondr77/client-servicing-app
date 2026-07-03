import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import {
  MatLegacyDialogModule as MatDialogModule,
  MatLegacyDialogRef as MatDialogRef,
} from '@angular/material/legacy-dialog';
import { MatLegacyButtonModule as MatButtonModule } from '@angular/material/legacy-button';
import { SaveConfirmDialogComponent } from './save-confirm-dialog.component';

describe('SaveConfirmDialogComponent — characterization baseline', () => {
  let fixture: ComponentFixture<SaveConfirmDialogComponent>;
  let component: SaveConfirmDialogComponent;
  let dialogRefSpy: { close: jest.Mock };

  beforeEach(async () => {
    dialogRefSpy = { close: jest.fn() };

    await TestBed.configureTestingModule({
      declarations: [SaveConfirmDialogComponent],
      imports: [NoopAnimationsModule, MatDialogModule, MatButtonModule],
      providers: [{ provide: MatDialogRef, useValue: dialogRefSpy }],
    }).compileComponents();

    fixture = TestBed.createComponent(SaveConfirmDialogComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('renders the dialog title', () => {
    const title = fixture.nativeElement.querySelector('[mat-dialog-title]');
    expect(title.textContent.trim()).toBe('Save preferences?');
  });

  it('renders the confirmation message', () => {
    const content = fixture.nativeElement.querySelector('#save-dialog-desc');
    expect(content.textContent.trim()).toBe(
      'Your notification settings will be updated immediately.'
    );
  });

  it('renders Cancel and Confirm buttons', () => {
    const buttons = fixture.nativeElement.querySelectorAll('button');
    const texts = Array.from(buttons).map((b) => (b as HTMLElement).textContent?.trim());
    expect(texts).toContain('Cancel');
    expect(texts).toContain('Confirm');
  });

  it('confirm() closes the dialog with true', () => {
    component.confirm();
    expect(dialogRefSpy.close).toHaveBeenCalledWith(true);
  });
});
