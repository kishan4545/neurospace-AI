export type NeuralDataset = "xor" | "or" | "and" | "circle";
export type NeuralActivation = "tanh" | "sigmoid" | "relu";

export type NeuralConfig = {
  dataset: NeuralDataset;
  hiddenLayers: number[];
  learningRate: number;
  activation: NeuralActivation;
  epochs: number;
  noise: number;
};

export type NeuralPoint = { x: number; y: number; label: number };

export const DEFAULT_NEURAL_CONFIG: NeuralConfig = {
  dataset: "xor",
  hiddenLayers: [4, 4],
  learningRate: 0.08,
  activation: "tanh",
  epochs: 400,
  noise: 0.04,
};

export const NEURAL_PRESETS: Array<{ label: string; value: string; layers: number[] }> = [
  { label: "Compact · 4", value: "4", layers: [4] },
  { label: "Balanced · 4 × 4", value: "4,4", layers: [4, 4] },
  { label: "Deep · 6 × 6", value: "6,6", layers: [6, 6] },
  { label: "Wide · 8 × 4 × 4", value: "8,4,4", layers: [8, 4, 4] },
];

function randomGenerator(seed: number) {
  let state = seed >>> 0;
  return () => {
    state = (Math.imul(1664525, state) + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

export function createNeuralDataset(kind: NeuralDataset, count = 140, noise = 0.04): NeuralPoint[] {
  const random = randomGenerator(9182 + kind.length * 97);
  const points: NeuralPoint[] = [];
  for (let index = 0; index < count; index++) {
    let x = random() * 2 - 1;
    let y = random() * 2 - 1;
    if (kind === "circle") {
      const angle = random() * Math.PI * 2;
      const radius = Math.sqrt(random()) * 0.98;
      x = Math.cos(angle) * radius;
      y = Math.sin(angle) * radius;
    }
    x += (random() - 0.5) * noise;
    y += (random() - 0.5) * noise;
    let label = 0;
    if (kind === "xor") label = (x > 0) !== (y > 0) ? 1 : 0;
    else if (kind === "or") label = x > 0 || y > 0 ? 1 : 0;
    else if (kind === "and") label = x > 0 && y > 0 ? 1 : 0;
    else label = Math.sqrt(x * x + y * y) < 0.58 ? 1 : 0;
    points.push({ x, y, label });
  }
  return points;
}

function activate(value: number, activation: NeuralActivation): number {
  if (activation === "tanh") return Math.tanh(value);
  if (activation === "relu") return Math.max(0, value);
  return 1 / (1 + Math.exp(-Math.max(-30, Math.min(30, value))));
}

function sigmoid(value: number): number {
  return 1 / (1 + Math.exp(-Math.max(-30, Math.min(30, value))));
}

/**
 * Small fully-connected binary classifier with real forward propagation,
 * backpropagation and binary cross-entropy. It runs entirely in the browser.
 */
export class NeuralNetwork {
  readonly config: NeuralConfig;
  readonly layerSizes: number[];
  readonly weights: number[][][] = [];
  readonly biases: number[][] = [];
  private random: () => number;

  constructor(config: NeuralConfig, seed = 42) {
    this.config = { ...config, hiddenLayers: [...config.hiddenLayers] };
    this.layerSizes = [2, ...config.hiddenLayers, 1];
    this.random = randomGenerator(seed);
    for (let layer = 0; layer < this.layerSizes.length; layer++) {
      this.weights[layer] = [];
      this.biases[layer] = [];
      if (layer === 0) continue;
      const fanIn = this.layerSizes[layer - 1];
      const fanOut = this.layerSizes[layer];
      const scale = Math.sqrt((config.activation === "relu" ? 2 : 1) / Math.max(1, fanIn));
      for (let node = 0; node < fanOut; node++) {
        this.weights[layer][node] = Array.from({ length: fanIn }, () => (this.random() * 2 - 1) * scale);
        this.biases[layer][node] = (this.random() * 2 - 1) * 0.08;
      }
    }
  }

  forward(inputs: number[]) {
    const activations: number[][] = [inputs];
    const preactivations: number[][] = [[]];
    for (let layer = 1; layer < this.layerSizes.length; layer++) {
      const previous = activations[layer - 1];
      const z: number[] = [];
      const a: number[] = [];
      for (let node = 0; node < this.layerSizes[layer]; node++) {
        let value = this.biases[layer][node];
        for (let previousNode = 0; previousNode < previous.length; previousNode++) {
          value += this.weights[layer][node][previousNode] * previous[previousNode];
        }
        z.push(value);
        a.push(layer === this.layerSizes.length - 1 ? sigmoid(value) : activate(value, this.config.activation));
      }
      preactivations[layer] = z;
      activations[layer] = a;
    }
    return { activations, preactivations, output: activations[activations.length - 1][0] };
  }

  predict(x: number, y: number): number {
    return this.forward([x, y]).output;
  }

  trainPoint(point: NeuralPoint): number {
    const { activations, preactivations, output } = this.forward([point.x, point.y]);
    const target = point.label;
    const clipped = Math.max(1e-7, Math.min(1 - 1e-7, output));
    const loss = -(target * Math.log(clipped) + (1 - target) * Math.log(1 - clipped));
    const deltas: number[][] = this.layerSizes.map(() => []);
    const last = this.layerSizes.length - 1;
    // Derivative of binary cross-entropy + sigmoid simplifies to output-target.
    deltas[last] = [output - target];

    for (let layer = last - 1; layer >= 1; layer--) {
      deltas[layer] = [];
      for (let node = 0; node < this.layerSizes[layer]; node++) {
        let downstream = 0;
        for (let nextNode = 0; nextNode < this.layerSizes[layer + 1]; nextNode++) {
          downstream += this.weights[layer + 1][nextNode][node] * deltas[layer + 1][nextNode];
        }
        const a = activations[layer][node];
        const z = preactivations[layer][node];
        const derivative =
          this.config.activation === "tanh"
            ? 1 - a * a
            : this.config.activation === "sigmoid"
              ? a * (1 - a)
              : z > 0
                ? 1
                : 0;
        deltas[layer][node] = downstream * derivative;
      }
    }

    const rate = this.config.learningRate;
    for (let layer = 1; layer <= last; layer++) {
      for (let node = 0; node < this.layerSizes[layer]; node++) {
        const delta = Math.max(-5, Math.min(5, deltas[layer][node]));
        for (let previousNode = 0; previousNode < this.layerSizes[layer - 1]; previousNode++) {
          this.weights[layer][node][previousNode] -= rate * delta * activations[layer - 1][previousNode];
        }
        this.biases[layer][node] -= rate * delta;
      }
    }
    return loss;
  }

  trainEpoch(points: NeuralPoint[]): number {
    const shuffled = [...points];
    for (let index = shuffled.length - 1; index > 0; index--) {
      const other = Math.floor(this.random() * (index + 1));
      [shuffled[index], shuffled[other]] = [shuffled[other], shuffled[index]];
    }
    let loss = 0;
    shuffled.forEach((point) => {
      loss += this.trainPoint(point);
    });
    return loss / Math.max(1, shuffled.length);
  }

  evaluate(points: NeuralPoint[]) {
    let loss = 0;
    let correct = 0;
    points.forEach((point) => {
      const output = this.predict(point.x, point.y);
      const clipped = Math.max(1e-7, Math.min(1 - 1e-7, output));
      loss += -(point.label * Math.log(clipped) + (1 - point.label) * Math.log(1 - clipped));
      if ((output >= 0.5 ? 1 : 0) === point.label) correct += 1;
    });
    return { loss: loss / Math.max(1, points.length), accuracy: correct / Math.max(1, points.length) };
  }

  snapshot() {
    return {
      layerSizes: this.layerSizes,
      weights: this.weights,
      biases: this.biases,
    };
  }
}
