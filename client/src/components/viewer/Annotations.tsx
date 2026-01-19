import { Html } from "@react-three/drei";
import { useState } from "react";
import { type Annotation } from "@/lib/stores/useModelViewer";

interface AnnotationPinProps {
  annotation: Annotation;
  onUpdate: (text: string) => void;
  onRemove: () => void;
  isVR: boolean;
}

export function AnnotationPin({ annotation, onUpdate, onRemove, isVR }: AnnotationPinProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [text, setText] = useState(annotation.text);

  const handleSave = () => {
    onUpdate(text);
    setIsEditing(false);
  };

  if (isVR) {
    return (
      <group position={annotation.position}>
        <mesh>
          <sphereGeometry args={[0.05, 16, 16]} />
          <meshStandardMaterial color="#f59e0b" emissive="#f59e0b" emissiveIntensity={0.5} />
        </mesh>
        <mesh position={[0, 0.08, 0]}>
          <cylinderGeometry args={[0.01, 0.01, 0.06, 8]} />
          <meshStandardMaterial color="#f59e0b" />
        </mesh>
      </group>
    );
  }

  return (
    <group position={annotation.position}>
      <mesh onClick={() => setIsExpanded(!isExpanded)}>
        <sphereGeometry args={[0.05, 16, 16]} />
        <meshStandardMaterial color="#f59e0b" emissive="#f59e0b" emissiveIntensity={0.5} />
      </mesh>
      <mesh position={[0, 0.08, 0]}>
        <cylinderGeometry args={[0.01, 0.01, 0.06, 8]} />
        <meshStandardMaterial color="#f59e0b" />
      </mesh>
      
      {isExpanded && (
        <Html
          position={[0, 0.15, 0]}
          center
          style={{
            pointerEvents: 'auto',
          }}
        >
          <div className="bg-gray-900 text-white rounded-lg shadow-xl p-3 min-w-[200px] max-w-[300px]">
            {isEditing ? (
              <div className="space-y-2">
                <textarea
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  className="w-full bg-gray-800 text-white text-sm p-2 rounded border border-gray-700 focus:border-blue-500 focus:outline-none resize-none"
                  rows={3}
                  autoFocus
                />
                <div className="flex gap-2">
                  <button
                    onClick={handleSave}
                    className="flex-1 bg-blue-600 hover:bg-blue-700 text-white text-xs py-1 px-2 rounded transition-colors"
                  >
                    Save
                  </button>
                  <button
                    onClick={() => {
                      setText(annotation.text);
                      setIsEditing(false);
                    }}
                    className="flex-1 bg-gray-700 hover:bg-gray-600 text-white text-xs py-1 px-2 rounded transition-colors"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <div>
                <p className="text-sm mb-2">{annotation.text}</p>
                <div className="flex gap-2">
                  <button
                    onClick={() => setIsEditing(true)}
                    className="flex-1 bg-gray-700 hover:bg-gray-600 text-white text-xs py-1 px-2 rounded transition-colors"
                  >
                    Edit
                  </button>
                  <button
                    onClick={onRemove}
                    className="flex-1 bg-red-600 hover:bg-red-700 text-white text-xs py-1 px-2 rounded transition-colors"
                  >
                    Delete
                  </button>
                </div>
              </div>
            )}
          </div>
        </Html>
      )}
    </group>
  );
}

interface AnnotationInputProps {
  position: [number, number, number];
  onSave: (text: string) => void;
  onCancel: () => void;
}

export function AnnotationInput({ position, onSave, onCancel }: AnnotationInputProps) {
  const [text, setText] = useState("");

  const handleSubmit = () => {
    if (text.trim()) {
      onSave(text.trim());
    }
  };

  return (
    <group position={position}>
      <mesh>
        <sphereGeometry args={[0.06, 16, 16]} />
        <meshStandardMaterial color="#22c55e" emissive="#22c55e" emissiveIntensity={0.8} />
      </mesh>
      <Html
        position={[0, 0.15, 0]}
        center
        style={{ pointerEvents: 'auto' }}
      >
        <div className="bg-gray-900 text-white rounded-lg shadow-xl p-3 min-w-[220px]">
          <p className="text-xs text-gray-400 mb-2">Add annotation</p>
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Enter your note..."
            className="w-full bg-gray-800 text-white text-sm p-2 rounded border border-gray-700 focus:border-green-500 focus:outline-none resize-none"
            rows={2}
            autoFocus
          />
          <div className="flex gap-2 mt-2">
            <button
              onClick={handleSubmit}
              disabled={!text.trim()}
              className="flex-1 bg-green-600 hover:bg-green-700 disabled:bg-gray-700 disabled:cursor-not-allowed text-white text-xs py-1.5 px-2 rounded transition-colors"
            >
              Add Pin
            </button>
            <button
              onClick={onCancel}
              className="flex-1 bg-gray-700 hover:bg-gray-600 text-white text-xs py-1.5 px-2 rounded transition-colors"
            >
              Cancel
            </button>
          </div>
        </div>
      </Html>
    </group>
  );
}
