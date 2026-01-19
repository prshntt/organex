import { create } from "zustand";
import { nanoid } from "nanoid";

export interface Annotation {
  id: string;
  position: [number, number, number];
  normal: [number, number, number];
  text: string;
  createdAt: number;
}

export interface Model3D {
  id: string;
  name: string;
  description: string;
  category: "anatomy" | "biology" | "chemistry" | "physics" | "custom";
  type: "template" | "imported";
  url?: string;
  geometry?: "heart" | "brain" | "dna" | "cell" | "atom" | "molecule" | "lung" | "eye";
  color: string;
  annotations: Annotation[];
}

interface ModelViewerState {
  models: Model3D[];
  selectedModelId: string | null;
  isVRMode: boolean;
  isAnnotationMode: boolean;
  showAnnotations: boolean;
  zoomLevel: number;
  
  selectModel: (id: string | null) => void;
  addModel: (model: Omit<Model3D, "id" | "annotations">) => void;
  removeModel: (id: string) => void;
  addAnnotation: (modelId: string, position: [number, number, number], normal: [number, number, number], text: string) => void;
  updateAnnotation: (modelId: string, annotationId: string, text: string) => void;
  removeAnnotation: (modelId: string, annotationId: string) => void;
  toggleVRMode: () => void;
  toggleAnnotationMode: () => void;
  toggleShowAnnotations: () => void;
  setZoomLevel: (level: number) => void;
}

const templateModels: Model3D[] = [
  {
    id: "heart-1",
    name: "Human Heart",
    description: "3D model of a human heart with chambers visible",
    category: "anatomy",
    type: "template",
    geometry: "heart",
    color: "#e74c3c",
    annotations: [],
  },
  {
    id: "brain-1",
    name: "Human Brain",
    description: "Detailed brain model showing major regions",
    category: "anatomy",
    type: "template",
    geometry: "brain",
    color: "#f8b4d9",
    annotations: [],
  },
  {
    id: "dna-1",
    name: "DNA Double Helix",
    description: "Classic DNA structure with base pairs",
    category: "biology",
    type: "template",
    geometry: "dna",
    color: "#3498db",
    annotations: [],
  },
  {
    id: "cell-1",
    name: "Animal Cell",
    description: "Complete animal cell with organelles",
    category: "biology",
    type: "template",
    geometry: "cell",
    color: "#27ae60",
    annotations: [],
  },
  {
    id: "atom-1",
    name: "Atomic Model",
    description: "Bohr model of an atom with electrons",
    category: "chemistry",
    type: "template",
    geometry: "atom",
    color: "#9b59b6",
    annotations: [],
  },
  {
    id: "molecule-1",
    name: "Water Molecule",
    description: "H2O molecular structure",
    category: "chemistry",
    type: "template",
    geometry: "molecule",
    color: "#00bcd4",
    annotations: [],
  },
  {
    id: "lung-1",
    name: "Human Lungs",
    description: "Respiratory system lungs model",
    category: "anatomy",
    type: "template",
    geometry: "lung",
    color: "#ff9f9f",
    annotations: [],
  },
  {
    id: "eye-1",
    name: "Human Eye",
    description: "Cross-section of the human eye",
    category: "anatomy",
    type: "template",
    geometry: "eye",
    color: "#4fc3f7",
    annotations: [],
  },
];

export const useModelViewer = create<ModelViewerState>((set, get) => ({
  models: templateModels,
  selectedModelId: null,
  isVRMode: false,
  isAnnotationMode: false,
  showAnnotations: true,
  zoomLevel: 1,

  selectModel: (id) => set({ selectedModelId: id }),

  addModel: (model) => {
    const newModel: Model3D = {
      ...model,
      id: nanoid(),
      annotations: [],
    };
    set((state) => ({ models: [...state.models, newModel] }));
    return newModel.id;
  },

  removeModel: (id) => {
    set((state) => ({
      models: state.models.filter((m) => m.id !== id),
      selectedModelId: state.selectedModelId === id ? null : state.selectedModelId,
    }));
  },

  addAnnotation: (modelId, position, normal, text) => {
    const annotation: Annotation = {
      id: nanoid(),
      position,
      normal,
      text,
      createdAt: Date.now(),
    };
    set((state) => ({
      models: state.models.map((m) =>
        m.id === modelId
          ? { ...m, annotations: [...m.annotations, annotation] }
          : m
      ),
    }));
  },

  updateAnnotation: (modelId, annotationId, text) => {
    set((state) => ({
      models: state.models.map((m) =>
        m.id === modelId
          ? {
              ...m,
              annotations: m.annotations.map((a) =>
                a.id === annotationId ? { ...a, text } : a
              ),
            }
          : m
      ),
    }));
  },

  removeAnnotation: (modelId, annotationId) => {
    set((state) => ({
      models: state.models.map((m) =>
        m.id === modelId
          ? {
              ...m,
              annotations: m.annotations.filter((a) => a.id !== annotationId),
            }
          : m
      ),
    }));
  },

  toggleVRMode: () => set((state) => ({ isVRMode: !state.isVRMode })),
  toggleAnnotationMode: () => set((state) => ({ isAnnotationMode: !state.isAnnotationMode })),
  toggleShowAnnotations: () => set((state) => ({ showAnnotations: !state.showAnnotations })),
  setZoomLevel: (level) => set({ zoomLevel: Math.max(0.5, Math.min(3, level)) }),
}));
