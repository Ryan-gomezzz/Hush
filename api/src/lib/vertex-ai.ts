import { VertexAI } from '@google-cloud/vertexai';

const projectId = process.env.VERTEX_AI_PROJECT_ID || process.env.GCP_PROJECT_ID || '';
const location = process.env.VERTEX_AI_LOCATION || 'asia-south1';
const embeddingModel = process.env.VERTEX_AI_EMBEDDING_MODEL || 'textembedding-gecko@001';
const textModel = process.env.VERTEX_AI_TEXT_MODEL || 'text-bison@001';

let vertexAI: VertexAI | null = null;

export function getVertexAI(): VertexAI {
  if (!vertexAI) {
    vertexAI = new VertexAI({ project: projectId, location });
  }
  return vertexAI;
}

export async function generateEmbedding(text: string): Promise<number[]> {
  const vertex = getVertexAI();
  const model = vertex.preview.getGenerativeModel({
    model: embeddingModel,
  });

  const result = await model.embedContent({
    content: { parts: [{ text }], role: 'user' },
  });

  return result.embedding.values || [];
}

export async function generateText(prompt: string, context?: string): Promise<string> {
  const vertex = getVertexAI();
  const model = vertex.preview.getGenerativeModel({
    model: textModel,
  });

  const fullPrompt = context
    ? `Context:\n${context}\n\nUser Question:\n${prompt}\n\nAnswer based on the context provided. If the answer is not in the context, say "I don't have information about that. Please contact support for assistance."`
    : prompt;

  const result = await model.generateContent({
    contents: [{ role: 'user', parts: [{ text: fullPrompt }] }],
    generationConfig: {
      maxOutputTokens: 1024,
      temperature: 0.7,
      topP: 0.8,
      topK: 40,
    },
  });

  const response = result.response;
  return response.candidates?.[0]?.content?.parts?.[0]?.text || 'I apologize, but I could not generate a response.';
}

export async function queryMatchingEngine(
  queryEmbedding: number[],
  numNeighbors: number = 5
): Promise<Array<{ id: string; distance: number; metadata: any }>> {
  // TODO: Implement Vertex AI Matching Engine query
  // This requires setting up the index endpoint and index
  // For now, return empty array - will be implemented after infrastructure setup
  console.warn('Matching Engine query not yet implemented - requires index setup');
  return [];
}

