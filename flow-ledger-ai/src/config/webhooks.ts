// Webhook Configuration
export const WEBHOOK_CONFIG = {
  // n8n webhook for inventory management
  INVENTORY_WEBHOOK: 'http://localhost:5678/webhook/9bc3ed7b-cf70-410e-ba4b-964625d5eec8',

  // Base URLs for different environments
  BASE_URLS: {
    LOCAL: 'http://localhost:5678',
    DEVELOPMENT: 'https://dev-n8n.example.com',
    PRODUCTION: 'https://n8n.example.com'
  }
};

// Helper function to get webhook URL for inventory based on environment
export const getInventoryWebhookUrl = (environment: keyof typeof WEBHOOK_CONFIG.BASE_URLS = 'LOCAL'): string => {
  const baseUrl = WEBHOOK_CONFIG.BASE_URLS[environment];
  return `${baseUrl}/webhook/9bc3ed7b-cf70-410e-ba4b-964625d5eec8`;
}; 