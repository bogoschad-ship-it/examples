/**
 * Person model representing a Person entity in OIM
 */
export interface Person {
  // System properties
  UID_Person?: string;
  XObjectKey?: string;

  // Basic properties
  FirstName: string;
  LastName: string;
  CentralAccount?: string;

  // Contact information
  DefaultEMailAddress?: string;
  InternalName?: string;

  // Additional properties
  IsInActive?: boolean;
  Description?: string;

  // Department and organization
  UID_Department?: string;
  UID_OrgRuler?: string;

  // Lifecycle
  ValidFrom?: Date;
  ValidUntil?: Date;
}

/**
 * Person search criteria
 */
export interface PersonSearchCriteria {
  FirstName?: string;
  LastName?: string;
  CentralAccount?: string;
  DefaultEMailAddress?: string;

  // Pagination
  StartIndex?: number;
  PageSize?: number;
}

/**
 * Search result wrapper
 */
export interface PersonSearchResult {
  Entities: Person[];
  TotalCount: number;
}
