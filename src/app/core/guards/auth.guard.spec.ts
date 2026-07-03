import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { provideMockStore, MockStore } from '@ngrx/store/testing';
import { firstValueFrom } from 'rxjs';
import { AuthGuard } from './auth.guard';
import { initialState } from '../../store/auth/auth.reducer';

describe('AuthGuard — characterization baseline', () => {
  let guard: AuthGuard;
  let store: MockStore;
  let router: Router;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [RouterTestingModule.withRoutes([])],
      providers: [
        AuthGuard,
        provideMockStore({
          initialState: { auth: initialState },
        }),
      ],
    });

    guard = TestBed.inject(AuthGuard);
    store = TestBed.inject(MockStore);
    router = TestBed.inject(Router);
  });

  it('returns UrlTree to /login when user is not authenticated', async () => {
    const result = await firstValueFrom(guard.canActivate());
    expect(result).toEqual(router.createUrlTree(['/login']));
  });

  it('returns true when user is authenticated', async () => {
    store.setState({
      auth: {
        ...initialState,
        user: { username: 'analyst', token: 'tok', displayName: 'A' },
      },
    });
    const result = await firstValueFrom(guard.canActivate());
    expect(result).toBe(true);
  });
});
