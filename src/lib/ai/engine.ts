import { AI_DOCUMENTS, type AiDocumentSeed } from "@/lib/ai/content";

export type SentimentLabel = "positive" | "negative" | "neutral" | "mixed";

export type TextAnalysis = {
  sentiment: {
    label: SentimentLabel;
    score: number;
    confidence: number;
    positiveHits: number;
    negativeHits: number;
    matchedTerms: string[];
  };
  keywords: Array<{ term: string; count: number; weight: number }>;
  summary: string;
  entities: Array<{ name: string; type: string }>;
  readability: {
    words: number;
    sentences: number;
    averageSentenceLength: number;
    lexicalDiversity: number;
    gradeLevel: number;
    readingSeconds: number;
  };
  embedding: { dimensions: number; preview: number[]; norm: number };
  tokenCount: number;
};

const STOP_WORDS = new Set(
  "a an and are as at be been but by can could did do does for from had has have he her here hers him his how i if in into is it its me my of on or our she so than that the their them then there these they this to was we were what when where which who will with would you your not no very really just also more most other some such only own same too under over again once".split(" ")
);

const POSITIVE_WORDS = new Set(
  "amazing awesome beautiful best brilliant excellent amazing easy effective efficient enjoy enjoyed happy helpful incredible intuitive joy love loved reliable recommend recommended reliable smooth stable stable thoughtful useful great good fast accurate powerful delightful exceeded happy win winning success successful friendly effortless fun stable".split(" ")
);

const NEGATIVE_WORDS = new Set(
  "awful bad broken bug bugs confusing confusing crashed crashes crash difficult disappointing disappointed error errors fail failed failing frustrating frustration hate hated horrible inaccurate issue issues slow terrible unreliable unusable useless worse worst painful poor rude disappointing outdated confusing declined frustrating".split(" ")
);

const SYNONYM_GROUPS = [
  ["ai", "artificial", "intelligence", "machine", "learning", "ml", "model", "models", "neural", "network", "networks"],
  ["search", "retrieve", "retrieval", "find", "ranking", "rank", "semantic", "similarity", "vector", "vectors", "embedding", "embeddings"],
  ["train", "training", "learn", "learns", "learning", "optimization", "optimizer", "gradient", "backpropagation", "weights"],
  ["evaluate", "evaluation", "accuracy", "precision", "recall", "f1", "test", "testing", "validation", "metrics"],
  ["language", "nlp", "text", "token", "tokens", "tokenization", "sentiment", "summarization", "language"],
  ["data", "dataset", "datasets", "examples", "examples", "features", "feature"],
  ["fast", "speed", "latency", "quick", "quickly", "performance", "efficient"],
  ["bad", "poor", "terrible", "awful", "negative", "broken", "fail", "failed", "bugs"],
  ["good", "great", "excellent", "positive", "amazing", "love", "happy", "reliable"],
];

