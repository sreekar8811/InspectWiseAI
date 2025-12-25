export type RiskLevel = 'low' | 'medium' | 'high' | 'critical';

export type DefectType = 
  | 'crack' 
  | 'damp' 
  | 'exposed_wiring' 
  | 'poor_finishing' 
  | 'structural_damage'
  | 'water_damage'
  | 'mold'
  | 'ok';

export type LocationType = 
  | 'kitchen'
  | 'bathroom'
  | 'bedroom'
  | 'hall'
  | 'balcony'
  | 'living_room'
  | 'garage'
  | 'basement'
  | 'exterior'
  | 'other';

export type ProfessionalType = 
  | 'electrician'
  | 'plumber'
  | 'carpenter'
  | 'mason'
  | 'structural_engineer'
  | 'general_contractor';

export interface RepairSuggestion {
  id: string;
  step: string;
  isDIY: boolean;
  priority: number;
}

export interface ProfessionalContact {
  type: ProfessionalType;
  title: string;
  reason: string;
  urgent: boolean;
}

export interface Defect {
  id: string;
  type: DefectType;
  confidence: number;
  severity: RiskLevel;
  description: string;
  source: 'text' | 'image';
  sourceId: string;
}

export interface QuickInspection {
  id: string;
  imageUrl: string | null;
  notes: string;
  location: LocationType;
  isNewConstruction: boolean;
  detectedDefects: Defect[];
  riskLevel: RiskLevel;
  riskScore: number;
  repairSuggestions: RepairSuggestion[];
  professionalContacts: ProfessionalContact[];
  aiExplanation: string;
  createdAt: Date;
}

export interface Room {
  id: string;
  name: string;
  notes: string;
  images: InspectionImage[];
  defects: Defect[];
  riskScore: number;
  riskLevel: RiskLevel;
  analyzed: boolean;
}

export interface InspectionImage {
  id: string;
  url: string;
  fileName: string;
  defects: Defect[];
  analyzed: boolean;
}

export interface Property {
  id: string;
  name: string;
  propertyId: string;
  address: string;
  rooms: Room[];
  overallRiskScore: number;
  overallRiskLevel: RiskLevel;
  summary: string;
  createdAt: Date;
  lastAnalyzed: Date | null;
  status: 'draft' | 'in_progress' | 'completed';
}

export interface InspectionHistory {
  id: string;
  propertyName: string;
  propertyId: string;
  date: Date;
  overallRisk: RiskLevel;
  roomCount: number;
  defectCount: number;
}
