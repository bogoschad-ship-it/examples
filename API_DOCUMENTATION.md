# API Documentation - Person Management

This document provides detailed information about the API endpoints used by the OIM Portal Person Management Sample Application.

## Base URL

```
/api/portal
```

## Authentication

All API requests require authentication. The application assumes you have configured authentication through:
- HTTP Interceptors with Bearer tokens
- Session-based authentication
- OAuth 2.0

Include the authentication token in the request headers:

```
Authorization: Bearer <your-token>
```

## Endpoints

### 1. Search Persons

Search for person entities based on various criteria.

**Endpoint:** `GET /api/portal/person`

**Query Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| FirstName | string | No | Filter by first name (partial match) |
| LastName | string | No | Filter by last name (partial match) |
| CentralAccount | string | No | Filter by central account (partial match) |
| DefaultEMailAddress | string | No | Filter by email address |
| StartIndex | number | No | Pagination start index (default: 0) |
| PageSize | number | No | Number of results per page (default: 20) |

**Request Example:**

```http
GET /api/portal/person?FirstName=John&LastName=Doe&StartIndex=0&PageSize=20
```

**Response:**

```json
{
  "Entities": [
    {
      "UID_Person": "QER-46a1eebe6efab54ba293f83b56ea4f02",
      "XObjectKey": "<Key><T>Person</T><P>QER-46a1eebe6efab54ba293f83b56ea4f02</P></Key>",
      "FirstName": "John",
      "LastName": "Doe",
      "CentralAccount": "john.doe",
      "DefaultEMailAddress": "john.doe@example.com",
      "InternalName": "JD001",
      "IsInActive": false,
      "Description": "IT Department Manager",
      "UID_Department": "QER-dept-123",
      "ValidFrom": "2024-01-01T00:00:00Z",
      "ValidUntil": null
    }
  ],
  "TotalCount": 1
}
```

**Response Fields:**

| Field | Type | Description |
|-------|------|-------------|
| Entities | Array | Array of Person objects |
| TotalCount | number | Total number of matching entities |

**Status Codes:**

- `200 OK` - Success
- `400 Bad Request` - Invalid query parameters
- `401 Unauthorized` - Authentication required
- `403 Forbidden` - Insufficient permissions
- `500 Internal Server Error` - Server error

---

### 2. Get Person by UID

Retrieve a specific person by their unique identifier.

**Endpoint:** `GET /api/portal/person/{uid}`

**Path Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| uid | string | Yes | Person UID |

**Request Example:**

```http
GET /api/portal/person/QER-46a1eebe6efab54ba293f83b56ea4f02
```

**Response:**

```json
{
  "UID_Person": "QER-46a1eebe6efab54ba293f83b56ea4f02",
  "XObjectKey": "<Key><T>Person</T><P>QER-46a1eebe6efab54ba293f83b56ea4f02</P></Key>",
  "FirstName": "John",
  "LastName": "Doe",
  "CentralAccount": "john.doe",
  "DefaultEMailAddress": "john.doe@example.com",
  "InternalName": "JD001",
  "IsInActive": false,
  "Description": "IT Department Manager",
  "UID_Department": "QER-dept-123",
  "UID_OrgRuler": "QER-org-456",
  "ValidFrom": "2024-01-01T00:00:00Z",
  "ValidUntil": null
}
```

**Status Codes:**

- `200 OK` - Success
- `401 Unauthorized` - Authentication required
- `403 Forbidden` - Insufficient permissions
- `404 Not Found` - Person not found
- `500 Internal Server Error` - Server error

---

### 3. Create Person

Create a new person entity in OIM.

**Endpoint:** `POST /api/portal/person`

**Request Headers:**

```
Content-Type: application/json
```

**Request Body:**

```json
{
  "FirstName": "Jane",
  "LastName": "Smith",
  "CentralAccount": "jane.smith",
  "DefaultEMailAddress": "jane.smith@example.com",
  "InternalName": "JS001",
  "Description": "Software Developer",
  "IsInActive": false
}
```

**Required Fields:**

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| FirstName | string | Yes | Person's first name (max 100 chars) |
| LastName | string | Yes | Person's last name (max 100 chars) |
| CentralAccount | string | Yes | Unique central account (max 50 chars) |

**Optional Fields:**

| Field | Type | Description |
|-------|------|-------------|
| DefaultEMailAddress | string | Email address (must be valid email format) |
| InternalName | string | Internal identifier (max 100 chars) |
| Description | string | Description (max 500 chars) |
| IsInActive | boolean | Inactive flag (default: false) |
| UID_Department | string | Department UID |
| UID_OrgRuler | string | Organization ruler UID |
| ValidFrom | string | Valid from date (ISO 8601 format) |
| ValidUntil | string | Valid until date (ISO 8601 format) |

