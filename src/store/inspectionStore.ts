import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import {
  Property, Room, Defect, InspectionImage, InspectionHistory, RiskLevel,
  QuickInspection, LocationType, RepairSuggestion, ProfessionalContact
} from '@/types/inspection';
import { v4 as uuidv4 } from 'uuid';
// Removed mockAI imports
const API_BASE = "https://sreekar8811-inspectwiseai.hf.space"




interface InspectionStore {
  // Quick Inspection State
  quickInspections: QuickInspection[];
  currentQuickInspection: QuickInspection | null;

  // Quick Inspection Actions
  createQuickInspection: (
    imageUrl: string | null,
    notes: string,
    location: LocationType,
    isNewConstruction: boolean
  ) => Promise<QuickInspection>;
  clearCurrentQuickInspection: () => void;
  deleteQuickInspection: (id: string) => void;

  // Legacy Property State
  properties: Property[];
  currentPropertyId: string | null;
  history: InspectionHistory[];

  // Legacy Property actions
  createProperty: (name: string, propertyId: string, address: string) => string;
  updateProperty: (id: string, updates: Partial<Property>) => void;
  deleteProperty: (id: string) => void;
  setCurrentProperty: (id: string | null) => void;
  getCurrentProperty: () => Property | null;

  // Room actions
  addRoom: (propertyId: string, roomName: string) => void;
  removeRoom: (propertyId: string, roomId: string) => void;
  updateRoomNotes: (propertyId: string, roomId: string, notes: string) => void;

  // Image actions
  addImage: (propertyId: string, roomId: string, image: Omit<InspectionImage, 'defects' | 'analyzed'>) => void;
  removeImage: (propertyId: string, roomId: string, imageId: string) => void;

  // Analysis actions
  analyzeRoomNotes: (propertyId: string, roomId: string) => void;
  analyzeRoomImages: (propertyId: string, roomId: string) => void;
  analyzeAllRooms: (propertyId: string) => void;
  regenerateSummary: (propertyId: string) => void;

  // History actions
  completeInspection: (propertyId: string) => void;
  duplicateInspection: (historyId: string) => string;

  // Raw Response for Debugging
  lastRawResponse: any | null;
}