export function tokenize(text: string): string[] {
  return (text.toLowerCase().match(/[a-z0-9]+(?:'[a-z]+)?/g) ?? []).filter((token) => token.length > 1);
}

function sentences(text: string): string[] {
  return (text.match(/[^.!?]+[.!?]+|[^.!?]+$/g) ?? [text])
    .map((sentence) => sentence.trim())
    .filter((sentence) => sentence.length > 0);
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

function round(value: number, digits = 3): number {
  const factor = 10 ** digits;
  return Math.round(value * factor) / factor;
}

function syllables(word: string): number {
  const clean = word.toLowerCase().replace(/[^a-z]/g, "");
  if (clean.length <= 3) return 1;
  const groups = clean.replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/, "").match(/[aeiouy]{1,2}/g);
  return Math.max(1, groups?.length ?? 1);
}

export function analyzeText(text: string): TextAnalysis {
  const tokens = tokenize(text);
  const sentenceList = sentences(text);
  const frequencies = new Map<string, number>();
  tokens.forEach((token) => frequencies.set(token, (frequencies.get(token) ?? 0) + 1));

  let positiveHits = 0;
  let negativeHits = 0;
  let sentimentSum = 0;
  const matchedTerms = new Set<string>();
  let negateNext = false;
  tokens.forEach((token) => {
    if (["not", "no", "never", "n't"].includes(token)) {
      negateNext = true;
      return;
    }
    const positive = POSITIVE_WORDS.has(token);
    const negative = NEGATIVE_WORDS.has(token);
    if (!positive && !negative) {
      negateNext = false;
      return;
    }
    const direction = negateNext ? -1 : 1;
    if (positive) {
      positiveHits += direction === 1 ? 1 : 0;
      negativeHits += direction === -1 ? 1 : 0;
      sentimentSum += direction * 1.15;
    } else {
      negativeHits += direction === 1 ? 1 : 0;
      positiveHits += direction === -1 ? 1 : 0;
      sentimentSum -= direction * 1.15;
    }
    matchedTerms.add(`${negateNext ? "not " : ""}${token}`);
    negateNext = false;
  });

  const rawScore = tokens.length ? sentimentSum / Math.sqrt(tokens.length) : 0;
  const score = clamp(rawScore, -1, 1);
  const label: SentimentLabel =
    positiveHits > 0 && negativeHits > 0 && Math.abs(score) < 0.32
      ? "mixed"
      : score > 0.08
        ? "positive"
        : score < -0.08
          ? "negative"
          : "neutral";
  const confidence = clamp(0.42 + Math.abs(score) * 0.42 + Math.min(0.16, (positiveHits + negativeHits) * 0.025), 0, 0.98);

  const keywords = Array.from(frequencies.entries())
    .filter(([term]) => !STOP_WORDS.has(term) && term.length > 2 && !/^\d+$/.test(term))
    .map(([term, count]) => ({ term, count, weight: round(count * (1 + Math.min(term.length, 12) / 18), 2) }))
    .sort((a, b) => b.weight - a.weight || b.count - a.count || a.term.localeCompare(b.term))
    .slice(0, 8);

  const maxFrequency = Math.max(1, ...frequencies.values());
  const rankedSentences = sentenceList
    .map((sentence, index) => {
      const words = tokenize(sentence).filter((word) => !STOP_WORDS.has(word));
      const scoreValue =
        words.reduce((sum, word) => sum + (frequencies.get(word) ?? 0) / maxFrequency, 0) /
          Math.max(4, Math.sqrt(words.length)) +
        (index === 0 ? 0.8 : 0) +
        (sentence.length > 45 && sentence.length < 240 ? 0.25 : 0);
      return { sentence, index, scoreValue };
    })
    .sort((a, b) => b.scoreValue - a.scoreValue);
  const selected = rankedSentences.slice(0, Math.min(2, rankedSentences.length)).sort((a, b) => a.index - b.index);
  let summary = selected.map((item) => item.sentence).join(" ").trim();
  if (summary.length > 420) summary = `${summary.slice(0, 417).trimEnd()}…`;
  if (!summary) summary = "Add a little more text to generate an extractive summary.";

  const entityMap = new Map<string, string>();
  const entityMatches = text.match(/\b(?:[A-Z][a-zA-Z0-9]+(?:\s+|$)){1,4}/g) ?? [];
  entityMatches.forEach((match) => {
    const name = match.trim();
    const first = name.split(" ")[0];
    if (!name || STOP_WORDS.has(first.toLowerCase()) || ["The", "This", "Our", "My", "Overall", "During", "After", "Before", "A", "An"].includes(first)) return;
    const type = /\b(Inc|Labs|AI|OpenAI|Google|Microsoft|NeuraScope)\b/.test(name)
      ? "ORGANIZATION"
      : /\b\d/.test(name)
        ? "METRIC"
        : "CONCEPT";
    entityMap.set(name, type);
  });
  const entities = Array.from(entityMap.entries())
    .map(([name, type]) => ({ name, type }))
    .slice(0, 6);

  const wordCount = tokens.length;
  const sentenceCount = Math.max(1, sentenceList.length);
  const syllableCount = tokens.reduce((sum, token) => sum + syllables(token), 0);
  const uniqueWords = new Set(tokens).size;
  const averageSentenceLength = wordCount / sentenceCount;
  const gradeLevel = clamp(0.39 * averageSentenceLength + 11.8 * (syllableCount / Math.max(1, wordCount)) - 15.59, 0, 18);

  const vector = embedText(text);
  const norm = Math.sqrt(vector.reduce((sum, value) => sum + value * value, 0));

  return {
    sentiment: {
      label,
      score: round(score),
      confidence: round(confidence, 2),
      positiveHits,
      negativeHits,
      matchedTerms: Array.from(matchedTerms).slice(0, 8),
    },
    keywords,
    summary,
    entities,
    readability: {
      words: wordCount,
      sentences: sentenceList.length,
      averageSentenceLength: round(averageSentenceLength, 1),
      lexicalDiversity: round(uniqueWords / Math.max(1, wordCount), 2),
      gradeLevel: round(gradeLevel, 1),
      readingSeconds: Math.max(1, Math.round((wordCount / 220) * 60)),
    },
    embedding: { dimensions: vector.length, preview: vector.slice(0, 8).map((value) => round(value, 3)), norm: round(norm, 3) },
    tokenCount: tokens.length,
  };
}

/** Deterministic hashed token/bigram features with synonym-group expansion. */
export function embedText(text: string, dimensions = 96): number[] {
  const vector = new Array<number>(dimensions).fill(0);
  const tokens = tokenize(text);
  const expanded = new Set<string>(tokens);
  tokens.forEach((token) => {
    SYNONYM_GROUPS.forEach((group, groupIndex) => {
      if (group.includes(token)) {
        expanded.add(`group:${groupIndex}`);
        group.slice(0, 4).forEach((related) => expanded.add(`related:${groupIndex}:${related}`));
      }
    });
  });
  for (let index = 0; index < tokens.length - 1; index++) expanded.add(`bigram:${tokens[index]}_${tokens[index + 1]}`);

  expanded.forEach((feature) => {
    let hash = 2166136261;
    for (let index = 0; index < feature.length; index++) {
      hash ^= feature.charCodeAt(index);
      hash = Math.imul(hash, 16777619);
    }
    const index = Math.abs(hash) % dimensions;
    const sign = hash & 1 ? 1 : -1;
    const weight = feature.startsWith("group:") ? 0.42 : feature.startsWith("related:") ? 0.2 : feature.startsWith("bigram:") ? 0.65 : 1;
    vector[index] += sign * weight;
  });
  const norm = Math.sqrt(vector.reduce((sum, value) => sum + value * value, 0)) || 1;
  return vector.map((value) => value / norm);
}

export function cosineSimilarity(a: number[], b: number[]): number {
  const length = Math.min(a.length, b.length);
  let dot = 0;
  let normA = 0;
  let normB = 0;
  for (let index = 0; index < length; index++) {
    dot += a[index] * b[index];
    normA += a[index] * a[index];
    normB += b[index] * b[index];
  }
  return dot / ((Math.sqrt(normA) * Math.sqrt(normB)) || 1);
}

export type SearchDocument = Pick<AiDocumentSeed, "id" | "slug" | "title" | "category" | "content" | "tags">;
export type SearchResult = SearchDocument & { score: number; matchedTerms: string[]; excerpt: string };

export function searchDocuments(query: string, documents: SearchDocument[] = AI_DOCUMENTS, limit = 5): SearchResult[] {
  const queryVector = embedText(query);
  const queryTokens = new Set(tokenize(query).filter((token) => !STOP_WORDS.has(token)));
  return documents
    .map((document) => {
      const documentVector = embedText(`${document.title} ${document.tags.join(" ")} ${document.content}`);
      const documentTokens = new Set(tokenize(`${document.title} ${document.tags.join(" ")} ${document.content}`));
      const matchedTerms = Array.from(queryTokens).filter((token) => documentTokens.has(token));
      const lexicalBoost = matchedTerms.length / Math.max(1, queryTokens.size);
      const score = clamp(cosineSimilarity(queryVector, documentVector) * 0.78 + lexicalBoost * 0.22, 0, 1);
      const plain = document.content.replace(/\s+/g, " ");
      const firstMatch = matchedTerms.length
        ? plain.toLowerCase().indexOf(matchedTerms[0].toLowerCase())
        : -1;
      const start = firstMatch > 80 ? firstMatch - 60 : 0;
      const excerpt = `${start > 0 ? "…" : ""}${plain.slice(start, start + 230).trim()}${start + 230 < plain.length ? "…" : ""}`;
      return { ...document, score: round(score, 3), matchedTerms, excerpt };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, Math.max(1, Math.min(10, limit)));
}

// ---------------------------------------------------------------------------
// Multinomial Naive Bayes: a real, inspectable text classifier.
// ---------------------------------------------------------------------------
export type DatasetExample = { id: string; text: string; label: string };
export type NaiveBayesModel = {
  labels: string[];
  priors: Record<string, number>;
  vocabulary: Set<string>;
  tokenTotals: Record<string, number>;
  likelihoods: Record<string, Record<string, number>>;
};

export function trainNaiveBayes(examples: DatasetExample[]): NaiveBayesModel {
  const labels = Array.from(new Set(examples.map((example) => example.label))).sort();
  const vocabulary = new Set<string>();
  const counts: Record<string, Record<string, number>> = {};
  const tokenTotals: Record<string, number> = {};
  const labelCounts: Record<string, number> = {};
  labels.forEach((label) => {
    counts[label] = {};
    tokenTotals[label] = 0;
    labelCounts[label] = 0;
  });
  examples.forEach((example) => {
    if (!counts[example.label]) return;
    labelCounts[example.label] += 1;
    tokenize(example.text).forEach((token) => {
      vocabulary.add(token);
      counts[example.label][token] = (counts[example.label][token] ?? 0) + 1;
      tokenTotals[example.label] += 1;
    });
  });
  const priors: Record<string, number> = {};
  const likelihoods: Record<string, Record<string, number>> = {};
  labels.forEach((label) => {
    priors[label] = (labelCounts[label] + 1) / (examples.length + labels.length);
    likelihoods[label] = {};
    const denominator = tokenTotals[label] + vocabulary.size;
    vocabulary.forEach((token) => {
      likelihoods[label][token] = ((counts[label][token] ?? 0) + 1) / Math.max(1, denominator);
    });
  });
  return { labels, priors, vocabulary, tokenTotals, likelihoods };
}

export function predictNaiveBayes(model: NaiveBayesModel, text: string) {
  const tokens = tokenize(text);
  const scores = model.labels.map((label) => {
    let score = Math.log(Math.max(1e-12, model.priors[label] ?? 0));
    tokens.forEach((token) => {
      if (!model.vocabulary.has(token)) return;
      score += Math.log(Math.max(1e-12, model.likelihoods[label]?.[token] ?? 1 / (model.tokenTotals[label] + model.vocabulary.size)));
    });
    return { label, score };
  });
  const max = Math.max(...scores.map((item) => item.score));
  const exponentials = scores.map((item) => ({ ...item, value: Math.exp(item.score - max) }));
  const total = exponentials.reduce((sum, item) => sum + item.value, 0) || 1;
  const probabilities = Object.fromEntries(exponentials.map((item) => [item.label, round(item.value / total, 4)]));
  const winner = exponentials.slice().sort((a, b) => b.value - a.value)[0];
  return { label: winner?.label ?? model.labels[0] ?? "unknown", probabilities };
}

export function evaluateNaiveBayes(examples: DatasetExample[]) {
  if (examples.length < 4) throw new Error("Add at least four labeled examples before training.");
  const labels = Array.from(new Set(examples.map((example) => example.label)));
  if (labels.length < 2) throw new Error("Add examples from at least two different labels.");
  // Deterministic stratified holdout: every fifth example per label is test data.
  const train: DatasetExample[] = [];
  const test: DatasetExample[] = [];
  labels.forEach((label) => {
    const group = examples.filter((example) => example.label === label);
    group.forEach((example, index) => (index % 5 === 4 && group.length > 3 ? test : train).push(example));
  });
  if (!test.length || labels.some((label) => !train.some((example) => example.label === label))) {
    test.push(...train.splice(train.length - 1, 1));
  }
  const model = trainNaiveBayes(train);
  const predictions = test.map((example) => ({ ...example, prediction: predictNaiveBayes(model, example.text) }));
  const confusion: Record<string, Record<string, number>> = {};
  labels.forEach((actual) => {
    confusion[actual] = {};
    labels.forEach((predicted) => (confusion[actual][predicted] = 0));
  });
  predictions.forEach((item) => {
    confusion[item.label][item.prediction.label] = (confusion[item.label][item.prediction.label] ?? 0) + 1;
  });
  const perLabel = labels.map((label) => {
    const truePositive = confusion[label]?.[label] ?? 0;
    const falsePositive = labels.reduce((sum, actual) => sum + (actual === label ? 0 : confusion[actual]?.[label] ?? 0), 0);
    const falseNegative = labels.reduce((sum, predicted) => sum + (predicted === label ? 0 : confusion[label]?.[predicted] ?? 0), 0);
    const precision = truePositive / Math.max(1, truePositive + falsePositive);
    const recall = truePositive / Math.max(1, truePositive + falseNegative);
    return { label, precision: round(precision, 3), recall: round(recall, 3), f1: round((2 * precision * recall) / Math.max(1e-9, precision + recall), 3), support: predictions.filter((item) => item.label === label).length };
  });
  const correct = predictions.filter((item) => item.label === item.prediction.label).length;
  return {
    accuracy: round(correct / Math.max(1, predictions.length), 3),
    trainCount: train.length,
    testCount: test.length,
    labels,
    confusion,
    perLabel,
    predictions: predictions.map((item) => ({ id: item.id, text: item.text, actual: item.label, predicted: item.prediction.label, probabilities: item.prediction.probabilities })),
    vocabularySize: model.vocabulary.size,
  };
}
