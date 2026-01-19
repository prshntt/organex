import { useState } from "react";

export function Header() {
  const [showHelp, setShowHelp] = useState(false);

  return (
    <>
      <header className="absolute top-0 left-0 right-0 z-10 bg-gradient-to-b from-gray-900/90 to-transparent p-4 pointer-events-none">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl flex items-center justify-center">
              <span className="text-xl">🔬</span>
            </div>
            <div>
              <h1 className="text-xl font-bold text-white">STEM 3D Viewer</h1>
              <p className="text-xs text-gray-400">WebXR Immersive Learning</p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="hidden md:block">
              <span className="text-white text-xs tracking-[0.2em] font-bold uppercase border-r border-white/20 pr-4 mr-1">
                Prashant Tiwari
              </span>
            </div>
            <button
              onClick={() => setShowHelp(true)}
              className="bg-gray-800/80 hover:bg-gray-700 text-white px-3 py-2 rounded-lg text-sm flex items-center gap-2 transition-colors pointer-events-auto"
            >
              <span>❓</span>
              Help
            </button>
          </div>
        </div>
      </header>

      {showHelp && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm">
          <div className="bg-gray-900 rounded-2xl max-w-lg w-full mx-4 shadow-2xl border border-gray-700">
            <div className="p-6 border-b border-gray-800">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold text-white">How to Use</h2>
                <button
                  onClick={() => setShowHelp(false)}
                  className="text-gray-400 hover:text-white text-2xl"
                >
                  ×
                </button>
              </div>
            </div>

            <div className="p-6 space-y-4 max-h-[60vh] overflow-y-auto">
              <div className="space-y-3">
                <div className="flex items-start gap-3">
                  <span className="text-2xl">🖱️</span>
                  <div>
                    <h3 className="font-medium text-white">Navigation</h3>
                    <p className="text-sm text-gray-400">
                      Click and drag to rotate. Scroll to zoom. Right-click and drag to pan.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <span className="text-2xl">📌</span>
                  <div>
                    <h3 className="font-medium text-white">Annotations</h3>
                    <p className="text-sm text-gray-400">
                      Click "Add Pins" then click anywhere on the model to add a text annotation.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <span className="text-2xl">📁</span>
                  <div>
                    <h3 className="font-medium text-white">Import Models</h3>
                    <p className="text-sm text-gray-400">
                      Click "Import 3D Model" to load your own GLB/GLTF files from your device.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <span className="text-2xl">🥽</span>
                  <div>
                    <h3 className="font-medium text-white">VR Mode</h3>
                    <p className="text-sm text-gray-400">
                      Click "Enter VR" to view models in immersive mode. Works with Meta Quest 3 browser.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <span className="text-2xl">🎮</span>
                  <div>
                    <h3 className="font-medium text-white">VR Controls</h3>
                    <p className="text-sm text-gray-400">
                      In VR: Use controllers to point and interact. Press A button to toggle annotation mode.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="p-4 border-t border-gray-800">
              <button
                onClick={() => setShowHelp(false)}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white py-2 rounded-lg font-medium transition-colors"
              >
                Got it!
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