**Response:**

```json
{
  "UID_Person": "QER-new-generated-uid",
  "XObjectKey": "<Key><T>Person</T><P>QER-new-generated-uid</P></Key>",
  "FirstName": "Jane",
  "LastName": "Smith",
  "CentralAccount": "jane.smith",
  "DefaultEMailAddress": "jane.smith@example.com",
  "InternalName": "JS001",
  "IsInActive": false,
  "Description": "Software Developer"
}
```

**Status Codes:**

- `201 Created` - Person created successfully
- `400 Bad Request` - Invalid request body or validation errors
- `401 Unauthorized` - Authentication required
- `403 Forbidden` - Insufficient permissions
- `409 Conflict` - Central account already exists
- `500 Internal Server Error` - Server error

**Validation Errors:**

```json
{
  "error": {
    "message": "Validation failed",
    "errors": [
      {
        "field": "CentralAccount",
        "message": "Central account 'jane.smith' already exists"
      }
    ]
  }
}
```

---

### 4. Update Person

Update an existing person entity.

**Endpoint:** `PUT /api/portal/person/{uid}`

**Path Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| uid | string | Yes | Person UID |

**Request Headers:**

```
Content-Type: application/json
```

**Request Body:**

You can include only the fields you want to update (partial update):

```json
{
  "FirstName": "Jane",
  "DefaultEMailAddress": "jane.smith.new@example.com",
  "Description": "Senior Software Developer"
}
```

**Updateable Fields:**

- FirstName
- LastName
- DefaultEMailAddress
- InternalName
- Description
- IsInActive
- UID_Department
- UID_OrgRuler
- ValidFrom
- ValidUntil

**Non-Updateable Fields:**

- UID_Person (read-only)
- CentralAccount (usually read-only after creation)
- XObjectKey (system-generated)

**Response:**

```json
{
  "UID_Person": "QER-46a1eebe6efab54ba293f83b56ea4f02",
  "FirstName": "Jane",
  "LastName": "Smith",
  "CentralAccount": "jane.smith",
  "DefaultEMailAddress": "jane.smith.new@example.com",
  "Description": "Senior Software Developer",
  "IsInActive": false
}
```

**Status Codes:**

- `200 OK` - Person updated successfully
- `400 Bad Request` - Invalid request body or validation errors
- `401 Unauthorized` - Authentication required
- `403 Forbidden` - Insufficient permissions
- `404 Not Found` - Person not found
- `500 Internal Server Error` - Server error

---

### 5. Delete Person

Delete a person entity from OIM.

**Endpoint:** `DELETE /api/portal/person/{uid}`

**Path Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| uid | string | Yes | Person UID |

**Request Example:**

```http
DELETE /api/portal/person/QER-46a1eebe6efab54ba293f83b56ea4f02
```

**Response:**

```
204 No Content
```

**Status Codes:**

- `204 No Content` - Person deleted successfully
- `401 Unauthorized` - Authentication required
- `403 Forbidden` - Insufficient permissions (cannot delete)
- `404 Not Found` - Person not found
- `409 Conflict` - Person has dependencies and cannot be deleted
- `500 Internal Server Error` - Server error

**Error Response for Dependencies:**

```json
{
  "error": {
    "message": "Cannot delete person",
    "details": "Person has active assignments and cannot be deleted"
  }
}
```

---

### 6. Check Central Account Availability

Check if a central account is available for use.

**Endpoint:** `GET /api/portal/person/check-account/{centralAccount}`

**Path Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| centralAccount | string | Yes | Central account to check |

**Request Example:**

```http
GET /api/portal/person/check-account/john.doe
```

**Response:**

```json
{
  "Available": false
}
```

**Response Fields:**

| Field | Type | Description |
|-------|------|-------------|
| Available | boolean | true if account is available, false if already exists |

**Status Codes:**

- `200 OK` - Success
- `400 Bad Request` - Invalid account format
- `401 Unauthorized` - Authentication required
- `500 Internal Server Error` - Server error

---

## Data Models

### Person Object

