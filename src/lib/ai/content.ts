export const AI_NAV = [
  { href: "/", label: "Overview" },
  { href: "/studio", label: "AI Studio" },
  { href: "/neural-lab", label: "Neural Lab" },
  { href: "/datasets", label: "Datasets" },
  { href: "/experiments", label: "Experiments" },
];

export const AI_SAMPLES = [
  {
    id: "sample-product",
    label: "Product review",
    text: "The new laptop is incredibly fast and the battery lasts all day. The screen is bright and beautiful, but the keyboard feels a little cramped. Overall, I am very happy with this excellent purchase and would recommend it to other developers.",
  },
  {
    id: "sample-research",
    label: "Research abstract",
    text: "Transformer models use attention mechanisms to weigh relationships between tokens in a sequence. This project evaluates whether smaller neural networks can preserve accuracy while reducing inference latency. Our experiments show that quantization improves speed with a modest loss in precision, making edge deployment practical for real-time applications.",
  },
  {
    id: "sample-support",
    label: "Support ticket",
    text: "My payment failed twice and the dashboard shows a confusing error message. I need help recovering my invoice and understanding why the transaction was declined. The support experience has been frustrating because the documentation is outdated and the response time is slow.",
  },
];

export type AiDocumentSeed = {
  id: string;
  slug: string;
  title: string;
  category: string;
  content: string;
  tags: string[];
};

export const AI_DOCUMENTS: AiDocumentSeed[] = [
  {
    id: "doc-neural-learning",
    slug: "how-neural-networks-learn",
    title: "How Neural Networks Learn",
    category: "Neural networks",
    tags: ["backpropagation", "gradient descent", "weights", "loss"],
    content:
      "A neural network learns by adjusting weights to reduce a loss function. During the forward pass, inputs travel through layers of weighted connections and activation functions to produce a prediction. Backpropagation calculates the gradient of the loss with respect to every weight, and gradient descent updates those weights in the opposite direction. Repeating this process over many examples allows the network to approximate complex patterns. Learning rate controls the size of each update: a value that is too large can destabilize training, while a value that is too small can make convergence slow.",
  },
  {
    id: "doc-embeddings",
    slug: "embeddings-and-semantic-search",
    title: "Embeddings & Semantic Search",
    category: "Representation learning",
    tags: ["embeddings", "vector search", "cosine similarity", "NLP"],
    content:
      "Embeddings map words, sentences, or documents into numerical vectors so that meaning can be compared mathematically. Cosine similarity measures the angle between two vectors and is commonly used to rank semantic search results. Modern embedding models are trained so that related concepts occupy nearby regions of vector space. A local demonstration can use hashed token features and synonym groups to approximate this idea without a remote model. Vector search powers recommendation systems, retrieval-augmented generation, duplicate detection, and knowledge-base question answering.",
  },
  {
    id: "doc-transformers",
    slug: "transformers-and-attention",
    title: "Transformers & Attention Mechanisms",
    category: "Deep learning",
    tags: ["transformer", "attention", "tokens", "LLM"],
    content:
      "Transformer architecture replaces recurrence with self-attention, allowing every token to examine relationships with every other token in parallel. Queries, keys, and values are projected from token representations, and attention scores determine how much information each position should receive. Multi-head attention learns several relationship patterns at once, while feed-forward layers transform each position independently. Positional encoding restores information about sequence order. These ideas underpin modern large language models, machine translation, code generation, and multimodal systems.",
  },
  {
    id: "doc-evaluation",
    slug: "evaluating-classification-models",
    title: "Evaluating Classification Models",
    category: "Model evaluation",
    tags: ["accuracy", "precision", "recall", "F1", "confusion matrix"],
    content:
      "Accuracy alone can hide poor performance on imbalanced datasets. Precision measures how many predicted positive cases are actually positive, while recall measures how many real positive cases the model finds. The F1 score combines precision and recall into one harmonic mean. A confusion matrix separates true positives, false positives, true negatives, and false negatives so that developers can inspect the types of mistakes a classifier makes. Always evaluate on held-out examples that were not used to fit model parameters.",
  },
  {
    id: "doc-overfitting",
    slug: "bias-variance-and-overfitting",
    title: "Bias, Variance & Overfitting",
    category: "Model evaluation",
    tags: ["overfitting", "regularization", "validation", "generalization"],
    content:
      "Overfitting occurs when a model memorizes training examples instead of learning patterns that generalize to new data. High variance describes sensitivity to small changes in the training set, while high bias describes overly simple assumptions. Regularization, dropout, early stopping, cross-validation, and collecting more diverse data can reduce overfitting. A validation split provides an independent signal for model selection, and a final test set should remain untouched until evaluation is complete.",
  },
  {
    id: "doc-rag",
    slug: "retrieval-augmented-generation",
    title: "Retrieval-Augmented Generation",
    category: "AI systems",
    tags: ["RAG", "retrieval", "knowledge base", "grounding"],
    content:
      "Retrieval-augmented generation combines a search system with a language model. The retriever finds relevant passages from a knowledge base, and those passages are supplied as context for answer generation. RAG can ground responses in current or private documents and can expose sources for verification. Good retrieval depends on chunking, embeddings, metadata filters, and ranking quality. Teams should measure both retrieval recall and answer faithfulness because a fluent answer can still be unsupported by the retrieved evidence.",
  },
  {
    id: "doc-optimization",
    slug: "gradient-descent-and-optimization",
    title: "Gradient Descent & Optimization",
    category: "Optimization",
    tags: ["optimizer", "learning rate", " SGD", "convergence"],
    content:
      "Gradient descent minimizes an objective by moving parameters against the gradient of the loss. Stochastic gradient descent uses small batches to make updates faster and noisier, while momentum accumulates past gradients to smooth the trajectory. Adaptive optimizers such as Adam scale updates using estimates of first and second moments. Optimization curves should be monitored for divergence, plateaus, and oscillations. Feature scaling and sensible initialization often matter as much as the choice of optimizer.",
  },
  {
    id: "doc-nlp",
    slug: "natural-language-processing-pipelines",
    title: "Natural Language Processing Pipelines",
    category: "NLP",
    tags: ["tokenization", "sentiment", "NER", "summarization"],
    content:
      "A natural language processing pipeline converts raw text into structured predictions. Tokenization splits text into words or subwords, normalization standardizes casing and punctuation, and stop-word removal can reduce noise for keyword extraction. Sentiment analysis estimates emotional polarity, named entity recognition identifies people and organizations, and extractive summarization selects the most informative sentences. Classical pipelines are transparent and useful for learning; neural pipelines usually require more data and compute but can capture broader language patterns.",
  },
  {
    id: "doc-responsible-ai",
    slug: "responsible-ai-and-monitoring",
    title: "Responsible AI & Model Monitoring",
    category: "AI governance",
    tags: ["fairness", "drift", "monitoring", "privacy"],
    content:
      "Responsible AI requires evaluating a system beyond average accuracy. Teams should inspect performance across relevant groups, document dataset limitations, protect personal data, and provide a way to appeal consequential automated decisions. After deployment, monitoring tracks input drift, prediction drift, latency, and failure rates. A model can degrade quietly when language, user behavior, or the surrounding environment changes. Human review and clear escalation paths remain important for high-impact use cases.",
  },
  {
    id: "doc-reinforcement",
    slug: "reinforcement-learning-fundamentals",
    title: "Reinforcement Learning Fundamentals",
    category: "Machine learning",
    tags: ["reward", "agent", "policy", "exploration"],
    content:
      "Reinforcement learning trains an agent to choose actions that maximize cumulative reward. The agent observes a state, follows a policy, receives feedback, and updates its strategy through experience. Exploration tries unfamiliar actions while exploitation uses actions already known to work well. Balancing these behaviors is essential because an agent that never explores cannot discover better strategies. Reinforcement learning is used in robotics, game playing, recommendation, and resource scheduling, but reward design and safe evaluation require careful attention.",
  },
];

