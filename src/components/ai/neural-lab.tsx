"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Activity, BrainCircuit, Check, ChevronRight, CircleDot, Loader2, Pause, Play, RotateCcw, Save, StepForward, Zap } from "lucide-react";
import { DEFAULT_NEURAL_CONFIG, NEURAL_PRESETS, NeuralNetwork, createNeuralDataset, type NeuralActivation, type NeuralConfig, type NeuralDataset, type NeuralPoint } from "@/lib/ai/neural";
import { aiPost, getAiSessionKey } from "@/lib/ai/client";
import { AiMetric } from "@/components/ai/ai-ui";
import { cn } from "@/lib/cn";

type Metrics = { loss: number; accuracy: number };
type HistoryPoint = { epoch: number; loss: number; accuracy: number };
const datasetOptions: Array<{ id: NeuralDataset; label: string; hint: string }> = [
  { id: "xor", label: "XOR", hint: "non-linear quadrants" },
  { id: "or", label: "OR", hint: "linear boundary" },
  { id: "and", label: "AND", hint: "single corner" },
  { id: "circle", label: "Circle", hint: "radial boundary" },
];

export function NeuralLab() {
  const [config, setConfig] = useState<NeuralConfig>({ ...DEFAULT_NEURAL_CONFIG, hiddenLayers: [...DEFAULT_NEURAL_CONFIG.hiddenLayers] });
  const [running, setRunning] = useState(false);
  const [epoch, setEpoch] = useState(0);
  const [metrics, setMetrics] = useState<Metrics>({ loss: 0, accuracy: 0 });
  const [history, setHistory] = useState<HistoryPoint[]>([]);
  const [version, setVersion] = useState(0);
  const [saveState, setSaveState] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const [experimentName, setExperimentName] = useState("XOR boundary · my first network");
  const networkRef = useRef<NeuralNetwork | null>(null);
  const pointsRef = useRef<NeuralPoint[]>([]);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const epochRef = useRef(0);
  const configRef = useRef(config);
  configRef.current = config;

  const parameterCount = useMemo(() => {
    const network = networkRef.current;
    if (!network) return 0;
    return network.layerSizes.slice(1).reduce((total, size, index) => total + size * network.layerSizes[index] + size, 0);
  }, [version, config]); // eslint-disable-line react-hooks/exhaustive-deps

  const initialize = useCallback(() => {
    const network = new NeuralNetwork(config, 42 + config.dataset.length);
    const points = createNeuralDataset(config.dataset, 150, config.noise);
    networkRef.current = network;
    pointsRef.current = points;
    epochRef.current = 0;
    setEpoch(0);
    setHistory([]);
    setMetrics(network.evaluate(points));
    setRunning(false);
    setSaveState("idle");
    setVersion((value) => value + 1);
  }, [config]);

  useEffect(() => { initialize(); }, [initialize]);

  useEffect(() => {
    if (!running) return;
    const timer = window.setInterval(() => {
      const network = networkRef.current;
      const points = pointsRef.current;
      const currentConfig = configRef.current;
      if (!network || !points.length) return;
      let loss = 0;
      const steps = Math.min(3, currentConfig.epochs - epochRef.current);
      for (let index = 0; index < steps; index++) {
        loss = network.trainEpoch(points);
        epochRef.current += 1;
      }
      const nextMetrics = network.evaluate(points);
      const nextEpoch = epochRef.current;
      setEpoch(nextEpoch);
      setMetrics(nextMetrics);
      setHistory((previous) => [...previous.slice(-79), { epoch: nextEpoch, loss: nextMetrics.loss, accuracy: nextMetrics.accuracy }]);
      setVersion((value) => value + 1);
      if (nextEpoch >= currentConfig.epochs) setRunning(false);
    }, 70);
    return () => window.clearInterval(timer);
  }, [running]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const network = networkRef.current;
    const points = pointsRef.current;
    if (!canvas || !network || !points.length) return;
    const context = canvas.getContext("2d");
    if (!context) return;
    const width = canvas.width;
    const height = canvas.height;
    const pad = 28;
    const plotW = width - pad * 2;
    const plotH = height - pad * 2;
    const toX = (x: number) => pad + ((x + 1.12) / 2.24) * plotW;
    const toY = (y: number) => pad + ((1.12 - y) / 2.24) * plotH;
    context.clearRect(0, 0, width, height);
    context.fillStyle = "#090b17";
    context.fillRect(0, 0, width, height);
    // Decision surface sampled from the actual network output.
    const cells = 46;
    const cellW = plotW / cells;
    const cellH = plotH / cells;
    for (let row = 0; row < cells; row++) {
      for (let column = 0; column < cells; column++) {
        const x = -1.12 + ((column + 0.5) / cells) * 2.24;
        const y = 1.12 - ((row + 0.5) / cells) * 2.24;
        const prediction = network.predict(x, y);
        const alpha = 0.08 + Math.abs(prediction - 0.5) * 0.42;
        context.fillStyle = prediction >= 0.5 ? `rgba(139, 92, 246, ${alpha})` : `rgba(34, 211, 238, ${alpha})`;
        context.fillRect(pad + column * cellW, pad + row * cellH, cellW + 0.5, cellH + 0.5);
      }
    }
    context.strokeStyle = "rgba(148, 163, 184, 0.13)";
    context.lineWidth = 1;
    for (let index = 0; index <= 4; index++) {
      const x = pad + (plotW / 4) * index;
      const y = pad + (plotH / 4) * index;
      context.beginPath(); context.moveTo(x, pad); context.lineTo(x, height - pad); context.stroke();
      context.beginPath(); context.moveTo(pad, y); context.lineTo(width - pad, y); context.stroke();
    }
    context.strokeStyle = "rgba(226, 232, 240, 0.35)";
    context.beginPath(); context.moveTo(toX(0), pad); context.lineTo(toX(0), height - pad); context.stroke();
    context.beginPath(); context.moveTo(pad, toY(0)); context.lineTo(width - pad, toY(0)); context.stroke();
    points.forEach((point) => {
      context.beginPath();
      context.arc(toX(point.x), toY(point.y), 4.2, 0, Math.PI * 2);
      context.fillStyle = point.label ? "#c4b5fd" : "#67e8f9";
      context.fill();
      context.strokeStyle = point.label ? "#f5f3ff" : "#ecfeff";
      context.lineWidth = 1.2;
      context.stroke();
    });
    context.fillStyle = "#64748b";
    context.font = "11px JetBrains Mono, monospace";
    context.fillText("x₁", width - 42, toY(0) - 8);
    context.fillText("x₂", toX(0) + 8, 18);
  }, [version, config.dataset]);

  const updateConfig = <K extends keyof NeuralConfig>(key: K, value: NeuralConfig[K]) => {
    setRunning(false);
    setConfig((previous) => ({ ...previous, [key]: value }));
  };
  const step = () => {
    const network = networkRef.current;
    const points = pointsRef.current;
    if (!network || !points.length || epochRef.current >= config.epochs) return;
    network.trainEpoch(points);
    epochRef.current += 1;
    const next = network.evaluate(points);
    setEpoch(epochRef.current);
    setMetrics(next);
    setHistory((previous) => [...previous.slice(-79), { epoch: epochRef.current, ...next }]);
    setVersion((value) => value + 1);
  };
  const saveExperiment = async () => {
    setSaveState("saving");
    try {
      await aiPost("/api/ai/experiments", {
        sessionKey: getAiSessionKey(), name: experimentName.trim() || "Untitled neural experiment", kind: "neural-network",
        config: { ...config, parameters: parameterCount },
        metrics: { ...metrics, epochs: epoch, history: history.slice(-20), durationMs: epoch * 70 },
      });
      setSaveState("saved");
    } catch { setSaveState("error"); }
  };
  const snapshot = networkRef.current?.snapshot();
  const progress = Math.min(100, (epoch / config.epochs) * 100);

  return (
    <div className="space-y-6">
      <div className="grid items-start gap-6 xl:grid-cols-[290px_minmax(0,1fr)_280px]">
        <aside className="ai-panel p-5 xl:sticky xl:top-24">
          <div className="flex items-center gap-2 font-mono text-[0.66rem] font-bold uppercase tracking-[0.16em] text-slate-300"><SlidersIcon /> network configuration</div>
          <div className="mt-5"><label className="ai-label">dataset</label><div className="mt-2 grid grid-cols-2 gap-2">{datasetOptions.map((option) => <button key={option.id} type="button" onClick={() => { updateConfig("dataset", option.id); setExperimentName(`${option.label} boundary · my network`); }} className={cn("rounded-xl border p-3 text-left transition", config.dataset === option.id ? "ai-tab-active" : "border-white/10 text-slate-500 hover:border-white/25")}><span className="block font-display text-sm font-bold">{option.label}</span><span className="mt-1 block font-mono text-[0.55rem] text-slate-600">{option.hint}</span></button>)}</div></div>
          <div className="mt-5"><label htmlFor="architecture" className="ai-label">hidden architecture</label><select id="architecture" value={config.hiddenLayers.join(",")} onChange={(event) => { const preset = NEURAL_PRESETS.find((item) => item.value === event.target.value); if (preset) updateConfig("hiddenLayers", preset.layers); }} className="ai-input mt-2 appearance-none">{NEURAL_PRESETS.map((preset) => <option key={preset.value} value={preset.value} className="bg-[#11101f]">{preset.label}</option>)}</select></div>
          <div className="mt-5"><label className="ai-label">activation</label><div className="mt-2 flex rounded-xl border border-white/10 bg-black/20 p-1">{(["tanh", "sigmoid", "relu"] as NeuralActivation[]).map((activation) => <button key={activation} type="button" onClick={() => updateConfig("activation", activation)} className={cn("flex-1 rounded-lg px-2 py-2 font-mono text-[0.65rem] font-bold transition", config.activation === activation ? "bg-violet-400/20 text-violet-100" : "text-slate-600 hover:text-white")}>{activation}</button>)}</div></div>
          <RangeControl label="learning rate" value={config.learningRate} min={0.01} max={0.3} step={0.01} display={config.learningRate.toFixed(2)} onChange={(value) => updateConfig("learningRate", value)} />
          <RangeControl label="dataset noise" value={config.noise} min={0} max={0.2} step={0.01} display={config.noise.toFixed(2)} onChange={(value) => updateConfig("noise", value)} />
          <RangeControl label="max epochs" value={config.epochs} min={50} max={1000} step={50} display={`${config.epochs}`} onChange={(value) => updateConfig("epochs", value)} />
          <button type="button" onClick={initialize} className="ai-button ai-button-secondary mt-5 w-full !py-2.5 !text-xs"><RotateCcw className="h-3.5 w-3.5" /> Reinitialize weights</button>
          <div className="mt-5 rounded-xl border border-white/10 bg-black/20 p-3 font-mono text-[0.6rem] leading-5 text-slate-500"><p><span className="text-violet-300">layers</span> [{config.hiddenLayers.join(", ")}]</p><p><span className="text-cyan-300">parameters</span> {parameterCount}</p><p><span className="text-lime-300">optimizer</span> SGD + BCE</p></div>
        </aside>

        <section className="ai-panel overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 px-5 py-4"><div className="flex items-center gap-2 font-mono text-[0.66rem] font-bold uppercase tracking-[0.16em] text-slate-300"><Activity className="h-4 w-4 text-cyan-300" /> decision surface / live</div><div className="flex items-center gap-3 font-mono text-[0.6rem] text-slate-500"><span className="flex items-center gap-1.5"><i className="h-2 w-2 rounded-full bg-violet-300" /> class 1</span><span className="flex items-center gap-1.5"><i className="h-2 w-2 rounded-full bg-cyan-300" /> class 0</span></div></div>
          <div className="p-3 sm:p-5"><canvas ref={canvasRef} width={720} height={520} className="h-auto w-full rounded-xl border border-white/10 bg-[#090b17]" aria-label="Neural network decision boundary visualization" /><div className="mt-3 flex flex-wrap items-center justify-between gap-2 font-mono text-[0.6rem] text-slate-600"><span>input space [−1.12, 1.12]²</span><span>surface sampled from {epoch.toLocaleString()} epochs of weights</span></div></div>
          <div className="border-t border-white/10 p-5"><div className="mb-4 flex items-center justify-between"><div><p className="font-mono text-[0.64rem] font-bold uppercase tracking-[0.16em] text-slate-400">computational graph</p><p className="mt-1 text-xs text-slate-600">line opacity = absolute weight magnitude</p></div><span className="ai-chip">{config.activation} / sigmoid output</span></div><NetworkGraph snapshot={snapshot} version={version} /></div>
        </section>

        <aside className="space-y-4 xl:sticky xl:top-24">
          <div className="ai-panel p-5"><div className="flex items-center justify-between"><span className="font-mono text-[0.64rem] font-bold uppercase tracking-[0.16em] text-slate-400">training status</span><span className={cn("ai-chip", running ? "!border-lime-300/25 !text-lime-200" : "!text-slate-400")}><span className={cn("h-1.5 w-1.5 rounded-full", running ? "bg-lime-300 ai-pulse-dot" : "bg-slate-500")} />{running ? "learning" : epoch >= config.epochs ? "finished" : "paused"}</span></div><div className="mt-5 grid grid-cols-2 gap-2"><AiMetric label="epoch" value={<>{epoch}<span className="text-sm text-slate-600"> / {config.epochs}</span></>} accent="violet" /><AiMetric label="accuracy" value={`${(metrics.accuracy * 100).toFixed(1)}%`} accent="lime" /><AiMetric label="loss / BCE" value={metrics.loss.toFixed(4)} accent="cyan" /><AiMetric label="parameters" value={parameterCount} accent="amber" /></div><div className="ai-progress mt-4"><span style={{ width: `${progress}%` }} /></div><div className="mt-2 flex justify-between font-mono text-[0.58rem] text-slate-600"><span>optimization progress</span><span>{progress.toFixed(0)}%</span></div><div className="mt-5 flex gap-2"><button type="button" onClick={() => { if (epoch >= config.epochs) initialize(); setRunning((value) => !value); }} className={cn("ai-button flex-1 !py-2.5 !text-xs", running ? "ai-button-secondary" : "ai-button-primary")}>{running ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}{running ? "Pause" : epoch > 0 ? "Resume" : "Train"}</button><button type="button" onClick={step} disabled={running || epoch >= config.epochs} className="ai-button ai-button-secondary !px-3 !py-2.5" title="Train one epoch"><StepForward className="h-4 w-4" /></button></div></div>
          <div className="ai-panel p-5"><div className="flex items-center justify-between"><p className="font-mono text-[0.64rem] font-bold uppercase tracking-[0.16em] text-slate-400">loss curve</p><span className="font-mono text-[0.58rem] text-slate-600">last {history.length} epochs</span></div><LossChart history={history} /><div className="mt-2 flex justify-between font-mono text-[0.55rem] text-slate-600"><span>high loss</span><span className="text-cyan-300">— loss</span><span className="text-lime-300">— accuracy</span></div></div>
          <div className="ai-panel p-5"><label htmlFor="experiment-name" className="ai-label">save to experiment registry</label><input id="experiment-name" value={experimentName} onChange={(event) => setExperimentName(event.target.value)} className="ai-input mt-2 !text-xs" /><button type="button" onClick={saveExperiment} disabled={saveState === "saving" || epoch === 0} className="ai-button ai-button-secondary mt-3 w-full !py-2.5 !text-xs">{saveState === "saving" ? <Loader2 className="h-4 w-4 animate-spin" /> : saveState === "saved" ? <Check className="h-4 w-4 text-lime-300" /> : <Save className="h-4 w-4" />}{saveState === "saving" ? "Saving…" : saveState === "saved" ? "Saved to PostgreSQL" : saveState === "error" ? "Save failed · retry" : "Save experiment"}</button>{saveState === "saved" && <a href="/experiments" className="mt-3 flex items-center justify-center gap-1 font-mono text-[0.62rem] text-cyan-200">open registry <ChevronRight className="h-3 w-3" /></a>}</div>
        </aside>
      </div>
      <div className="grid gap-4 md:grid-cols-3">{[{ icon: Zap, title: "Forward pass", text: "Inputs are multiplied by weights, summed with biases, and transformed by activation functions layer by layer." },{ icon: BrainCircuit, title: "Backpropagation", text: "The output error flows backward through the graph. Each weight receives a gradient and an SGD update." },{ icon: CircleDot, title: "Decision boundary", text: "The colored surface is sampled from the current network. Training changes the weights—and therefore the boundary." }].map((item) => <div key={item.title} className="rounded-2xl border border-white/10 bg-white/[0.025] p-5"><item.icon className="h-5 w-5 text-violet-300" /><h3 className="mt-3 font-display text-lg font-bold text-white">{item.title}</h3><p className="mt-2 text-xs leading-6 text-slate-500">{item.text}</p></div>)}</div>
    </div>
  );
}

