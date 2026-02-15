import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { Router } from '@angular/router';
import { Person, PersonSearchCriteria, PersonSearchResult } from '../models/person.model';
import { PersonService } from '../services/person.service';

@Component({
  selector: 'app-person-search',
  templateUrl: './person-search.component.html',
  styleUrls: ['./person-search.component.scss']
})
export class PersonSearchComponent implements OnInit {
  searchForm: FormGroup;
  searchResults: Person[] = [];
  totalCount = 0;
  isLoading = false;
  errorMessage = '';
  currentPage = 0;
  pageSize = 20;

  // Table columns for display
  displayedColumns = ['CentralAccount', 'FirstName', 'LastName', 'DefaultEMailAddress', 'actions'];

  constructor(
    private fb: FormBuilder,
    private personService: PersonService,
    private router: Router
  ) {
    this.searchForm = this.fb.group({
      FirstName: [''],
      LastName: [''],
      CentralAccount: ['']
    });
  }

  ngOnInit(): void {
    // Optionally load initial results
    this.performSearch();
  }

  /**
   * Execute search based on form criteria
   */
  performSearch(): void {
    this.errorMessage = '';
    this.isLoading = true;
    this.currentPage = 0;

    const criteria: PersonSearchCriteria = {
      ...this.searchForm.value,
      StartIndex: this.currentPage * this.pageSize,
      PageSize: this.pageSize
    };

    // Remove empty criteria
    Object.keys(criteria).forEach(key => {
      if (criteria[key] === '' || criteria[key] === null) {
        delete criteria[key];
      }
    });

    this.personService.searchPersons(criteria).subscribe({
      next: (result: PersonSearchResult) => {
        this.searchResults = result.Entities;
        this.totalCount = result.TotalCount;
        this.isLoading = false;
      },
      error: (error) => {
        this.errorMessage = 'Error searching for persons: ' + (error.message || 'Unknown error');
        this.isLoading = false;
        console.error('Search error:', error);
      }
    });
  }

  /**
   * Reset search form and results
   */
  resetSearch(): void {
    this.searchForm.reset();
    this.searchResults = [];
    this.totalCount = 0;
    this.errorMessage = '';
  }

  /**
   * Navigate to edit page for selected person
   */
  editPerson(person: Person): void {
    if (person.UID_Person) {
      this.router.navigate(['/person-edit', person.UID_Person]);
    }
  }

  /**
   * Navigate to create new person page
   */
  createNewPerson(): void {
    this.router.navigate(['/person-create']);
  }

  /**
   * Load next page of results
   */
  nextPage(): void {
    if ((this.currentPage + 1) * this.pageSize < this.totalCount) {
      this.currentPage++;
      this.loadPage();
    }
  }

  /**
   * Load previous page of results
   */
  previousPage(): void {
    if (this.currentPage > 0) {
      this.currentPage--;
      this.loadPage();
    }
  }

  /**
   * Load specific page of results
   */
  private loadPage(): void {
    this.isLoading = true;
    const criteria: PersonSearchCriteria = {
      ...this.searchForm.value,
      StartIndex: this.currentPage * this.pageSize,
      PageSize: this.pageSize
    };

    this.personService.searchPersons(criteria).subscribe({
      next: (result: PersonSearchResult) => {
        this.searchResults = result.Entities;
        this.totalCount = result.TotalCount;
        this.isLoading = false;
      },
      error: (error) => {
        this.errorMessage = 'Error loading page: ' + (error.message || 'Unknown error');
        this.isLoading = false;
      }
    });
  }

  /**
   * Get pagination info text
   */
  getPaginationInfo(): string {
    const start = this.currentPage * this.pageSize + 1;
    const end = Math.min((this.currentPage + 1) * this.pageSize, this.totalCount);
    return `${start} - ${end} of ${this.totalCount}`;
  }
}
