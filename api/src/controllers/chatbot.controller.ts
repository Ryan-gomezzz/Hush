import { Request, Response } from 'express';
import { ChatbotService } from '../services/chatbot.service';
import { chatbotQuerySchema } from '../lib/validation';

export class ChatbotController {
  private chatbotService = new ChatbotService();

  async query(req: Request, res: Response) {
    try {
      const validated = chatbotQuerySchema.parse(req.body);
      const sessionId = validated.sessionId || `session-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

      const result = await this.chatbotService.processQuery(sessionId, validated.userMessage);

      res.json({
        sessionId,
        ...result,
      });
    } catch (error: any) {
      res.status(400).json({ error: error.message || 'Failed to process query' });
    }
  }

  async uploadDocument(req: Request, res: Response) {
    try {
      // In production, this would handle file uploads
      // For now, we'll accept text content
      const { fileName, content, metadata } = req.body;

      if (!fileName || !content) {
        res.status(400).json({ error: 'fileName and content are required' });
        return;
      }

      const result = await this.chatbotService.uploadDocument(fileName, content, metadata);
      res.status(201).json(result);
    } catch (error: any) {
      res.status(400).json({ error: error.message || 'Failed to upload document' });
    }
  }
}

