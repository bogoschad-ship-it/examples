import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { Person } from '../models/person.model';
import { PersonService } from '../services/person.service';

@Component({
  selector: 'app-person-create',
  templateUrl: './person-create.component.html',
  styleUrls: ['./person-create.component.scss']
})
export class PersonCreateComponent implements OnInit {
  personForm: FormGroup;
  isSubmitting = false;
  errorMessage = '';
  successMessage = '';

  constructor(
    private fb: FormBuilder,
    private personService: PersonService,
    private router: Router
  ) {
    this.personForm = this.fb.group({
      FirstName: ['', [Validators.required, Validators.maxLength(100)]],
      LastName: ['', [Validators.required, Validators.maxLength(100)]],
      CentralAccount: ['', [Validators.required, Validators.maxLength(50)]],
      DefaultEMailAddress: ['', [Validators.email, Validators.maxLength(100)]],
      InternalName: ['', Validators.maxLength(100)],
      Description: ['', Validators.maxLength(500)],
      IsInActive: [false]
    });
  }

  ngOnInit(): void {
    // Auto-generate Central Account based on first and last name
    this.setupCentralAccountGeneration();
  }

  /**
   * Setup auto-generation of central account from name fields
   */
  private setupCentralAccountGeneration(): void {
    const firstNameControl = this.personForm.get('FirstName');
    const lastNameControl = this.personForm.get('LastName');
    const centralAccountControl = this.personForm.get('CentralAccount');

    // Listen to changes in first and last name
    const updateCentralAccount = () => {
      const firstName = firstNameControl?.value || '';
      const lastName = lastNameControl?.value || '';

      if (firstName && lastName && !centralAccountControl?.value) {
        const suggested = this.generateCentralAccount(firstName, lastName);
        centralAccountControl?.setValue(suggested);
      }
    };

    firstNameControl?.valueChanges.subscribe(() => updateCentralAccount());
    lastNameControl?.valueChanges.subscribe(() => updateCentralAccount());
  }

  /**
   * Generate a central account from first and last name
   */
  private generateCentralAccount(firstName: string, lastName: string): string {
    const cleanFirst = firstName.trim().toLowerCase();
    const cleanLast = lastName.trim().toLowerCase();
    return `${cleanFirst}.${cleanLast}`.replace(/[^a-z0-9.]/g, '');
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
   * Submit the form to create a new person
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

    this.isSubmitting = true;
    this.errorMessage = '';
    this.successMessage = '';

    const personData: Person = this.personForm.value;

    this.personService.createPerson(personData).subscribe({
      next: (createdPerson) => {
        this.isSubmitting = false;
        this.successMessage = `Person "${createdPerson.FirstName} ${createdPerson.LastName}" created successfully!`;

        // Navigate to search page after a brief delay
        setTimeout(() => {
          this.router.navigate(['/person-search']);
        }, 1500);
      },
      error: (error) => {
        this.isSubmitting = false;
        this.errorMessage = 'Error creating person: ' + (error.error?.message || error.message || 'Unknown error');
        console.error('Create person error:', error);
      }
    });
  }

  /**
   * Cancel and return to search page
   */
  cancel(): void {
    this.router.navigate(['/person-search']);
  }

  /**
   * Reset the form
   */
  resetForm(): void {
    this.personForm.reset({
      IsInActive: false
    });
    this.errorMessage = '';
    this.successMessage = '';
  }
}
