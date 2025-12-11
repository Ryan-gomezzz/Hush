import { PubSub } from '@google-cloud/pubsub';

const topicName = process.env.PUBSUB_ANALYTICS_TOPIC || 'analytics-events';
let pubsub: PubSub | null = null;

export function getPubSub(): PubSub {
  if (!pubsub) {
    pubsub = new PubSub();
  }
  return pubsub;
}

export async function publishEvent(eventType: string, payload: any): Promise<void> {
  try {
    const pubsub = getPubSub();
    const topic = pubsub.topic(topicName);

    const message = {
      eventType,
      payload,
      timestamp: new Date().toISOString(),
      userId: payload.userId || null,
      sessionId: payload.sessionId || null,
    };

    await topic.publishMessage({
      json: message,
    });
  } catch (error) {
    console.error('Failed to publish analytics event:', error);
    // Don't throw - analytics failures shouldn't break the request
  }
}

