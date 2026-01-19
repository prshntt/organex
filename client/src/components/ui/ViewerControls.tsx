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
    isTransformMode,
    transformMode,
    setTransformMode,
    toggleTransformMode,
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

  const isExternalModel = selectedModel?.type === "external";

  return (
    <div className="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-gray-900/90 to-transparent pointer-events-none">
      <div className="flex items-center justify-between gap-4 max-w-4xl mx-auto">
        <div className="flex items-center gap-2 pointer-events-auto">
          <button
            onClick={() => setZoomLevel(zoomLevel - 0.5)}
            disabled={zoomLevel <= 0.2 || isExternalModel}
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
            onClick={() => setZoomLevel(zoomLevel + 0.5)}
            disabled={zoomLevel >= 10 || isExternalModel}
            className="bg-gray-800/80 hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed text-white p-2 rounded-lg transition-colors"
            title="Zoom In"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clipRule="evenodd" />
            </svg>
          </button>
        </div>

        <div className="flex items-center gap-2 pointer-events-auto">
          <button
            onClick={() => {
              if (isTransformMode && transformMode === "translate") {
                toggleTransformMode();
              } else {
                setTransformMode("translate");
              }
            }}
            disabled={!selectedModelId || isExternalModel}
            className={cn(
              "p-2 rounded-lg transition-colors",
              isTransformMode && transformMode === "translate"
                ? "bg-blue-600 text-white"
                : "bg-gray-800/80 hover:bg-gray-700 text-white disabled:opacity-50 disabled:cursor-not-allowed"
            )}
            title="Move Model"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clipRule="evenodd" />
              <path d="M5 2a2 2 0 00-2 2v2a2 2 0 002 2h2a2 2 0 002-2V4a2 2 0 00-2-2H5zM5 10a2 2 0 00-2 2v2a2 2 0 002 2h2a2 2 0 002-2v-2a2 2 0 00-2-2H5zM15 10a2 2 0 00-2 2v2a2 2 0 002 2h2a2 2 0 002-2v-2a2 2 0 00-2-2h-2z" />
            </svg>
          </button>

          <button
            onClick={() => {
              if (isTransformMode && transformMode === "rotate") {
                toggleTransformMode();
              } else {
                setTransformMode("rotate");
              }
            }}
            disabled={!selectedModelId || isExternalModel}
            className={cn(
              "p-2 rounded-lg transition-colors",
              isTransformMode && transformMode === "rotate"
                ? "bg-blue-600 text-white"
                : "bg-gray-800/80 hover:bg-gray-700 text-white disabled:opacity-50 disabled:cursor-not-allowed"
            )}
            title="Rotate Model"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M4 2a1 1 0 011 1v2.101a7.002 7.002 0 0111.601 2.566 1 1 0 11-1.885.666A5.002 5.002 0 005.999 7H9a1 1 0 010 2H4a1 1 0 01-1-1V3a1 1 0 011-1zm.008 9.057a1 1 0 011.276.61A5.002 5.002 0 0014.001 13H11a1 1 0 110-2h5a1 1 0 011 1v5a1 1 0 11-2 0v-2.101a7.002 7.002 0 01-11.601-2.566 1 1 0 01.61-1.276z" clipRule="evenodd" />
            </svg>
          </button>
        </div>

        <div className="flex items-center gap-2 pointer-events-auto">
          <button
            onClick={toggleAnnotationMode}
            disabled={!selectedModelId || isExternalModel}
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
            disabled={!selectedModelId || isExternalModel}
            className={cn(
              "flex items-center gap-2 px-4 py-2 rounded-lg font-medium text-sm transition-all",
              showAnnotations
                ? "bg-amber-600/80 hover:bg-amber-600 text-white"
                : "bg-gray-800/80 hover:bg-gray-700 text-white disabled:opacity-50 disabled:cursor-not-allowed"
            )}
            title="Toggle Annotations Visibility"
            style={{ opacity: isExternalModel ? 0.5 : 1 }}
          >
            <span>{showAnnotations ? "👁" : "👁‍🗨"}</span>
            {showAnnotations ? "Hide Pins" : "Show Pins"}
          </button>
        </div>

        <div className="flex items-center gap-2 pointer-events-auto">
          <button
            onClick={handleEnterVR}
            disabled={isExternalModel}
            className="flex items-center gap-2 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 disabled:from-gray-700 disabled:to-gray-700 disabled:opacity-50 disabled:cursor-not-allowed text-white px-4 py-2 rounded-lg font-medium text-sm transition-all shadow-lg shadow-purple-500/25"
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
          <p className="text-gray-400 text-sm">{selectedModel.type === 'external' ? 'External Model (Sketchfab)' : selectedModel.description}</p>
          {isAnnotationMode && !isExternalModel && (
            <p className="text-green-400 text-xs mt-1 animate-pulse">
              Click on the model to add an annotation pin
            </p>
          )}
        </div>
      )}
    </div>
  );
}
