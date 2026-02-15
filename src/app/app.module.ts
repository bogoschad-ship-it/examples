import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { HttpClientModule } from '@angular/common/http';
import { RouterModule } from '@angular/router';

// OIM Portal modules
import { QbmModule } from 'qbm-pkg-portal';
import { QerModule } from 'qer-pkg-portal';

import { AppComponent } from './app.component';
import { PersonSearchComponent } from './person-search/person-search.component';
import { PersonCreateComponent } from './person-create/person-create.component';
import { PersonEditComponent } from './person-edit/person-edit.component';
import { PersonService } from './services/person.service';

@NgModule({
  declarations: [
    AppComponent,
    PersonSearchComponent,
    PersonCreateComponent,
    PersonEditComponent
  ],
  imports: [
    BrowserModule,
    BrowserAnimationsModule,
    FormsModule,
    ReactiveFormsModule,
    HttpClientModule,
    QbmModule,
    QerModule,
    RouterModule.forRoot([
      { path: '', redirectTo: '/person-search', pathMatch: 'full' },
      { path: 'person-search', component: PersonSearchComponent },
      { path: 'person-create', component: PersonCreateComponent },
      { path: 'person-edit/:uid', component: PersonEditComponent }
    ])
  ],
  providers: [PersonService],
  bootstrap: [AppComponent]
})
export class AppModule { }