function SlidersIcon() { return <SlidersHorizontalIcon />; }
function SlidersHorizontalIcon() { return <svg viewBox="0 0 24 24" className="h-4 w-4 text-violet-300" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M4 7h10M18 7h2M4 17h2M10 17h10M14 4v6M6 14v6" strokeLinecap="round" /></svg>; }
function RangeControl({ label, value, min, max, step, display, onChange }: { label: string; value: number; min: number; max: number; step: number; display: string; onChange: (value: number) => void }) {
  return <div className="mt-5"><div className="flex items-center justify-between"><label className="ai-label">{label}</label><span className="font-mono text-[0.65rem] text-cyan-200">{display}</span></div><input type="range" className="ai-range mt-3" min={min} max={max} step={step} value={value} onChange={(event) => onChange(Number(event.target.value))} aria-label={label} /></div>;
}
function LossChart({ history }: { history: HistoryPoint[] }) {
  if (history.length < 2) return <div className="mt-4 flex h-24 items-center justify-center rounded-xl border border-dashed border-white/10 font-mono text-[0.6rem] text-slate-600">train to plot optimization curves</div>;
  const maxLoss = Math.max(...history.map((item) => item.loss), 0.001);
  const points = history.map((item, index) => `${(index / (history.length - 1)) * 100},${90 - (item.loss / maxLoss) * 75}`).join(" ");
  const accuracyPoints = history.map((item, index) => `${(index / (history.length - 1)) * 100},${90 - item.accuracy * 75}`).join(" ");
  return <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="mt-4 h-24 w-full rounded-xl border border-white/10 bg-black/20"><path d="M0 90H100M0 52H100M0 15H100" stroke="rgba(148,163,184,.12)" strokeWidth="0.5" /><polyline points={points} fill="none" stroke="#67e8f9" strokeWidth="1.5" vectorEffect="non-scaling-stroke" /><polyline points={accuracyPoints} fill="none" stroke="#bef264" strokeWidth="1.2" strokeDasharray="3 2" vectorEffect="non-scaling-stroke" /></svg>;
}
function NetworkGraph({ snapshot, version }: { snapshot: ReturnType<NeuralNetwork["snapshot"]> | undefined; version: number }) {
  if (!snapshot) return <div className="flex h-48 items-center justify-center font-mono text-xs text-slate-600">initializing graph…</div>;
  const width = 720; const height = 230; const layers = snapshot.layerSizes;
  const positions = layers.map((size, layer) => Array.from({ length: size }, (_, node) => ({ x: 55 + (layer / Math.max(1, layers.length - 1)) * (width - 110), y: height / 2 + (node - (size - 1) / 2) * Math.min(48, 160 / Math.max(1, size - 1)) })));
  return <svg key={version} viewBox={`0 0 ${width} ${height}`} className="h-auto max-h-64 w-full overflow-visible"><g>{layers.slice(1).map((_, layerIndex) => { const layer = layerIndex + 1; return positions[layer].flatMap((target, targetIndex) => positions[layer - 1].map((source, sourceIndex) => { const weight = snapshot.weights[layer]?.[targetIndex]?.[sourceIndex] ?? 0; return <line key={`${layer}-${targetIndex}-${sourceIndex}`} x1={source.x} y1={source.y} x2={target.x} y2={target.y} stroke={weight >= 0 ? "#67e8f9" : "#a78bfa"} strokeOpacity={Math.min(0.65, 0.08 + Math.abs(weight) * 0.7)} strokeWidth={Math.min(2.2, 0.45 + Math.abs(weight) * 1.5)} />; })); })}</g><g>{positions.map((layer, layerIndex) => layer.map((point, nodeIndex) => <g key={`${layerIndex}-${nodeIndex}`}><circle cx={point.x} cy={point.y} r={layerIndex === 0 || layerIndex === layers.length - 1 ? 12 : 9} fill="#11152a" stroke={layerIndex === layers.length - 1 ? "#bef264" : layerIndex === 0 ? "#67e8f9" : "#a78bfa"} strokeWidth="1.5" /><text x={point.x} y={point.y + 3} textAnchor="middle" fill="#cbd5e1" fontSize="8" fontFamily="JetBrains Mono, monospace">{layerIndex === 0 ? `x${nodeIndex + 1}` : layerIndex === layers.length - 1 ? "ŷ" : `h${nodeIndex + 1}`}</text></g>))}</g><g fill="#64748b" fontSize="9" fontFamily="JetBrains Mono, monospace">{layers.map((size, index) => <text key={index} x={positions[index][0]?.x ?? 0} y={height - 5} textAnchor="middle">{index === 0 ? "input" : index === layers.length - 1 ? "output" : `hidden ${index}`}</text>)}</g></svg>;
}
