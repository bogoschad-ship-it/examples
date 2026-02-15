import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { Person, PersonSearchCriteria, PersonSearchResult } from '../models/person.model';

/**
 * Service for managing Person entities in OIM
 */
@Injectable({
  providedIn: 'root'
})
export class PersonService {
  private readonly apiBase = '/api/portal';
  private readonly personEndpoint = `${this.apiBase}/person`;

  constructor(private http: HttpClient) {}

  /**
   * Search for persons based on criteria
   * @param criteria Search criteria including name and central account
   * @returns Observable of search results
   */
  searchPersons(criteria: PersonSearchCriteria): Observable<PersonSearchResult> {
    let params = new HttpParams();

    // Build search parameters
    if (criteria.FirstName) {
      params = params.set('FirstName', criteria.FirstName);
    }
    if (criteria.LastName) {
      params = params.set('LastName', criteria.LastName);
    }
    if (criteria.CentralAccount) {
      params = params.set('CentralAccount', criteria.CentralAccount);
    }
    if (criteria.DefaultEMailAddress) {
      params = params.set('DefaultEMailAddress', criteria.DefaultEMailAddress);
    }

    // Pagination
    const startIndex = criteria.StartIndex || 0;
    const pageSize = criteria.PageSize || 20;
    params = params.set('StartIndex', startIndex.toString());
    params = params.set('PageSize', pageSize.toString());

    return this.http.get<PersonSearchResult>(this.personEndpoint, { params });
  }

  /**
   * Get a person by UID
   * @param uid Person UID
   * @returns Observable of Person
   */
  getPersonByUid(uid: string): Observable<Person> {
    return this.http.get<Person>(`${this.personEndpoint}/${uid}`);
  }

  /**
   * Create a new person
   * @param person Person data
   * @returns Observable of created Person with UID
   */
  createPerson(person: Person): Observable<Person> {
    return this.http.post<Person>(this.personEndpoint, person);
  }

  /**
   * Update an existing person
   * @param uid Person UID
   * @param person Updated person data
   * @returns Observable of updated Person
   */
  updatePerson(uid: string, person: Partial<Person>): Observable<Person> {
    return this.http.put<Person>(`${this.personEndpoint}/${uid}`, person);
  }

  /**
   * Delete a person
   * @param uid Person UID
   * @returns Observable of void
   */
  deletePerson(uid: string): Observable<void> {
    return this.http.delete<void>(`${this.personEndpoint}/${uid}`);
  }

  /**
   * Check if a central account is available
   * @param centralAccount Central account to check
   * @returns Observable of boolean (true if available)
   */
  checkCentralAccountAvailability(centralAccount: string): Observable<boolean> {
    return this.http.get<{ Available: boolean }>(
      `${this.personEndpoint}/check-account/${centralAccount}`
    ).pipe(
      map(result => result.Available)
    );
  }
}