export type DatasetSeed = { id: string; text: string; label: "positive" | "negative" };

export const AI_DATASET_SEED: DatasetSeed[] = [
  { id: "example-01", label: "positive", text: "The interface is fast, intuitive, and a joy to use every day." },
  { id: "example-02", label: "positive", text: "Excellent support team resolved my issue quickly and kindly." },
  { id: "example-03", label: "positive", text: "The model predictions are accurate and the dashboard is beautiful." },
  { id: "example-04", label: "positive", text: "I love the simple workflow and the helpful documentation." },
  { id: "example-05", label: "positive", text: "Battery life is amazing and the performance is incredibly fast." },
  { id: "example-06", label: "positive", text: "A reliable product with thoughtful features and great value." },
  { id: "example-07", label: "positive", text: "The new update is smooth, stable, and surprisingly powerful." },
  { id: "example-08", label: "positive", text: "Customer service was friendly and the refund was effortless." },
  { id: "example-09", label: "positive", text: "The tutorial made machine learning easy to understand and fun." },
  { id: "example-10", label: "positive", text: "Highly recommend this tool for its speed and excellent design." },
  { id: "example-11", label: "positive", text: "The results exceeded my expectations and the experience was delightful." },
  { id: "example-12", label: "positive", text: "Setup was easy and the entire team is happy with the outcome." },
  { id: "example-13", label: "negative", text: "The app crashes constantly and the error messages are useless." },
  { id: "example-14", label: "negative", text: "Terrible support, slow responses, and no useful documentation." },
  { id: "example-15", label: "negative", text: "The predictions are inaccurate and the model fails on simple examples." },
  { id: "example-16", label: "negative", text: "I hate the confusing interface and the frustrating checkout process." },
  { id: "example-17", label: "negative", text: "Battery life is awful and performance becomes slow after one hour." },
  { id: "example-18", label: "negative", text: "A unreliable product with broken features and poor value." },
  { id: "example-19", label: "negative", text: "The latest update introduced bugs and made everything worse." },
  { id: "example-20", label: "negative", text: "Customer service was rude and the refund process was painful." },
  { id: "example-21", label: "negative", text: "The tutorial was outdated and machine learning felt impossible." },
  { id: "example-22", label: "negative", text: "Do not recommend this slow tool with its terrible design." },
  { id: "example-23", label: "negative", text: "The results disappointed me and the experience was frustrating." },
  { id: "example-24", label: "negative", text: "Setup was difficult and the whole team is unhappy with the bugs." },
];
