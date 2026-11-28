import React from 'react';
import { MinecraftCanvas3D } from './components/MinecraftWorld/MinecraftCanvas3D';

export const App: React.FC = () => {
  return (
    <main className="w-full h-screen overflow-hidden bg-slate-950">
      <MinecraftCanvas3D />
    </main>
  );
};

export default App;
