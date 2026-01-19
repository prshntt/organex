import { Suspense, useRef, useEffect, useState } from "react";
import * as THREE from "three";
import { Canvas } from "@react-three/fiber";
import { OrbitControls, Environment, Grid, Html, TransformControls } from "@react-three/drei";
import { XR, createXRStore, useXRControllerButtonEvent, useXR, useXRInputSourceState } from "@react-three/xr";
import { useModelViewer } from "@/lib/stores/useModelViewer";
import { ModelRenderer } from "./ModelRenderer";
import { VRInterface } from "./VRInterface";
import { EffectComposer, Bloom, Vignette } from "@react-three/postprocessing";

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
  const controller = useXRInputSourceState("controller", "right");

  useXRControllerButtonEvent(controller, "a-button", (state) => {
    if (state === "pressed") {
      toggleAnnotationMode();
    }
  });

  return null;
}

function SceneContent() {
  const { models, selectedModelId, zoomLevel, isVRMode, isTransformMode, transformMode } = useModelViewer();
  const controlsRef = useRef<any>(null);
  const modelRef = useRef<THREE.Group>(null);
  const selectedModel = models.find((m) => m.id === selectedModelId);

  const [isDragging, setIsDragging] = useState(false);

  const prevZoomLevel = useRef(zoomLevel);

  useEffect(() => {
    if (controlsRef.current && !isVRMode) {
      // Allow OrbitControls to handle position, but respect initial zoom
      if (prevZoomLevel.current !== zoomLevel) {
        const distance = 5 / zoomLevel;
        controlsRef.current.object.position.setLength(distance);
        controlsRef.current.update();
        prevZoomLevel.current = zoomLevel;
      }
    }
  }, [zoomLevel, isVRMode]);

  // Safety Effect: Ensure OrbitControls is re-enabled when switching modes or models
  // This prevents it from getting stuck in disabled state if TransformControls interaction was interrupted
  useEffect(() => {
    if (controlsRef.current) {
      controlsRef.current.enabled = true;
    }
  }, [isTransformMode, selectedModelId, isVRMode]);

  // Handler to sync zoom level state after manual interaction
  const handleControlsEnd = () => {
    if (controlsRef.current) {
      const distance = controlsRef.current.getDistance();
      // Calculate equivalent zoom level (5 is base distance)
      const newZoom = 5 / distance;
      // We don't want to trigger the useEffect, so update ref first
      prevZoomLevel.current = newZoom;
      // Update global state without triggering loop? 
      // Actually, if we update state, useEffect runs. 
      // So we must ensure the useEffect condition handles it.
      // Since we updated prevZoomLevel.current, the useEffect check (prev !== curr) 
      // will be false IF the state update matches our ref.

      // We need to call setZoomLevel from the store
      // But SceneContent doesn't expose setZoomLevel directly
      // access via useModelViewer().setZoomLevel
      useModelViewer.getState().setZoomLevel(newZoom);
    }
  };

  return (
    <>
      <ambientLight intensity={0.4} />
      <directionalLight position={[10, 10, 5]} intensity={0.8} castShadow />
      <directionalLight position={[-10, 5, -5]} intensity={0.4} />
      <pointLight position={[0, 5, 0]} intensity={0.4} />

      <Environment preset="city" />

      {!isVRMode && (
        <>
          <OrbitControls
            ref={controlsRef}
            enabled={!isDragging}
            enablePan={true}
            enableZoom={true}
            enableRotate={true}
            minDistance={1}
            maxDistance={20}
            makeDefault
            onEnd={handleControlsEnd}
          />
          <EffectComposer disableNormalPass>
            <Bloom luminanceThreshold={1.5} mipmapBlur intensity={0.4} radius={0.4} />
            <Vignette eskil={false} offset={0.1} darkness={1.1} />
          </EffectComposer>
        </>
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
        selectedModel.type === "external" && selectedModel.embedUrl ? (
          <Html fullscreen style={{ pointerEvents: 'none' }}>
            <div className="w-full h-full pointer-events-auto">
              <iframe
                title={selectedModel.name}
                src={selectedModel.embedUrl}
                className="w-full h-full border-0"
                allow="autoplay; fullscreen; xr-spatial-tracking"
                allowFullScreen
              />
            </div>
          </Html>
        ) : (
          <>
            <group ref={modelRef}>
              <Suspense fallback={
                <Html center>
                  <div className="text-white bg-gray-800 px-4 py-2 rounded">Loading model...</div>
                </Html>
              }>
                <ModelRenderer model={selectedModel} />
              </Suspense>
            </group>
            {isTransformMode && modelRef.current && (
              <TransformControls
                object={modelRef.current}
                mode={transformMode}
                onMouseDown={() => setIsDragging(true)}
                onMouseUp={() => setIsDragging(false)}
              />
            )}
          </>
        )
      ) : (
        <Html center>
          <div className="text-center text-gray-400 select-none">
            <p className="text-lg mb-2">Select a model from the library</p>
            <p className="text-sm">or import your own 3D model</p>
          </div>
        </Html>
      )}

      <XRSessionHandler />
      {isVRMode && (
        <>
          <VRControllerHandler />
          <VRInterface />
        </>
      )}
    </>
  );
}

interface Scene3DProps {
  onEnterVR?: () => void;
}

export function Scene3D({ onEnterVR }: Scene3DProps) {
  return (
    <div className="w-full h-full" style={{ touchAction: 'none' }}>
      <Canvas
        shadows
        camera={{ position: [0, 2, 5], fov: 50 }}
        style={{ touchAction: 'none' }}
        gl={{
          antialias: true,
          alpha: false,
          powerPreference: "high-performance",
        }}
      >
        <XR store={xrStore}>
          <Scene3DInner />
        </XR>
      </Canvas>
    </div>
  );
}

function Scene3DInner() {
  const { isVRMode } = useModelViewer();
  return (
    <>
      {!isVRMode && (
        <>
          <color attach="background" args={["#1a1a2e"]} />
          <fog attach="fog" args={["#1a1a2e", 10, 50]} />
        </>
      )}
      <SceneContent />
    </>
  );
}

export { xrStore };
