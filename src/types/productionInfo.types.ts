/**
 * Production Info Types
 * Metadata about the production using PEACH
 */

export type ProductionType = 'Film' | 'TV';

export type FilmSubType =
  | 'Tentpole Plus'
  | 'Tentpole'
  | 'Large'
  | 'Medium'
  | 'Small';

export type TVSubType =
  | 'Scripted Drama'
  | 'Scripted Single-Camera'
  | 'Scripted Multi-Camera'
  | 'Unscripted Reality'
  | 'Unscripted Variety'
  | 'Unscripted Documentary'
  | 'Unscripted Natural History'
  | 'Other';

export interface ProductionInfo {
  // Basic Info
  productionName: string;
  season?: string;                  // TV only
  productionType: ProductionType;
  subType?: FilmSubType | TVSubType;

  // Locations
  primaryLocation?: string;         // City, Country
  otherLocations?: string;

  // Dates
  wrapDate?: Date;

  // People
  sustainabilityLead?: string;
  upm?: string;                     // Unit Production Manager
  studioAffiliation?: string;

  // Metadata
  createdAt: Date;
  lastUpdated: Date;
}

// Form data (for react-hook-form)
export interface ProductionInfoFormData {
  productionName: string;
  season?: string;
  productionType: ProductionType;
  subType?: string;
  primaryLocation?: string;
  otherLocations?: string;
  wrapDate?: string;
  sustainabilityLead?: string;
  upm?: string;
  studioAffiliation?: string;
}
