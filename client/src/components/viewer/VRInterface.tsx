import { Html } from "@react-three/drei";
import { useModelViewer } from "@/lib/stores/useModelViewer";
import { useEffect, useState } from "react";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";

export function VRInterface() {
  const { models, selectedModelId, selectModel, isAnnotationMode, toggleAnnotationMode, toggleShowAnnotations, showAnnotations } = useModelViewer();
  const { camera } = useThree();

  // Position the UI in front of the camera initially
  const [position] = useState(new THREE.Vector3(0, 1.5, -0.5));
  const [rotation] = useState(new THREE.Euler(-0.1, 0, 0));

  return (
    <group position={position} rotation={rotation} name="vr-ui-panel">
      <Html
        transform
        occlude
        distanceFactor={1.5}
        position={[0, 0, 0]}
        style={{
          width: '400px',
          userSelect: 'none',
        }}
      >
        <div className="bg-black/80 backdrop-blur-md border border-cyan-500/30 rounded-2xl p-6 shadow-[0_0_30px_rgba(0,255,255,0.2)] text-white font-sans">
          <div className="flex items-center justify-between mb-6 border-b border-white/10 pb-4">
            <h2 className="text-xl font-bold bg-gradient-to-r from-cyan-400 to-blue-500 bg-clip-text text-transparent">
              Organ Explorer XR
            </h2>
            <div className="px-3 py-1 bg-cyan-500/20 rounded-full text-xs text-cyan-300 border border-cyan-500/30">
              Quest 3 Mode
            </div>
          </div>

          <div className="space-y-6">
            <div>
              <h3 className="text-sm uppercase tracking-wider text-gray-400 mb-3 font-semibold">Select Model</h3>
              <div className="grid grid-cols-2 gap-2 max-h-[200px] overflow-y-auto pr-2 custom-scrollbar">
                {models.map((model) => (
                  <button
                    key={model.id}
                    onClick={() => selectModel(model.id)}
                    className={`
                      p-3 rounded-xl text-left transition-all duration-200 group relative overflow-hidden
                      ${selectedModelId === model.id
                        ? 'bg-gradient-to-br from-cyan-600 to-blue-700 shadow-lg border-transparent text-white'
                        : 'bg-white/5 hover:bg-white/10 border-white/10 text-gray-300'
                      }
                      border
                    `}
                  >
                    <div className="relative z-10">
                      <div className="font-medium text-sm truncate">{model.name}</div>
                      <div className="text-[10px] opacity-60 truncate">{model.category}</div>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <h3 className="text-sm uppercase tracking-wider text-gray-400 mb-3 font-semibold">Controls</h3>
              <div className="flex gap-2">
                <button
                  onClick={toggleAnnotationMode}
                  className={`flex-1 py-3 px-4 rounded-xl text-sm font-medium transition-all ${isAnnotationMode
                      ? 'bg-amber-500/20 text-amber-300 border border-amber-500/50'
                      : 'bg-white/5 hover:bg-white/10 text-gray-300 border border-white/10'
                    }`}
                >
                  {isAnnotationMode ? 'Targeting...' : 'Place Label'}
                </button>

                <button
                  onClick={toggleShowAnnotations}
                  className={`flex-1 py-3 px-4 rounded-xl text-sm font-medium transition-all ${showAnnotations
                      ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/50'
                      : 'bg-white/5 hover:bg-white/10 text-gray-300 border border-white/10'
                    }`}
                >
                  {showAnnotations ? 'Labels On' : 'Labels Off'}
                </button>
              </div>
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-white/10 text-center">
            <p className="text-[10px] text-gray-500 mb-2">
              Point at object and press 'A' to interact
            </p>
            <p className="text-xs tracking-[0.2em] font-bold text-cyan-500/50 uppercase">
              Prashant Tiwari
            </p>
          </div>
        </div>
      </Html>
    </group>
  );
}
