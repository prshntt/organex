import { useState, useRef } from "react";
import { useModelViewer, type Model3D } from "@/lib/stores/useModelViewer";
import { cn } from "@/lib/utils";
import { blobStorage } from "@/lib/blobStorage";

const categoryColors: Record<string, string> = {
  anatomy: "bg-red-500/20 text-red-400 border-red-500/30",
  biology: "bg-green-500/20 text-green-400 border-green-500/30",
  chemistry: "bg-blue-500/20 text-blue-400 border-blue-500/30",
  physics: "bg-purple-500/20 text-purple-400 border-purple-500/30",
  custom: "bg-orange-500/20 text-orange-400 border-orange-500/30",
};

const categoryIcons: Record<string, string> = {
  anatomy: "🫀",
  biology: "🧬",
  chemistry: "⚗️",
  physics: "⚛️",
  custom: "📦",
};

interface ModelCardProps {
  model: Model3D;
  isSelected: boolean;
  onClick: () => void;
  onDelete?: () => void;
}

function ModelCard({ model, isSelected, onClick, onDelete }: ModelCardProps) {
  return (
    <div
      onClick={onClick}
      className={cn(
        "p-3 rounded-lg cursor-pointer transition-all duration-200 border",
        isSelected
          ? "bg-blue-600/30 border-blue-500 ring-2 ring-blue-500/50"
          : "bg-gray-800/50 border-gray-700 hover:bg-gray-700/50 hover:border-gray-600"
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <span className="text-lg">{categoryIcons[model.category]}</span>
            <h3 className="font-medium text-white text-sm truncate">{model.name}</h3>
          </div>
          <p className="text-xs text-gray-400 line-clamp-2">{model.description}</p>
          <div className="flex items-center gap-2 mt-2">
            <span
              className={cn(
                "text-xs px-2 py-0.5 rounded-full border",
                categoryColors[model.category]
              )}
            >
              {model.category}
            </span>
            {model.annotations.length > 0 && (
              <span className="text-xs text-amber-400">
                📌 {model.annotations.length}
              </span>
            )}
          </div>
        </div>
        <div
          className="w-8 h-8 rounded-full flex-shrink-0"
          style={{ backgroundColor: model.color }}
        />
      </div>
      {model.type === "imported" && onDelete && (
        <button
          onClick={(e) => {
            e.stopPropagation();
            onDelete();
          }}
          className="mt-2 w-full text-xs text-red-400 hover:text-red-300 hover:bg-red-500/20 py-1 rounded transition-colors"
        >
          Remove
        </button>
      )}
    </div>
  );
}

export function ModelLibrary() {
  const { models, selectedModelId, selectModel, addModel, removeModel } = useModelViewer();
  const [filter, setFilter] = useState<string>("all");
  const [isImporting, setIsImporting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const categories = ["all", "anatomy", "biology", "chemistry", "physics", "custom"];

  const filteredModels = models.filter((m) => filter === "all" || m.category === filter);

  const handleFileImport = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.name.endsWith('.glb') && !file.name.endsWith('.gltf')) {
      alert('Please select a GLB or GLTF file');
      return;
    }

    setIsImporting(true);

    try {
      // 1. Create temporary URL for immediate display
      const url = URL.createObjectURL(file);
      const modelName = file.name.replace(/\.(glb|gltf)$/i, '');

      const newModelId = addModel({
        name: modelName,
        description: `Imported model: ${file.name}`,
        category: "custom",
        type: "imported",
        url: url,
        color: "#6366f1",
      });

      // 2. Persist blob to IndexedDB
      await blobStorage.save(newModelId, file);

      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    } catch (error) {
      console.error('Error importing model:', error);
      alert('Failed to import model. Please try again.');
    } finally {
      setIsImporting(false);
    }
  };

  return (
    <div className="h-full flex flex-col bg-gray-900/95 backdrop-blur-sm">
      <div className="p-4 border-b border-gray-800">
        <h2 className="text-xl font-bold text-white mb-1">3D Model Library</h2>
        <p className="text-sm text-gray-400">STEM Education Models</p>
      </div>

      <div className="p-3 border-b border-gray-800">
        <input
          type="file"
          ref={fileInputRef}
          accept=".glb,.gltf"
          onChange={handleFileImport}
          className="hidden"
        />
        <button
          onClick={() => fileInputRef.current?.click()}
          disabled={isImporting}
          className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 disabled:from-gray-600 disabled:to-gray-600 text-white font-medium py-2.5 px-4 rounded-lg transition-all duration-200 flex items-center justify-center gap-2"
        >
          {isImporting ? (
            <>
              <span className="animate-spin">⏳</span>
              Importing...
            </>
          ) : (
            <>
              <span>📁</span>
              Import 3D Model
            </>
          )}
        </button>
        <p className="text-xs text-gray-500 mt-1.5 text-center">
          Supports GLB and GLTF formats
        </p>
      </div>

      <div className="p-3 border-b border-gray-800">
        <div className="flex flex-wrap gap-1.5">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setFilter(cat)}
              className={cn(
                "px-3 py-1 text-xs rounded-full capitalize transition-all",
                filter === cat
                  ? "bg-blue-600 text-white"
                  : "bg-gray-800 text-gray-400 hover:bg-gray-700 hover:text-gray-300"
              )}
            >
              {cat === "all" ? "📚 All" : `${categoryIcons[cat]} ${cat}`}
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-3 space-y-2">
        {filteredModels.length === 0 ? (
          <div className="text-center text-gray-500 py-8">
            <p>No models in this category</p>
          </div>
        ) : (
          filteredModels.map((model) => (
            <ModelCard
              key={model.id}
              model={model}
              isSelected={model.id === selectedModelId}
              onClick={() => selectModel(model.id)}
              onDelete={model.type === "imported" ? () => removeModel(model.id) : undefined}
            />
          ))
        )}
      </div>

      <div className="p-3 border-t border-gray-800 text-xs text-gray-500">
        {models.length} models available
      </div>
    </div>
  );
}
