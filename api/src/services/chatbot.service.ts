import { generateEmbedding, generateText, queryMatchingEngine } from '../lib/vertex-ai';
import { prisma } from '../../prisma';

export class ChatbotService {
  async processQuery(sessionId: string, userMessage: string) {
    try {
      // Generate embedding for user query
      const queryEmbedding = await generateEmbedding(userMessage);

      // Query matching engine for relevant documents
      const matches = await queryMatchingEngine(queryEmbedding, 5);

      // Build context from matched documents
      let context = '';
      if (matches.length > 0) {
        context = matches
          .map((match) => match.metadata?.content || match.metadata?.text || '')
          .join('\n\n');
      }

      // If no context found, use a default product knowledge base
      if (!context) {
        const products = await prisma.product.findMany({
          take: 10,
          select: {
            name: true,
            description: true,
            attributes: true,
          },
        });

        context = products
          .map((p) => `Product: ${p.name}\nDescription: ${p.description || 'N/A'}\n`)
          .join('\n');
      }

      // Generate response using Vertex AI
      const response = await generateText(userMessage, context);

      // Check if user wants to contact support
      const supportKeywords = ['contact', 'support', 'help', 'speak', 'human', 'agent'];
      const wantsSupport = supportKeywords.some((keyword) =>
        userMessage.toLowerCase().includes(keyword)
      );

      if (wantsSupport) {
        // Create support ticket (simplified - in production, use a proper ticket system)
        // For now, just return a message
        return {
          response: 'I understand you need additional assistance. Our support team will contact you shortly. Please provide your email address.',
          suggestedProducts: [],
          needsSupport: true,
        };
      }

      // Extract product suggestions from context
      const suggestedProducts = matches
        .filter((match) => match.metadata?.productId)
        .map((match) => match.metadata?.productId)
        .slice(0, 3);

      return {
        response,
        suggestedProducts,
        needsSupport: false,
      };
    } catch (error) {
      console.error('Chatbot error:', error);
      return {
        response: 'I apologize, but I encountered an error. Please try again or contact support.',
        suggestedProducts: [],
        needsSupport: false,
      };
    }
  }

  async uploadDocument(fileName: string, content: string, metadata?: any) {
    // Generate embedding for document
    const embedding = await generateEmbedding(content);

    // Store in Matching Engine (this would be implemented with actual Matching Engine API)
    // For now, we'll store metadata in a simple way
    // In production, this would use Vertex AI Matching Engine

    return {
      id: `doc-${Date.now()}`,
      fileName,
      embeddingLength: embedding.length,
      metadata,
    };
  }
}

