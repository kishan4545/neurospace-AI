import { cn } from "@/lib/cn";

const nodes = [
  [12, 50], [12, 25], [12, 75], [34, 15], [34, 38], [34, 62], [34, 85], [58, 25], [58, 50], [58, 75], [82, 38], [82, 62], [94, 50],
];
const links = [[0,3],[0,4],[1,3],[1,4],[1,5],[2,5],[2,6],[3,7],[4,7],[4,8],[5,8],[5,9],[6,9],[7,10],[8,10],[8,11],[9,11],[10,12],[11,12]];

export function NeuralConstellation({ className }: { className?: string }) {
  return (
    <div className={cn("relative", className)} aria-hidden="true">
      <div className="absolute inset-[12%] rounded-full bg-violet-600/20 blur-[70px]" />
      <svg viewBox="0 0 106 100" className="relative h-full w-full overflow-visible">
        <defs>
          <linearGradient id="constellation-line" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#a78bfa" stopOpacity="0.25"/><stop offset="0.5" stopColor="#67e8f9" stopOpacity="0.8"/><stop offset="1" stopColor="#bef264" stopOpacity="0.35"/></linearGradient>
          <radialGradient id="constellation-node"><stop stopColor="#fff"/><stop offset="0.35" stopColor="#a5f3fc"/><stop offset="1" stopColor="#7c3aed" stopOpacity="0.2"/></radialGradient>
          <filter id="constellation-glow"><feGaussianBlur stdDeviation="1.8" result="blur"/><feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
        </defs>
        <g fill="none" stroke="url(#constellation-line)" strokeWidth="0.45">
          {links.map(([a,b], index) => <line key={index} x1={nodes[a][0]} y1={nodes[a][1]} x2={nodes[b][0]} y2={nodes[b][1]} className="ai-data-line" style={{ animationDelay: `${index * 0.17}s` }} />)}
        </g>
        <g filter="url(#constellation-glow)">
          {nodes.map(([x,y], index) => <g key={index} className="ai-node-float" style={{ animationDelay: `${index * 0.23}s` }}><circle cx={x} cy={y} r={index === 12 ? 3.3 : index % 4 === 0 ? 2.2 : 1.65} fill="url(#constellation-node)" /><circle cx={x} cy={y} r={index === 12 ? 6 : 3.8} fill="none" stroke={index === 12 ? "#bef264" : "#67e8f9"} strokeOpacity="0.25" strokeWidth="0.45" className="ai-node-ring" /></g>)}
        </g>
      </svg>
      <div className="absolute left-[2%] top-[8%] rounded-xl border border-violet-300/20 bg-[#0d0b1d]/80 px-3 py-2 font-mono text-[0.6rem] text-violet-200 shadow-xl backdrop-blur-md ai-float-slow"><span className="text-slate-500">layer_02</span><br/>activation <span className="text-cyan-200">tanh</span></div>
    </div>
  );
}
