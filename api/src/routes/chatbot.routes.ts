import { Router } from 'express';
import { ChatbotController } from '../controllers/chatbot.controller';
import { authenticateToken, requireAdmin } from '../lib/middleware';

const router = Router();
const chatbotController = new ChatbotController();

router.post('/query', chatbotController.query.bind(chatbotController));
router.post('/upload', authenticateToken, requireAdmin, chatbotController.uploadDocument.bind(chatbotController));

export default router;

