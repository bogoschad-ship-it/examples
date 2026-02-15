# Development Guide - OIM Portal Person Management

This guide provides detailed information for developers working on the OIM Portal Person Management sample application.

## Table of Contents

- [Getting Started](#getting-started)
- [Development Environment Setup](#development-environment-setup)
- [Project Architecture](#project-architecture)
- [Coding Standards](#coding-standards)
- [Component Development](#component-development)
- [Service Development](#service-development)
- [Testing](#testing)
- [Debugging](#debugging)
- [Common Tasks](#common-tasks)
- [Performance Optimization](#performance-optimization)
- [Security Considerations](#security-considerations)

## Getting Started

### Prerequisites

Ensure you have the following installed:

```bash
node --version  # v16 or higher
npm --version   # v8 or higher
ng version      # Angular CLI 15 or higher
```

### Initial Setup

1. **Clone the repository**

2. **Install dependencies:**

```bash
npm install
```

3. **Configure environment:**

Create environment files:

```bash
# src/environments/environment.ts (development)
export const environment = {
  production: false,
  apiUrl: 'http://localhost:8080/api/portal',
  enableDebugMode: true
};

# src/environments/environment.prod.ts (production)
export const environment = {
  production: true,
  apiUrl: '/api/portal',
  enableDebugMode: false
};
```

4. **Start development server:**

```bash
npm start
```

## Development Environment Setup

### Recommended IDE

**Visual Studio Code** with the following extensions:

- Angular Language Service
- ESLint
- Prettier
- Angular Snippets
- GitLens

### VS Code Settings

Create `.vscode/settings.json`:

```json
{
  "editor.formatOnSave": true,
  "editor.defaultFormatter": "esbenp.prettier-vscode",
  "typescript.tsdk": "node_modules/typescript/lib",
  "[typescript]": {
    "editor.defaultFormatter": "esbenp.prettier-vscode"
  },
  "[html]": {
    "editor.defaultFormatter": "esbenp.prettier-vscode"
  },
  "[scss]": {
    "editor.defaultFormatter": "esbenp.prettier-vscode"
  }
}
```

### Proxy Configuration for Development

Create `proxy.conf.json` in the root:

```json
{
  "/api": {
    "target": "https://your-oim-server.com",
    "secure": false,
    "changeOrigin": true,
    "logLevel": "debug"
  }
}
```

Update `angular.json` to use the proxy:

```json
{
  "serve": {
    "options": {
      "proxyConfig": "proxy.conf.json"
    }
  }
}
```

## Project Architecture

### Folder Structure

```
src/app/
├── models/              # Data models and interfaces
├── services/            # API services and business logic
├── person-search/       # Person search feature
├── person-create/       # Person create feature
├── person-edit/         # Person edit feature
├── shared/              # Shared components and utilities (future)
└── app.module.ts        # Root module
```

### Architecture Patterns

**1. Component-Service Pattern**

Components handle presentation, services handle data:

```
Component → Service → API
         ← Observable ←
```

**2. Reactive Forms**

Use Angular Reactive Forms for all forms:

```typescript
this.personForm = this.fb.group({
  FirstName: ['', [Validators.required]],
  LastName: ['', [Validators.required]]
});
```

**3. RxJS Observables**

All async operations use Observables:

```typescript
this.personService.searchPersons(criteria).subscribe({
  next: (result) => { /* handle success */ },
  error: (error) => { /* handle error */ }
});
```

## Coding Standards

### TypeScript

**1. Use strict mode:**

```typescript
// tsconfig.json
{
  "compilerOptions": {
    "strict": true
  }
}
```

**2. Type everything:**

```typescript
// Good
const count: number = 10;
function getName(person: Person): string {
  return person.FirstName;
}

// Avoid
const count = 10;
function getName(person: any): any {
  return person.FirstName;
}
```

**3. Use interfaces for object types:**

```typescript
interface Person {
  FirstName: string;
  LastName: string;
}
```

### Angular Components

**1. Component naming:**

```
person-search.component.ts
person-search.component.html
person-search.component.scss
person-search.component.spec.ts
```

**2. Component structure:**

```typescript
@Component({
  selector: 'app-person-search',
  templateUrl: './person-search.component.html',
  styleUrls: ['./person-search.component.scss']
})
export class PersonSearchComponent implements OnInit {
  // Public properties first
  searchResults: Person[] = [];

  // Then private properties
  private destroyed$ = new Subject<void>();

  // Constructor
  constructor(private personService: PersonService) {}

  // Lifecycle hooks
  ngOnInit(): void {
    this.loadData();
  }

  ngOnDestroy(): void {
    this.destroyed$.next();
    this.destroyed$.complete();
  }

  // Public methods
  search(): void { }

  // Private methods
  private loadData(): void { }
}
```

### HTML Templates

**1. Use semantic HTML:**

```html
<!-- Good -->
<button type="button" class="imx-button">Click</button>

<!-- Avoid -->
<div (click)="onClick()">Click</div>
```

**2. Use structural directives properly:**

```html
<!-- Good -->
<div *ngIf="searchResults.length > 0">
  <table>...</table>
</div>

<!-- Avoid -->
<div [hidden]="searchResults.length === 0">
  <table>...</table>
</div>
```

### SCSS Styling

**1. Use BEM-like naming:**

```scss
.imx-card {
  &__header { }
  &__content { }
  &--highlighted { }
}
```

**2. Use CSS variables:**

```scss
.imx-button {
  background-color: var(--imx-color-primary);
  color: white;
}
```

## Component Development

### Creating a New Component

```bash
ng generate component person-detail
```

### Component Template

```typescript
import { Component, OnInit, OnDestroy } from '@angular/core';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';

@Component({
  selector: 'app-person-detail',
  templateUrl: './person-detail.component.html',
  styleUrls: ['./person-detail.component.scss']
})
export class PersonDetailComponent implements OnInit, OnDestroy {
  private destroyed$ = new Subject<void>();

  constructor() { }

  ngOnInit(): void {
    // Initialization logic
  }

  ngOnDestroy(): void {
    this.destroyed$.next();
    this.destroyed$.complete();
  }
}
```

### Form Validation

**Custom Validator Example:**

```typescript
import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

export function centralAccountValidator(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const value = control.value;
    if (!value) {
      return null;
    }

    const valid = /^[a-z0-9.]+$/.test(value);
    return valid ? null : { invalidCentralAccount: true };
  };
}

// Usage
this.personForm = this.fb.group({
  CentralAccount: ['', [Validators.required, centralAccountValidator()]]
});
```

## Service Development

### Creating a New Service

```bash
ng generate service services/person
```

### Service Template

```typescript
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class PersonService {
  private readonly apiBase = environment.apiUrl;

  constructor(private http: HttpClient) { }

  getPerson(uid: string): Observable<Person> {
    return this.http.get<Person>(`${this.apiBase}/person/${uid}`);
  }
}
```

### Error Handling in Services

```typescript
import { catchError } from 'rxjs/operators';
import { throwError } from 'rxjs';

getPerson(uid: string): Observable<Person> {
  return this.http.get<Person>(`${this.apiBase}/person/${uid}`).pipe(
    catchError(error => {
      console.error('Error fetching person:', error);
      return throwError(() => new Error('Failed to fetch person'));
    })
  );
}
```

## Testing

### Unit Testing Components

```typescript
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PersonSearchComponent } from './person-search.component';
import { PersonService } from '../services/person.service';
import { of } from 'rxjs';

describe('PersonSearchComponent', () => {
  let component: PersonSearchComponent;
  let fixture: ComponentFixture<PersonSearchComponent>;
  let personService: jasmine.SpyObj<PersonService>;

  beforeEach(() => {
    const personServiceSpy = jasmine.createSpyObj('PersonService', ['searchPersons']);

    TestBed.configureTestingModule({
      declarations: [PersonSearchComponent],
      providers: [
        { provide: PersonService, useValue: personServiceSpy }
      ]
    });

    fixture = TestBed.createComponent(PersonSearchComponent);
    component = fixture.componentInstance;
    personService = TestBed.inject(PersonService) as jasmine.SpyObj<PersonService>;
  });

  it('should search for persons', () => {
    const mockResult = {
      Entities: [{ FirstName: 'John', LastName: 'Doe' }],
      TotalCount: 1
    };
    personService.searchPersons.and.returnValue(of(mockResult));

    component.performSearch();

    expect(personService.searchPersons).toHaveBeenCalled();
    expect(component.searchResults.length).toBe(1);
  });
});
```

### Running Tests

```bash
# Run all tests
npm test

# Run tests with code coverage
npm test -- --code-coverage

# Run tests in headless mode (CI)
npm test -- --watch=false --browsers=ChromeHeadless
```

## Debugging

### Browser DevTools

1. Open Chrome DevTools (F12)
2. Go to Sources tab
3. Set breakpoints in TypeScript code
4. Inspect network requests in Network tab

### Angular DevTools

Install Angular DevTools extension for Chrome/Edge:

```
https://angular.io/guide/devtools
```

### Debug Configuration for VS Code

Create `.vscode/launch.json`:

```json
{
  "version": "0.2.0",
  "configurations": [
    {
      "type": "chrome",
      "request": "launch",
      "name": "Chrome",
      "url": "http://localhost:4200",
      "webRoot": "${workspaceFolder}"
    }
  ]
}
```

### Logging

Use structured logging:

```typescript
// Development
if (!environment.production) {
  console.log('Person search criteria:', criteria);
}

// Production - use proper logging service
this.logger.debug('Person search criteria', { criteria });
```

## Common Tasks

### Adding a New Field to Person

1. **Update the model:**

```typescript
// src/app/models/person.model.ts
export interface Person {
  // ... existing fields
  PhoneNumber?: string;
}
```

2. **Update the form:**

```typescript
// person-create.component.ts
this.personForm = this.fb.group({
  // ... existing fields
  PhoneNumber: ['', Validators.pattern(/^\d{10}$/)]
});
```

3. **Update the template:**

```html
<!-- person-create.component.html -->
<div class="imx-form-field">
  <label class="imx-label" for="phoneNumber">Phone Number</label>
  <input id="phoneNumber" type="tel" class="imx-input" formControlName="PhoneNumber" />
</div>
```

### Adding a New Route

1. **Update routing in app.module.ts:**

```typescript
RouterModule.forRoot([
  { path: 'person-detail/:uid', component: PersonDetailComponent }
])
```

2. **Navigate programmatically:**

```typescript
this.router.navigate(['/person-detail', person.UID_Person]);
```

### Adding a New API Endpoint

1. **Update the service:**

```typescript
// person.service.ts
getPersonDepartment(uid: string): Observable<Department> {
  return this.http.get<Department>(`${this.apiBase}/person/${uid}/department`);
}
```

2. **Use in component:**

```typescript
this.personService.getPersonDepartment(this.personUid).subscribe(dept => {
  this.department = dept;
});
```

## Performance Optimization

### Change Detection Strategy

Use OnPush strategy for better performance:

```typescript
@Component({
  selector: 'app-person-list',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class PersonListComponent { }
```

### TrackBy Function

Use trackBy for ngFor loops:

```typescript
trackByPersonUid(index: number, person: Person): string {
  return person.UID_Person || '';
}
```

```html
<tr *ngFor="let person of searchResults; trackBy: trackByPersonUid">
```

### Lazy Loading

Implement lazy loading for large modules:

```typescript
const routes: Routes = [
  {
    path: 'person',
    loadChildren: () => import('./person/person.module').then(m => m.PersonModule)
  }
];
```

### Unsubscribe from Observables

Always unsubscribe to prevent memory leaks:

```typescript
private destroyed$ = new Subject<void>();

ngOnInit(): void {
  this.personService.searchPersons(criteria)
    .pipe(takeUntil(this.destroyed$))
    .subscribe(result => { });
}

ngOnDestroy(): void {
  this.destroyed$.next();
  this.destroyed$.complete();
}
```

## Security Considerations

### Input Validation

Always validate user input:

```typescript
this.personForm = this.fb.group({
  FirstName: ['', [
    Validators.required,
    Validators.maxLength(100),
    Validators.pattern(/^[a-zA-Z\s-']+$/)
  ]]
});
```

### XSS Prevention

Angular sanitizes by default, but be careful with:

```html
<!-- Safe -->
<div>{{ person.FirstName }}</div>

<!-- Unsafe - avoid -->
<div [innerHTML]="userInput"></div>
```

### CSRF Protection

Ensure CSRF tokens are included in requests:

```typescript
// HTTP interceptor
import { HttpInterceptor } from '@angular/common/http';

export class CsrfInterceptor implements HttpInterceptor {
  intercept(req: HttpRequest<any>, next: HttpHandler) {
    const token = this.getCsrfToken();
    const authReq = req.clone({
      headers: req.headers.set('X-CSRF-TOKEN', token)
    });
    return next.handle(authReq);
  }
}
```

### Authentication

Implement JWT token handling:

```typescript
export class AuthInterceptor implements HttpInterceptor {
  intercept(req: HttpRequest<any>, next: HttpHandler) {
    const token = localStorage.getItem('auth_token');
    if (token) {
      const authReq = req.clone({
        headers: req.headers.set('Authorization', `Bearer ${token}`)
      });
      return next.handle(authReq);
    }
    return next.handle(req);
  }
}
```

---

## Best Practices Checklist

- [ ] Use TypeScript strict mode
- [ ] Type all variables and functions
- [ ] Implement proper error handling
- [ ] Add loading states for async operations
- [ ] Validate all user input
- [ ] Unsubscribe from observables
- [ ] Use OnPush change detection where possible
- [ ] Implement trackBy for lists
- [ ] Write unit tests for critical functionality
- [ ] Use semantic HTML
- [ ] Follow accessibility guidelines (ARIA labels, etc.)
- [ ] Implement proper logging
- [ ] Handle edge cases (empty states, errors, etc.)
- [ ] Document complex logic
- [ ] Use CSS variables for theming
- [ ] Optimize bundle size

---

**Last Updated:** 2026-02-15