```typescript
interface Person {
  // System properties (read-only)
  UID_Person?: string;
  XObjectKey?: string;

  // Basic properties
  FirstName: string;           // Required, max 100 chars
  LastName: string;            // Required, max 100 chars
  CentralAccount?: string;     // Required for create, max 50 chars

  // Contact information
  DefaultEMailAddress?: string; // Optional, must be valid email
  InternalName?: string;       // Optional, max 100 chars

  // Status
  IsInActive?: boolean;        // Optional, default false

  // Additional properties
  Description?: string;        // Optional, max 500 chars

  // Organizational structure
  UID_Department?: string;     // Optional
  UID_OrgRuler?: string;      // Optional

  // Lifecycle
  ValidFrom?: Date;           // Optional
  ValidUntil?: Date;          // Optional
}
```

### PersonSearchCriteria

```typescript
interface PersonSearchCriteria {
  FirstName?: string;
  LastName?: string;
  CentralAccount?: string;
  DefaultEMailAddress?: string;
  StartIndex?: number;    // Default: 0
  PageSize?: number;      // Default: 20
}
```

### PersonSearchResult

```typescript
interface PersonSearchResult {
  Entities: Person[];
  TotalCount: number;
}
```

---

## Error Handling

### Standard Error Response Format

All error responses follow this structure:

```json
{
  "error": {
    "code": "ERROR_CODE",
    "message": "Human-readable error message",
    "details": "Additional details about the error",
    "timestamp": "2024-01-01T12:00:00Z"
  }
}
```

### Common Error Codes

| Code | Description |
|------|-------------|
| VALIDATION_ERROR | Request validation failed |
| NOT_FOUND | Resource not found |
| DUPLICATE_ENTRY | Duplicate key violation |
| UNAUTHORIZED | Authentication required |
| FORBIDDEN | Insufficient permissions |
| INTERNAL_ERROR | Internal server error |

---

## Rate Limiting

API requests may be subject to rate limiting:

- **Rate Limit:** 100 requests per minute per user
- **Headers:**
  - `X-RateLimit-Limit`: Maximum requests allowed
  - `X-RateLimit-Remaining`: Remaining requests
  - `X-RateLimit-Reset`: Time when the limit resets (Unix timestamp)

**Example:**

```
X-RateLimit-Limit: 100
X-RateLimit-Remaining: 95
X-RateLimit-Reset: 1640995200
```

When rate limit is exceeded:

```json
{
  "error": {
    "code": "RATE_LIMIT_EXCEEDED",
    "message": "Too many requests. Please try again later."
  }
}
```

Status code: `429 Too Many Requests`

---

## Pagination

For endpoints that return collections (e.g., search), use pagination parameters:

- **StartIndex:** Zero-based index of the first item to return
- **PageSize:** Number of items per page (max: 100)

**Example:**

```
GET /api/portal/person?StartIndex=20&PageSize=20  # Get items 21-40
```

---

## Filtering and Sorting

### Filtering

Most list endpoints support filtering with query parameters. Filters use partial matching (contains):

```
GET /api/portal/person?FirstName=John  # Matches "John", "Johnny", "Johnathan"
```

### Case Sensitivity

All text filters are case-insensitive.

---

## Best Practices

1. **Always handle errors:** Check status codes and handle error responses
2. **Use pagination:** Don't request all results at once
3. **Validate input:** Validate data before sending to the API
4. **Cache when appropriate:** Cache lookup data (departments, etc.)
5. **Handle rate limits:** Implement exponential backoff for rate limit errors
6. **Use HTTPS:** Always use secure connections in production
7. **Log errors:** Log API errors for debugging and monitoring

---

## Example Code

### TypeScript/Angular Service Example

```typescript
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable()
export class PersonService {
  private apiBase = '/api/portal';

  constructor(private http: HttpClient) {}

  searchPersons(criteria: PersonSearchCriteria): Observable<PersonSearchResult> {
    let params = new HttpParams();
    if (criteria.FirstName) params = params.set('FirstName', criteria.FirstName);
    if (criteria.LastName) params = params.set('LastName', criteria.LastName);
    if (criteria.CentralAccount) params = params.set('CentralAccount', criteria.CentralAccount);
    params = params.set('StartIndex', (criteria.StartIndex || 0).toString());
    params = params.set('PageSize', (criteria.PageSize || 20).toString());

    return this.http.get<PersonSearchResult>(`${this.apiBase}/person`, { params });
  }

  createPerson(person: Person): Observable<Person> {
    return this.http.post<Person>(`${this.apiBase}/person`, person);
  }

  updatePerson(uid: string, person: Partial<Person>): Observable<Person> {
    return this.http.put<Person>(`${this.apiBase}/person/${uid}`, person);
  }

  deletePerson(uid: string): Observable<void> {
    return this.http.delete<void>(`${this.apiBase}/person/${uid}`);
  }
}
```

---

**API Version:** 1.0
**Last Updated:** 2026-02-15
