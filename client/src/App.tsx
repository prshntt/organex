import { Scene3D } from "@/components/viewer/Scene3D";
import { ModelLibrary } from "@/components/ui/ModelLibrary";
import { ViewerControls } from "@/components/ui/ViewerControls";
import { Header } from "@/components/ui/Header";
import "@fontsource/inter";

function App() {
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
