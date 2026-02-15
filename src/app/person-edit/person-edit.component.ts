import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { Person } from '../models/person.model';
import { PersonService } from '../services/person.service';

@Component({
  selector: 'app-person-edit',
  templateUrl: './person-edit.component.html',
  styleUrls: ['./person-edit.component.scss']
})
export class PersonEditComponent implements OnInit {
  personForm: FormGroup;
  personUid: string = '';
  originalPerson: Person | null = null;
  isLoading = false;
  isSubmitting = false;
  errorMessage = '';
  successMessage = '';

  constructor(
    private fb: FormBuilder,
    private personService: PersonService,
    private route: ActivatedRoute,
    private router: Router
  ) {
    this.personForm = this.fb.group({
      FirstName: ['', [Validators.required, Validators.maxLength(100)]],
      LastName: ['', [Validators.required, Validators.maxLength(100)]],
      CentralAccount: [{ value: '', disabled: true }], // Usually read-only after creation
      DefaultEMailAddress: ['', [Validators.email, Validators.maxLength(100)]],
      InternalName: ['', Validators.maxLength(100)],
      Description: ['', Validators.maxLength(500)],
      IsInActive: [false]
    });
  }

  ngOnInit(): void {
    // Get person UID from route
    this.route.params.subscribe(params => {
      this.personUid = params['uid'];
      if (this.personUid) {
        this.loadPerson();
      } else {
        this.errorMessage = 'No person UID provided';
      }
    });
  }

  /**
   * Load person data from the server
   */
  private loadPerson(): void {
    this.isLoading = true;
    this.errorMessage = '';

    this.personService.getPersonByUid(this.personUid).subscribe({
      next: (person) => {
        this.originalPerson = person;
        this.populateForm(person);
        this.isLoading = false;
      },
      error: (error) => {
        this.errorMessage = 'Error loading person: ' + (error.error?.message || error.message || 'Unknown error');
        this.isLoading = false;
        console.error('Load person error:', error);
      }
    });
  }

  /**
   * Populate form with person data
   */
  private populateForm(person: Person): void {
    this.personForm.patchValue({
      FirstName: person.FirstName,
      LastName: person.LastName,
      CentralAccount: person.CentralAccount,
      DefaultEMailAddress: person.DefaultEMailAddress,
      InternalName: person.InternalName,
      Description: person.Description,
      IsInActive: person.IsInActive || false
    });
  }

  /**
   * Check if a form field has an error
   */
  hasError(fieldName: string, errorType: string): boolean {
    const field = this.personForm.get(fieldName);
    return !!(field && field.hasError(errorType) && (field.dirty || field.touched));
  }

  /**
   * Get error message for a field
   */
  getErrorMessage(fieldName: string): string {
    const field = this.personForm.get(fieldName);
    if (!field || !(field.dirty || field.touched)) {
      return '';
    }

    if (field.hasError('required')) {
      return `${fieldName} is required`;
    }
    if (field.hasError('email')) {
      return 'Please enter a valid email address';
    }
    if (field.hasError('maxlength')) {
      const maxLength = field.errors?.['maxlength'].requiredLength;
      return `Maximum length is ${maxLength} characters`;
    }
    return '';
  }

  /**
   * Check if form has been modified
   */
  hasChanges(): boolean {
    if (!this.originalPerson) {
      return false;
    }

    const formValue = this.personForm.value;
    return (
      formValue.FirstName !== this.originalPerson.FirstName ||
      formValue.LastName !== this.originalPerson.LastName ||
      formValue.DefaultEMailAddress !== this.originalPerson.DefaultEMailAddress ||
      formValue.InternalName !== this.originalPerson.InternalName ||
      formValue.Description !== this.originalPerson.Description ||
      formValue.IsInActive !== this.originalPerson.IsInActive
    );
  }

  /**
   * Submit the form to update the person
   */
  onSubmit(): void {
    // Mark all fields as touched to show validation errors
    Object.keys(this.personForm.controls).forEach(key => {
      this.personForm.get(key)?.markAsTouched();
    });

    if (this.personForm.invalid) {
      this.errorMessage = 'Please correct the errors in the form before submitting.';
      return;
    }

    if (!this.hasChanges()) {
      this.errorMessage = 'No changes detected. Please modify some fields before saving.';
      return;
    }

    this.isSubmitting = true;
    this.errorMessage = '';
    this.successMessage = '';

    const updatedData: Partial<Person> = this.personForm.value;

    this.personService.updatePerson(this.personUid, updatedData).subscribe({
      next: (updatedPerson) => {
        this.isSubmitting = false;
        this.originalPerson = updatedPerson;
        this.successMessage = `Person "${updatedPerson.FirstName} ${updatedPerson.LastName}" updated successfully!`;

        // Update form with new data
        this.populateForm(updatedPerson);

        // Optionally navigate back after a delay
        setTimeout(() => {
          this.router.navigate(['/person-search']);
        }, 1500);
      },
      error: (error) => {
        this.isSubmitting = false;
        this.errorMessage = 'Error updating person: ' + (error.error?.message || error.message || 'Unknown error');
        console.error('Update person error:', error);
      }
    });
  }

  /**
   * Reset form to original values
   */
  resetForm(): void {
    if (this.originalPerson) {
      this.populateForm(this.originalPerson);
      this.errorMessage = '';
      this.successMessage = '';
    }
  }

  /**
   * Cancel and return to search page
   */
  cancel(): void {
    this.router.navigate(['/person-search']);
  }

  /**
   * Delete the person (with confirmation)
   */
  deletePerson(): void {
    if (!confirm(`Are you sure you want to delete ${this.originalPerson?.FirstName} ${this.originalPerson?.LastName}?`)) {
      return;
    }

    this.isSubmitting = true;
    this.errorMessage = '';

    this.personService.deletePerson(this.personUid).subscribe({
      next: () => {
        this.successMessage = 'Person deleted successfully';
        setTimeout(() => {
          this.router.navigate(['/person-search']);
        }, 1000);
      },
      error: (error) => {
        this.isSubmitting = false;
        this.errorMessage = 'Error deleting person: ' + (error.error?.message || error.message || 'Unknown error');
        console.error('Delete person error:', error);
      }
    });
  }
}
