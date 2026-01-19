import { Suspense, useState, useCallback, forwardRef } from "react";
import * as THREE from "three";
import { useGLTF } from "@react-three/drei";
import { type Model3D, useModelViewer } from "@/lib/stores/useModelViewer";
import {
  HeartModel,
  BrainModel,
  DNAModel,
  CellModel,
  AtomModel,
  MoleculeModel,
  LungModel,
  EyeModel,
} from "@/components/models/TemplateModels";
import { AnnotationPin, AnnotationInput } from "./Annotations";

interface ModelRendererProps {
  model: Model3D;
}

const ImportedModel = forwardRef<THREE.Group, { url: string; color: string; onClick?: (event: THREE.Intersection) => void }>(({ url, color, onClick }, ref) => {
  const { scene } = useGLTF(url);

  const clonedScene = scene.clone();
  clonedScene.traverse((child) => {
    if (child instanceof THREE.Mesh) {
      child.material = new THREE.MeshStandardMaterial({
        color: new THREE.Color(color),
        roughness: 0.4,
        metalness: 0.2,
      });
    }
  });

  return (
    <primitive
      ref={ref}
      object={clonedScene}
      onClick={(e: any) => onClick?.(e.intersections[0])}
    />
  );
});

export function ModelRenderer({ model }: ModelRendererProps) {
  const { isAnnotationMode, showAnnotations, addAnnotation, updateAnnotation, removeAnnotation, isVRMode } = useModelViewer();
  const [pendingAnnotation, setPendingAnnotation] = useState<{
    position: [number, number, number];
    normal: [number, number, number];
  } | null>(null);

  const handleClick = useCallback((intersection: THREE.Intersection) => {
    if (!isAnnotationMode) return;

    const point = intersection.point;
    const normal = intersection.face?.normal || new THREE.Vector3(0, 1, 0);

    setPendingAnnotation({
      position: [point.x, point.y, point.z],
      normal: [normal.x, normal.y, normal.z],
    });
  }, [isAnnotationMode]);

  const handleSaveAnnotation = useCallback((text: string) => {
    if (pendingAnnotation) {
      addAnnotation(model.id, pendingAnnotation.position, pendingAnnotation.normal, text);
      setPendingAnnotation(null);
    }
  }, [pendingAnnotation, model.id, addAnnotation]);

  const renderModel = () => {
    if (model.type === "imported" && model.url) {
      return (
        <Suspense fallback={
          <mesh>
            <boxGeometry args={[1, 1, 1]} />
            <meshStandardMaterial color="#666" wireframe />
          </mesh>
        }>
          <ImportedModel url={model.url} color={model.color} onClick={handleClick} />
        </Suspense>
      );
    }

    switch (model.geometry) {
      case "heart":
        return <HeartModel color={model.color} onClick={handleClick} />;
      case "brain":
        return <BrainModel color={model.color} onClick={handleClick} />;
      case "dna":
        return <DNAModel color={model.color} onClick={handleClick} />;
      case "cell":
        return <CellModel color={model.color} onClick={handleClick} />;
      case "atom":
        return <AtomModel color={model.color} onClick={handleClick} />;
      case "molecule":
        return <MoleculeModel color={model.color} onClick={handleClick} />;
      case "lung":
        return <LungModel color={model.color} onClick={handleClick} />;
      case "eye":
        return <EyeModel color={model.color} onClick={handleClick} />;
      default:
        return (
          <mesh onClick={(e) => handleClick(e.intersections[0])}>
            <boxGeometry args={[1, 1, 1]} />
            <meshStandardMaterial color={model.color} />
          </mesh>
        );
    }
  };

  return (
    <group>
      {renderModel()}

      {showAnnotations && model.annotations.map((annotation) => (
        <AnnotationPin
          key={annotation.id}
          annotation={annotation}
          onUpdate={(text) => updateAnnotation(model.id, annotation.id, text)}
          onRemove={() => removeAnnotation(model.id, annotation.id)}
          isVR={isVRMode}
        />
      ))}

      {pendingAnnotation && (
        <AnnotationInput
          position={pendingAnnotation.position}
          onSave={handleSaveAnnotation}
          onCancel={() => setPendingAnnotation(null)}
        />
      )}
    </group>
  );
}
