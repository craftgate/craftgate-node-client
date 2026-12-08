import {ClientCreationOptions} from '../lib/HttpClient';
import {calculateWebhookSignature, constantTimeEquals} from '../lib/utils';
import WebhookData from '../model/WebhookData';

import BaseAdapter from './BaseAdapter';

export default class HookAdapter extends BaseAdapter {
  constructor(options: ClientCreationOptions) {
    super(options);
  }

  async isWebhookVerified(merchantHookKey: string, incomingSignature: string, webhookData: WebhookData): Promise<boolean> {
    if (!merchantHookKey || typeof incomingSignature !== 'string' || !webhookData) {
      return false;
    }

    const hashString = webhookData.eventType + webhookData.eventTimestamp + webhookData.status + webhookData.payloadId;
    const signature = calculateWebhookSignature(merchantHookKey, hashString);
    // Constant time comparison so the signature cannot be guessed by measuring response times.
    return constantTimeEquals(signature, incomingSignature);
  }
}
