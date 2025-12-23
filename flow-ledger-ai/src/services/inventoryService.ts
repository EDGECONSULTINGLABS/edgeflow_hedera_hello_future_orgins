import { WEBHOOK_CONFIG } from "@/config/webhooks";

export interface InventoryItem {
  itemName: string;
  sku: string;
  price: number;
  timestamp: string;
}

export interface HederaResponse {
  success: boolean;
  message: string;
  itemName: string;
  sku: string;
  price: number;
  topicId: string;
  transactionId: string;
  topicMemo: string;
  metadata: {
    name: string;
    description: string;
    sku: string;
    price: number;
    createdDate: string;
  };
}

export class InventoryService {
  private static webhookUrl = WEBHOOK_CONFIG.INVENTORY_WEBHOOK;

  /**
   * Send inventory item to n8n webhook for processing
   */
  static async addInventoryItem(item: InventoryItem): Promise<HederaResponse> {
    try {
      const response = await fetch(this.webhookUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(item),
      });

      if (!response.ok) {
        const errorText = await response.text().catch(() => 'Unknown error');
        throw new Error(`Failed to process inventory item: ${response.status} ${response.statusText}. ${errorText}`);
      }

      const responseData = await response.json();

      // Process the n8n response and combine with original item data
      const processedResponse = this.processN8nResponse(responseData, item);

      return processedResponse;
    } catch (error) {
      if (error instanceof TypeError && error.message.includes('fetch')) {
        throw new Error('Network error: Unable to connect to webhook. Please check your connection and try again.');
      }
      throw error;
    }
  }

  /**
   * Process n8n response to handle both expression syntax and actual values
   */
  private static processN8nResponse(responseData: any, originalItem: InventoryItem): HederaResponse {
    // Check if response contains unresolved n8n expression syntax
    const responseStr = JSON.stringify(responseData);
    const hasUnresolvedExpressions = responseStr.includes('{{$') || responseStr.includes('{{ $');

    if (hasUnresolvedExpressions) {
      throw new Error('Webhook returned unresolved expressions. Please check n8n workflow configuration.');
    }

    // Validate required fields from n8n response
    if (!responseData.topicId || !responseData.transactionId) {
      throw new Error('Invalid response from webhook: missing required transaction data');
    }

    // Return response with actual transaction data from n8n
    return {
      success: responseData.success !== false,
      message: responseData.message || "Item processed successfully",
      itemName: originalItem.itemName,
      sku: originalItem.sku,
      price: originalItem.price,
      topicId: responseData.topicId,
      transactionId: responseData.transactionId,
      topicMemo: responseData.topicMemo || "",
      metadata: {
        name: originalItem.itemName,
        description: "Inventory item registered on Hedera",
        sku: originalItem.sku,
        price: originalItem.price,
        createdDate: originalItem.timestamp
      }
    };
  }

  /**
   * Update webhook URL (useful for environment switching)
   */
  static updateWebhookUrl(newUrl: string) {
    // Basic URL validation
    try {
      new URL(newUrl);
      this.webhookUrl = newUrl;
    } catch (error) {
      throw new Error('Invalid webhook URL provided');
    }
  }

  /**
   * Get current webhook URL
   */
  static getWebhookUrl(): string {
    return this.webhookUrl;
  }
} 