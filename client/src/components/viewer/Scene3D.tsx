import { Suspense, useRef, useEffect, useState } from "react";
import { Canvas } from "@react-three/fiber";
import { OrbitControls, Environment, Grid, Html } from "@react-three/drei";
import { XR, createXRStore, useXRControllerButtonEvent, useXR } from "@react-three/xr";
import { useModelViewer } from "@/lib/stores/useModelViewer";
import { ModelRenderer } from "./ModelRenderer";

const xrStore = createXRStore();

function XRSessionHandler() {
  const { toggleVRMode } = useModelViewer();
  const xr = useXR();
  const wasInSession = useRef(false);

  useEffect(() => {
    const isInSession = xr.session !== null;
    if (isInSession !== wasInSession.current) {
      toggleVRMode();
      wasInSession.current = isInSession;
    }
  }, [xr.session, toggleVRMode]);

  return null;
}

function VRControllerHandler() {
  const { toggleAnnotationMode } = useModelViewer();
  
  useXRControllerButtonEvent("a-button", (state) => {
    if (state === "pressed") {
      toggleAnnotationMode();
    }
  });
  
  return null;
}

function SceneContent() {
  const { models, selectedModelId, zoomLevel, isVRMode } = useModelViewer();
  const controlsRef = useRef<any>(null);
  const selectedModel = models.find((m) => m.id === selectedModelId);

  useEffect(() => {
    if (controlsRef.current && !isVRMode) {
      controlsRef.current.object.position.z = 5 / zoomLevel;
      controlsRef.current.update();
    }
  }, [zoomLevel, isVRMode]);

  return (
    <>
      <ambientLight intensity={0.5} />
      <directionalLight position={[10, 10, 5]} intensity={1} castShadow />
      <directionalLight position={[-10, 5, -5]} intensity={0.5} />
      <pointLight position={[0, 5, 0]} intensity={0.5} />
      
      <Environment preset="studio" />
      
      {!isVRMode && (
        <OrbitControls
          ref={controlsRef}
          enablePan={true}
          enableZoom={true}
          enableRotate={true}
          minDistance={1}
          maxDistance={20}
          makeDefault
        />
      )}

      <Grid
        args={[20, 20]}
        position={[0, -2, 0]}
        cellSize={0.5}
        cellThickness={0.5}
        cellColor="#444"
        sectionSize={2}
        sectionThickness={1}
        sectionColor="#666"
        fadeDistance={30}
        fadeStrength={1}
        followCamera={false}
      />

      {selectedModel ? (
        <Suspense fallback={
          <Html center>
            <div className="text-white bg-gray-800 px-4 py-2 rounded">Loading model...</div>
          </Html>
        }>
          <ModelRenderer model={selectedModel} />
        </Suspense>
      ) : (
        <Html center>
          <div className="text-center text-gray-400 select-none">
            <p className="text-lg mb-2">Select a model from the library</p>
            <p className="text-sm">or import your own 3D model</p>
          </div>
        </Html>
      )}

      <XRSessionHandler />
      {isVRMode && <VRControllerHandler />}
    </>
  );
}

interface Scene3DProps {
  onEnterVR?: () => void;
}

export function Scene3D({ onEnterVR }: Scene3DProps) {
  return (
    <div className="w-full h-full">
      <Canvas
        shadows
        camera={{ position: [0, 2, 5], fov: 50 }}
        gl={{ 
          antialias: true,
          alpha: false,
          powerPreference: "high-performance",
        }}
      >
        <XR store={xrStore}>
          <color attach="background" args={["#1a1a2e"]} />
          <fog attach="fog" args={["#1a1a2e", 10, 50]} />
          <SceneContent />
        </XR>
      </Canvas>
    </div>
  );
}

export { xrStore };
