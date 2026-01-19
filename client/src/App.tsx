import { Scene3D } from "@/components/viewer/Scene3D";
import { ModelLibrary } from "@/components/ui/ModelLibrary";
import { ViewerControls } from "@/components/ui/ViewerControls";
import { Header } from "@/components/ui/Header";
import "@fontsource/inter";
import { useEffect } from "react";
import { useModelViewer } from "@/lib/stores/useModelViewer";
import { blobStorage } from "@/lib/blobStorage";

function App() {
  const { models, updateModelUrl } = useModelViewer();

  useEffect(() => {
    // Rehydrate model URLs from IndexedDB
    const rehydrateModels = async () => {
      for (const model of models) {
        if (model.type === "imported") {
          try {
            // Check if we need to restore the URL (blob URLs are revoked on reload)
            let needsRestore = !model.url;

            if (model.url) {
              // Even if we have a URL, check if it's valid
              const response = await fetch(model.url).catch(() => null);
              if (!response || !response.ok) {
                needsRestore = true;
              }
            }

            if (needsRestore) {
              // URL is invalid or missing, try to load from IDB
              const blob = await blobStorage.load(model.id);
              if (blob) {
                const newUrl = URL.createObjectURL(blob);
                updateModelUrl(model.id, newUrl);
                console.log(`Restored model ${model.id} from storage`);
              } else {
                console.warn(`Could not restore model ${model.id} - blob missing`);
              }
            }
          } catch (err) {
            console.error("Error rehydrating model:", err);
          }
        }
      }
    };

    rehydrateModels();

    // Sync template models (ensure new templates like "heart-sketchfab" are added)
    const store = useModelViewer.getState();
    const currentModels = store.models;
    // We need to access templateModels, but they are not exported.
    // However, they ARE the default state.
    // Instead of importing them, we can define the required new model here or make addModel robust.

    // Easier approach: define the critical missing model here and check for it
    const newTemplates = [
      {
        id: "heart-sketchfab",
        name: "Beating Heart",
        description: "Detailed animated beating heart (Sketchfab)",
        category: "anatomy" as const,
        type: "external" as const,
        embedUrl: "https://sketchfab.com/models/d9845afb1ee64ad094adc96320c67d98/embed",
        color: "#e74c3c",
        annotations: [],
      }
    ];

    // Cleaner: Remove inconsistent duplicates formatted by the previous bug
    const duplicates = currentModels.filter(m => m.name === "Beating Heart" && m.id !== "heart-sketchfab");
    if (duplicates.length > 0) {
      duplicates.forEach(d => store.removeModel(d.id));
      console.log(`Cleaned up ${duplicates.length} duplicate heart models.`);
    }

    newTemplates.forEach(template => {
      if (!currentModels.find(m => m.id === template.id)) {
        store.addModel(template);
        console.log(`Added missing template model: ${template.name}`);
      }
    });
  }, []); // Run once on mount

  return (
    <div className="w-screen h-screen flex bg-gray-950 overflow-hidden">
      <aside className="w-80 h-full border-r border-gray-800 flex-shrink-0">
        <ModelLibrary />
      </aside>

      <main className="flex-1 relative">
        <Header />
        <Scene3D />
        <ViewerControls />
      </main>
    </div>
  );
}

export default App;
