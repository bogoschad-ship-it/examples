# One Identity Manager Portal - Person Management Sample Application

A comprehensive sample application demonstrating how to build custom pages in One Identity Manager (OIM) Portal using Angular. This application provides complete CRUD (Create, Read, Update, Delete) operations for Person entities with search functionality.

## Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Prerequisites](#prerequisites)
- [Project Structure](#project-structure)
- [Installation](#installation)
- [Configuration](#configuration)
- [Components](#components)
- [Usage Guide](#usage-guide)
- [API Integration](#api-integration)
- [Styling](#styling)
- [Development](#development)
- [Deployment](#deployment)
- [Troubleshooting](#troubleshooting)

## Overview

This sample application demonstrates best practices for developing custom portal pages in One Identity Manager. It includes three main functional pages:

1. **Person Search** - Search for persons using name and central account
2. **Person Create** - Create new person entities in OIM
3. **Person Edit** - Edit existing person information

The application uses default OIM CSS classes and follows the standard OIM Portal development patterns.

## Features

- ✅ **Search Persons** - Filter by first name, last name, and central account
- ✅ **Pagination** - Handle large result sets efficiently
- ✅ **Create Person** - Form validation and auto-generation of central account
- ✅ **Edit Person** - Update person details with change detection
- ✅ **Delete Person** - Remove person entities with confirmation
- ✅ **Responsive Design** - Works on desktop and mobile devices
- ✅ **Error Handling** - Comprehensive error messages and validation
- ✅ **Loading States** - Visual feedback during API operations
- ✅ **Default OIM Styling** - Uses standard OIM Portal CSS classes

## Prerequisites

- Node.js (v16 or higher)
- npm (v8 or higher)
- Angular CLI (v15 or higher)
- One Identity Manager Portal (v9.0 or higher)
- Access to OIM API endpoints

## Project Structure

```
oim-portal-sample-app/
├── src/
│   ├── app/
│   │   ├── models/
│   │   │   └── person.model.ts          # Person data models and interfaces
│   │   ├── services/
│   │   │   └── person.service.ts        # Person API service
│   │   ├── person-search/
│   │   │   ├── person-search.component.ts
│   │   │   ├── person-search.component.html
│   │   │   └── person-search.component.scss
│   │   ├── person-create/
│   │   │   ├── person-create.component.ts
│   │   │   ├── person-create.component.html
│   │   │   └── person-create.component.scss
│   │   ├── person-edit/
│   │   │   ├── person-edit.component.ts
│   │   │   ├── person-edit.component.html
│   │   │   └── person-edit.component.scss
│   │   ├── app.component.ts
│   │   ├── app.component.html
│   │   ├── app.component.scss
│   │   └── app.module.ts
│   ├── main.ts
│   ├── index.html
│   └── styles.scss                       # Global styles and OIM CSS variables
├── package.json
├── tsconfig.json
├── angular.json
└── README.md
```

## Installation

1. **Clone or download this repository**

2. **Install dependencies:**

```bash
npm install
```

3. **Install OIM Portal packages:**

The application requires the OIM Portal packages. These should be installed from your OIM installation:

```bash
# If you have access to the OIM npm registry
npm install qbm-pkg-portal qer-pkg-portal
```

## Configuration

### API Endpoint Configuration

Update the API endpoint in `src/app/services/person.service.ts`:

```typescript
private readonly apiBase = '/api/portal'; // Update this to your OIM API base URL
```

### Authentication

The application assumes you have an authentication mechanism in place. You may need to:

1. Configure HTTP interceptors for authentication tokens
2. Set up CORS if running in development mode
3. Configure the OIM API URL in your environment files

Example environment configuration:

```typescript
// src/environments/environment.ts
export const environment = {
  production: false,
  apiUrl: 'https://your-oim-server/api/portal'
};
```

## Components

### 1. Person Search Component

**Location:** `src/app/person-search/`

**Features:**
- Search by First Name, Last Name, and Central Account
- Paginated results (20 per page)
- Click to edit functionality
- "Create New Person" button

**Key Code Sections:**

```typescript
// Search execution
performSearch(): void {
  const criteria: PersonSearchCriteria = {
    ...this.searchForm.value,
    StartIndex: this.currentPage * this.pageSize,
    PageSize: this.pageSize
  };

  this.personService.searchPersons(criteria).subscribe({
    next: (result) => {
      this.searchResults = result.Entities;
      this.totalCount = result.TotalCount;
    }
  });
}
```

**Usage:**
1. Enter search criteria in one or more fields
2. Click "Search" to execute the search
3. Click "Edit" on any result to edit that person
4. Use pagination controls for large result sets

### 2. Person Create Component

**Location:** `src/app/person-create/`

**Features:**
- Form validation for required fields
- Auto-generation of Central Account from name
- Email validation
- Success/error messaging
- Auto-navigation after successful creation

**Key Code Sections:**

```typescript
// Auto-generate central account
private generateCentralAccount(firstName: string, lastName: string): string {
  const cleanFirst = firstName.trim().toLowerCase();
  const cleanLast = lastName.trim().toLowerCase();
  return `${cleanFirst}.${cleanLast}`.replace(/[^a-z0-9.]/g, '');
}

// Create person
onSubmit(): void {
  const personData: Person = this.personForm.value;
  this.personService.createPerson(personData).subscribe({
    next: (createdPerson) => {
      this.successMessage = `Person created successfully!`;
      setTimeout(() => this.router.navigate(['/person-search']), 1500);
    }
  });
}
```

**Form Fields:**
- First Name* (required)
- Last Name* (required)
- Central Account* (required, auto-generated)
- Email Address (optional, validated)
- Internal Name (optional)
- Description (optional)
- Inactive checkbox

### 3. Person Edit Component

**Location:** `src/app/person-edit/`

**Features:**
- Load existing person data
- Change detection (Save button enabled only if changes detected)
- Read-only Central Account field
- Delete functionality with confirmation
- System information panel

**Key Code Sections:**

```typescript
// Load person data
private loadPerson(): void {
  this.personService.getPersonByUid(this.personUid).subscribe({
    next: (person) => {
      this.originalPerson = person;
      this.populateForm(person);
    }
  });
}

// Update person
onSubmit(): void {
  const updatedData: Partial<Person> = this.personForm.value;
  this.personService.updatePerson(this.personUid, updatedData).subscribe({
    next: (updatedPerson) => {
      this.successMessage = `Person updated successfully!`;
    }
  });
}
```

## Usage Guide

### Starting the Application

**Development mode:**

```bash
npm start
# or
ng serve
```

Navigate to `http://localhost:4200/`

**Production build:**

```bash
npm run build
# Output will be in dist/oim-portal-sample-app/
```

### Workflow Examples

#### Creating a New Person

1. Navigate to the application
2. Click "Create Person" in the navigation or on the search page
3. Fill in the required fields:
   - First Name: "John"
   - Last Name: "Doe"
   - Central Account will auto-populate as "john.doe"
4. Optionally add email, internal name, and description
5. Click "Create Person"
6. You'll be redirected to the search page after successful creation

#### Searching for Persons

1. On the search page, enter criteria:
   - First Name: "John"
   - Last Name: "Doe"
   - Central Account: "john.doe"
2. Click "Search"
3. Results will appear in a table below
4. Use pagination if there are more than 20 results

#### Editing a Person

1. From the search results, click "Edit" on a person
2. Modify the desired fields
3. The "Save Changes" button will enable when changes are detected
4. Click "Save Changes"
5. Confirmation message will appear

#### Deleting a Person

1. Navigate to the edit page for a person
2. Click the "Delete Person" button
3. Confirm the deletion in the popup
4. You'll be redirected to the search page

## API Integration

### Person Service

The `PersonService` (`src/app/services/person.service.ts`) handles all API communication:

**Available Methods:**

```typescript
// Search for persons
searchPersons(criteria: PersonSearchCriteria): Observable<PersonSearchResult>

// Get person by UID
getPersonByUid(uid: string): Observable<Person>

// Create new person
createPerson(person: Person): Observable<Person>

// Update existing person
updatePerson(uid: string, person: Partial<Person>): Observable<Person>

// Delete person
deletePerson(uid: string): Observable<void>

// Check account availability
checkCentralAccountAvailability(centralAccount: string): Observable<boolean>
```

### Expected API Endpoints

The application expects the following REST API endpoints:

```
GET    /api/portal/person              - Search persons (with query params)
GET    /api/portal/person/{uid}        - Get person by UID
POST   /api/portal/person              - Create new person
PUT    /api/portal/person/{uid}        - Update person
DELETE /api/portal/person/{uid}        - Delete person
GET    /api/portal/person/check-account/{account} - Check account availability
```

### Request/Response Examples

**Search Request:**
```
GET /api/portal/person?FirstName=John&LastName=Doe&StartIndex=0&PageSize=20
```

**Search Response:**
```json
{
  "Entities": [
    {
      "UID_Person": "uid-123-456",
      "FirstName": "John",
      "LastName": "Doe",
      "CentralAccount": "john.doe",
      "DefaultEMailAddress": "john.doe@example.com"
    }
  ],
  "TotalCount": 1
}
```

**Create Request:**
```json
{
  "FirstName": "John",
  "LastName": "Doe",
  "CentralAccount": "john.doe",
  "DefaultEMailAddress": "john.doe@example.com"
}
```

## Styling

### OIM Default CSS Classes

The application uses standard OIM Portal CSS classes with custom properties (CSS variables) for theming:

**Layout Classes:**
- `imx-page-wrapper` - Main page container
- `imx-page-header` - Page header
- `imx-page-content` - Main content area
- `imx-card` - Card container
- `imx-card-header` - Card header
- `imx-card-content` - Card content

**Form Classes:**
- `imx-form` - Form container
- `imx-form-row` - Form row (grid layout)
- `imx-form-field` - Form field container
- `imx-label` - Form label
- `imx-input` - Text input
- `imx-textarea` - Textarea
- `imx-checkbox` - Checkbox input

**Button Classes:**
- `imx-button` - Base button
- `imx-button-primary` - Primary action button
- `imx-button-secondary` - Secondary action button
- `imx-button-text` - Text button
- `imx-button-danger` - Destructive action button

**Table Classes:**
- `imx-table` - Table container
- `imx-table-row` - Table row
- `imx-pagination` - Pagination controls

**Message Classes:**
- `imx-message` - Message container
- `imx-message-error` - Error message
- `imx-message-success` - Success message

### CSS Variables

Customize the application appearance by modifying CSS variables in `src/styles.scss`:

```scss
:root {
  --imx-color-primary: #0066cc;
  --imx-color-secondary: #6c757d;
  --imx-color-accent: #28a745;
  --imx-color-error: #dc3545;
  // ... more variables
}
```

## Development

### Adding New Features

**Example: Adding a new field to Person:**

1. Update the model in `src/app/models/person.model.ts`:

```typescript
export interface Person {
  // ... existing fields
  PhoneNumber?: string;  // New field
}
```

2. Update the form in create/edit components:

```typescript
this.personForm = this.fb.group({
  // ... existing fields
  PhoneNumber: ['', Validators.pattern(/^\d{10}$/)]
});
```

3. Add the field to the HTML template:

```html
<div class="imx-form-field">
  <label class="imx-label" for="phoneNumber">Phone Number</label>
  <input id="phoneNumber" type="tel" class="imx-input" formControlName="PhoneNumber" />
</div>
```

### Testing

The application is structured to support unit testing with Jasmine/Karma:

```bash
npm test
```

**Example test for PersonService:**

```typescript
it('should search persons', (done) => {
  const criteria: PersonSearchCriteria = { FirstName: 'John' };
  service.searchPersons(criteria).subscribe(result => {
    expect(result.Entities.length).toBeGreaterThan(0);
    done();
  });
});
```

## Deployment

### Building for Production

```bash
ng build --configuration production
```

### Deploying to OIM Portal

1. Build the application
2. Copy the contents of `dist/oim-portal-sample-app/` to your OIM Portal web server
3. Configure the application in OIM Portal configuration
4. Register routes in the portal routing configuration
5. Set up appropriate permissions for accessing the pages

### Integration with OIM Portal

To integrate this application into your OIM Portal:

1. **Register the module** in your portal's main module
2. **Configure routes** in the portal routing
3. **Set up permissions** for menu items and routes
4. **Configure API proxy** if needed for CORS

Example integration in portal module:

```typescript
import { PersonSearchComponent } from './person-search/person-search.component';
import { PersonCreateComponent } from './person-create/person-create.component';
import { PersonEditComponent } from './person-edit/person-edit.component';

// Register routes
const routes: Routes = [
  {
    path: 'person',
    children: [
      { path: 'search', component: PersonSearchComponent },
      { path: 'create', component: PersonCreateComponent },
      { path: 'edit/:uid', component: PersonEditComponent }
    ]
  }
];
```

## Troubleshooting

### Common Issues

**Issue: "Cannot find module 'qbm-pkg-portal'"**

Solution: Ensure OIM Portal packages are installed. Contact your OIM administrator for access to the packages.

**Issue: CORS errors when calling API**

Solution: Configure your development proxy in `proxy.conf.json`:

```json
{
  "/api": {
    "target": "https://your-oim-server",
    "secure": false,
    "changeOrigin": true
  }
}
```

Then run: `ng serve --proxy-config proxy.conf.json`

**Issue: Form validation not working**

Solution: Ensure ReactiveFormsModule is imported in the module and the form controls are properly bound in the template.

**Issue: Styling doesn't match OIM Portal**

Solution: Verify that CSS variables in `styles.scss` match your OIM Portal theme. You may need to inspect the portal styles and copy the variable values.

### Debug Mode

Enable Angular debug mode to see detailed error messages:

```typescript
// main.ts
import { enableProdMode } from '@angular/core';

// Comment out for debugging
// enableProdMode();
```

### Browser Console

Check the browser console for detailed error messages. The application logs errors for:
- API failures
- Form validation issues
- Routing problems

## Best Practices

1. **Always validate input** - Use Angular's built-in validators
2. **Handle errors gracefully** - Show user-friendly error messages
3. **Provide loading states** - Use spinners during async operations
4. **Follow OIM naming conventions** - Use standard OIM field names
5. **Test thoroughly** - Test all CRUD operations before deployment
6. **Document changes** - Keep this README updated with modifications
7. **Use TypeScript types** - Leverage type safety throughout the application
8. **Follow Angular style guide** - Maintain code consistency

## Additional Resources

- [One Identity Manager Documentation](https://support.oneidentity.com/)
- [Angular Documentation](https://angular.io/docs)
- [TypeScript Documentation](https://www.typescriptlang.org/docs/)
- [Angular Forms Guide](https://angular.io/guide/forms-overview)
- [RxJS Documentation](https://rxjs.dev/)

## License

This is a sample application provided for educational purposes. Refer to your One Identity Manager license for usage terms.

## Support

For issues related to:
- **One Identity Manager**: Contact One Identity Support
- **This Sample App**: Refer to your development team or OIM administrator
- **Angular Framework**: See Angular documentation and community resources

---

**Version:** 1.0.0
**Last Updated:** 2026-02-15
**Author:** One Identity Manager Development Team
