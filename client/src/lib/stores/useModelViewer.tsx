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
  type: "template" | "imported" | "external";
  url?: string; // For imported models blob URL
  embedUrl?: string; // For external models (iframe src)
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
  addModel: (model: Omit<Model3D, "id" | "annotations"> & { id?: string }) => void;
  removeModel: (id: string) => void;
  addAnnotation: (modelId: string, position: [number, number, number], normal: [number, number, number], text: string) => void;
  updateAnnotation: (modelId: string, annotationId: string, text: string) => void;
  removeAnnotation: (modelId: string, annotationId: string) => void;
  toggleVRMode: () => void;
  toggleAnnotationMode: () => void;
  toggleShowAnnotations: () => void;
  updateModelUrl: (id: string, url: string) => void;
  setZoomLevel: (level: number) => void;

  // Transform Controls
  isTransformMode: boolean;
  transformMode: "translate" | "rotate";
  setTransformMode: (mode: "translate" | "rotate") => void;
  toggleTransformMode: () => void;
}

const templateModels: Model3D[] = [
  {
    id: "heart-sketchfab",
    name: "Beating Heart",
    description: "Detailed animated beating heart (Sketchfab)",
    category: "anatomy",
    type: "external",
    embedUrl: "https://sketchfab.com/models/d9845afb1ee64ad094adc96320c67d98/embed",
    color: "#e74c3c",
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
];

import { persist, createJSONStorage } from "zustand/middleware";

export const useModelViewer = create<ModelViewerState>()(
  persist(
    (set, get) => ({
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
          id: "id" in model ? (model as any).id : nanoid(),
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
      setZoomLevel: (level) => set({ zoomLevel: Math.max(0.1, Math.min(10, level)) }),
      updateModelUrl: (id, url) => set((state) => ({
        models: state.models.map((m) => m.id === id ? { ...m, url } : m)
      })),

      isTransformMode: false,
      transformMode: "translate",
      setTransformMode: (mode) => set({ transformMode: mode, isTransformMode: true }),
      toggleTransformMode: () => set((state) => ({ isTransformMode: !state.isTransformMode })),
    }),
    {
      name: "model-viewer-storage",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        models: state.models.map((m) => ({
          ...m,
          url: m.type === "imported" ? undefined : m.url,
          embedUrl: m.embedUrl,
        })),
        selectedModelId: state.selectedModelId,
        zoomLevel: state.zoomLevel,
        isTransformMode: state.isTransformMode,
        transformMode: state.transformMode,
      }),
    }
  )
);