export const useInspectionStore = create<InspectionStore>()(
  persist(
    (set, get) => ({
      // Quick Inspection State
      quickInspections: [],
      currentQuickInspection: null,
      lastRawResponse: null,

      createQuickInspection: async (imageUrl, notes, location, isNewConstruction) => {
        const id = uuidv4();

        try {
          const formData = new FormData();
          if (imageUrl) {
            // Convert dataURL to Blob
            const response = await fetch(imageUrl);
            const blob = await response.blob();
            formData.append('image', blob, 'capture.jpg');
          }
          if (notes) {
            formData.append('text', notes);
          }
          formData.append('location', location);

          const apiResponse = await fetch(`${API_BASE}/inspect`, {
            method: 'POST',
            body: formData,
          });

          if (!apiResponse.ok) {
            throw new Error('Failed to connect to inspection backend');
          }

          const data = await apiResponse.json();
          set({ lastRawResponse: data });

          // Map backend response to frontend types EXACTLY
          const defects: Defect[] = [{
            id: uuidv4(),
            type: data.issue as any,
            confidence: data.confidence,
            severity: data.risk_level.toLowerCase() as RiskLevel,
            description: `Detected ${data.issue.replace('_', ' ')} with ${Math.round(data.confidence * 100)}% confidence.`,
            source: imageUrl ? 'image' : 'text',
            sourceId: id,
          }];

          const repairSuggestions: RepairSuggestion[] = data.suggestions.map((s: string) => ({
            id: uuidv4(),
            step: s,
            isDIY: data.risk_level !== 'CRITICAL' && data.risk_level !== 'HIGH',
            priority: 1
          }));

          const professionalContacts: ProfessionalContact[] = data.recommended_professional !== 'none' ? [{
            type: data.recommended_professional.split(' / ')[0] as any,
            title: `Contact a ${data.recommended_professional.split(' / ')[0]}`,
            reason: `Professional evaluation needed for ${data.issue}`,
            urgent: data.risk_level === 'CRITICAL' || data.risk_level === 'HIGH'
          }] : [];

          const inspection: QuickInspection = {
            id,
            imageUrl,
            notes,
            location,
            isNewConstruction,
            detectedDefects: defects,
            riskLevel: data.risk_level.toLowerCase() as RiskLevel,
            riskScore: data.confidence * 100,
            repairSuggestions,
            professionalContacts,
            aiExplanation: `AI analyzed the input and detected ${data.issue.replace('_', ' ')}. Risk level is ${data.risk_level}.`,
            createdAt: new Date(),
          };

          set(state => ({
            quickInspections: [inspection, ...state.quickInspections],
            currentQuickInspection: inspection,
          }));

          return inspection;
        } catch (error) {
          console.error('Inspection error:', error);
          set({ lastRawResponse: { error: 'Failed to connect to backend', details: error instanceof Error ? error.message : String(error) } });
          throw error; // Rethrow to let UI handle the error
        }
      },

      clearCurrentQuickInspection: () => {
        set({ currentQuickInspection: null });
      },

      deleteQuickInspection: (id) => {
        set(state => ({
          quickInspections: state.quickInspections.filter(i => i.id !== id),
        }));
      },

      // Legacy implementations
      properties: [],
      currentPropertyId: null,
      history: [],

      createProperty: (name, propertyId, address) => {
        const id = uuidv4();
        const property: Property = {
          id,
          name,
          propertyId,
          address,
          rooms: [],
          overallRiskScore: 0,
          overallRiskLevel: 'low',
          summary: '',
          createdAt: new Date(),
          lastAnalyzed: null,
          status: 'draft',
        };

        set(state => ({
          properties: [...state.properties, property],
          currentPropertyId: id,
        }));

        return id;
      },

      updateProperty: (id, updates) => {
        set(state => ({
          properties: state.properties.map(p =>
            p.id === id ? { ...p, ...updates } : p
          ),
        }));
      },

      deleteProperty: (id) => {
        set(state => ({
          properties: state.properties.filter(p => p.id !== id),
          currentPropertyId: state.currentPropertyId === id ? null : state.currentPropertyId,
        }));
      },

      setCurrentProperty: (id) => {
        set({ currentPropertyId: id });
      },

      getCurrentProperty: () => {
        const state = get();
        return state.properties.find(p => p.id === state.currentPropertyId) || null;
      },

      addRoom: (propertyId, roomName) => {
        const room: Room = {
          id: uuidv4(),
          name: roomName,
          notes: '',
          images: [],
          defects: [],
          riskScore: 0,
          riskLevel: 'low',
          analyzed: false,
        };

        set(state => ({
          properties: state.properties.map(p =>
            p.id === propertyId
              ? { ...p, rooms: [...p.rooms, room], status: 'in_progress' as const }
              : p
          ),
        }));
      },

      removeRoom: (propertyId, roomId) => {
        set(state => ({
          properties: state.properties.map(p =>
            p.id === propertyId
              ? { ...p, rooms: p.rooms.filter(r => r.id !== roomId) }
              : p
          ),
        }));
      },

      updateRoomNotes: (propertyId, roomId, notes) => {
        set(state => ({
          properties: state.properties.map(p =>
            p.id === propertyId
              ? {
                ...p,
                rooms: p.rooms.map(r =>
                  r.id === roomId ? { ...r, notes, analyzed: false } : r
                ),
              }
              : p
          ),
        }));
      },

      addImage: (propertyId, roomId, image) => {
        const newImage: InspectionImage = {
          ...image,
          defects: [],
          analyzed: false,
        };

        set(state => ({
          properties: state.properties.map(p =>
            p.id === propertyId
              ? {
                ...p,
                rooms: p.rooms.map(r =>
                  r.id === roomId
                    ? { ...r, images: [...r.images, newImage], analyzed: false }
                    : r
                ),
              }
              : p
          ),
        }));
      },

      removeImage: (propertyId: string, roomId: string, imageId: string) => {
        set(state => ({
          properties: state.properties.map(p =>
            p.id === propertyId
              ? {
                ...p,
                rooms: p.rooms.map(r =>
                  r.id === roomId
                    ? { ...r, images: r.images.filter(i => i.id !== imageId) }
                    : r
                ),
              }
              : p
          ),
        }));
      },

      analyzeRoomNotes: (propertyId: string, roomId: string) => {
        console.warn('Legacy analyzeRoomNotes called - mock AI deactivated');
      },

      analyzeRoomImages: (propertyId: string, roomId: string) => {
        console.warn('Legacy analyzeRoomImages called - mock AI deactivated');
      },

      analyzeAllRooms: (propertyId: string) => {
        console.warn('Legacy analyzeAllRooms called - mock AI deactivated');
      },

      regenerateSummary: (propertyId: string) => {
        console.warn('Legacy regenerateSummary called - mock AI deactivated');
      },

      completeInspection: (propertyId: string) => {
        const property = get().properties.find(p => p.id === propertyId);
        if (!property) return;

        const historyEntry: InspectionHistory = {
          id: uuidv4(),
          propertyName: property.name,
          propertyId: property.propertyId,
          date: new Date(),
          overallRisk: property.overallRiskLevel,
          roomCount: property.rooms.length,
          defectCount: property.rooms.flatMap(r => r.defects).filter(d => d.type !== 'ok').length,
        };

        set(state => ({
          properties: state.properties.map(p =>
            p.id === propertyId ? { ...p, status: 'completed' as const } : p
          ),
          history: [historyEntry, ...state.history],
        }));
      },

      duplicateInspection: (historyId: string) => {
        const historyEntry = get().history.find(h => h.id === historyId);
        if (!historyEntry) return '';

        return get().createProperty(
          `${historyEntry.propertyName} (Copy)`,
          `${historyEntry.propertyId}-copy`,
          ''
        );
      },
    }),
    {
      name: 'inspection-storage',
    }
  )
);
