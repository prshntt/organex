import { useModelViewer } from "@/lib/stores/useModelViewer";
import { xrStore } from "@/components/viewer/Scene3D";
import { cn } from "@/lib/utils";

export function ViewerControls() {
  const {
    selectedModelId,
    isAnnotationMode,
    showAnnotations,
    zoomLevel,
    toggleAnnotationMode,
    toggleShowAnnotations,
    setZoomLevel,
    models,
  } = useModelViewer();

  const selectedModel = models.find((m) => m.id === selectedModelId);

  const handleEnterVR = async () => {
    try {
      await xrStore.enterVR();
    } catch (error) {
      console.error("Failed to enter VR:", error);
      alert("VR mode is not available. Make sure you're using a VR-capable browser and device.");
    }
  };

  return (
    <div className="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-gray-900/90 to-transparent">
      <div className="flex items-center justify-between gap-4 max-w-4xl mx-auto">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setZoomLevel(zoomLevel - 0.25)}
            disabled={zoomLevel <= 0.5}
            className="bg-gray-800/80 hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed text-white p-2 rounded-lg transition-colors"
            title="Zoom Out"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M3 10a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1z" clipRule="evenodd" />
            </svg>
          </button>
          
          <div className="bg-gray-800/80 px-3 py-1.5 rounded-lg text-white text-sm min-w-[60px] text-center">
            {Math.round(zoomLevel * 100)}%
          </div>
          
          <button
            onClick={() => setZoomLevel(zoomLevel + 0.25)}
            disabled={zoomLevel >= 3}
            className="bg-gray-800/80 hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed text-white p-2 rounded-lg transition-colors"
            title="Zoom In"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clipRule="evenodd" />
            </svg>
          </button>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={toggleAnnotationMode}
            disabled={!selectedModelId}
            className={cn(
              "flex items-center gap-2 px-4 py-2 rounded-lg font-medium text-sm transition-all",
              isAnnotationMode
                ? "bg-green-600 hover:bg-green-700 text-white ring-2 ring-green-400/50"
                : "bg-gray-800/80 hover:bg-gray-700 text-white disabled:opacity-50 disabled:cursor-not-allowed"
            )}
            title="Toggle Annotation Mode"
          >
            <span>📌</span>
            {isAnnotationMode ? "Exit Pin Mode" : "Add Pins"}
          </button>
          
          <button
            onClick={toggleShowAnnotations}
            disabled={!selectedModelId}
            className={cn(
              "flex items-center gap-2 px-4 py-2 rounded-lg font-medium text-sm transition-all",
              showAnnotations
                ? "bg-amber-600/80 hover:bg-amber-600 text-white"
                : "bg-gray-800/80 hover:bg-gray-700 text-white disabled:opacity-50 disabled:cursor-not-allowed"
            )}
            title="Toggle Annotations Visibility"
          >
            <span>{showAnnotations ? "👁" : "👁‍🗨"}</span>
            {showAnnotations ? "Hide Pins" : "Show Pins"}
          </button>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleEnterVR}
            className="flex items-center gap-2 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white px-4 py-2 rounded-lg font-medium text-sm transition-all shadow-lg shadow-purple-500/25"
            title="Enter VR Mode"
          >
            <span>🥽</span>
            Enter VR
          </button>
        </div>
      </div>

      {selectedModel && (
        <div className="mt-3 text-center">
          <p className="text-white font-medium">{selectedModel.name}</p>
          <p className="text-gray-400 text-sm">{selectedModel.description}</p>
          {isAnnotationMode && (
            <p className="text-green-400 text-xs mt-1 animate-pulse">
              Click on the model to add an annotation pin
            </p>
          )}
        </div>
      )}
    </div>
  );
}
