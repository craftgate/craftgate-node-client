const test = require('ava');

const Craftgate = require('../../dist');

const hookAdapter = new Craftgate.Client({
  apiKey: 'api-key',
  secretKey: 'secret-key',
  baseUrl: 'http://localhost:8000'
}).hook();

const merchantHookKey = 'Aoh7tReTybO6wOjBmOJFFsOR53SBojEp';
const validSignature = '0wRB5XqWJxwwPbn5Z9TcbHh8EGYFufSYTsRMB74N094=';
const webhookData = {
  eventType: 'API_VERIFY_AND_AUTH',
  eventTimestamp: 1661521221,
  status: 'SUCCESS',
  payloadId: '584'
};

test('should verify valid webhook signature', async t => {
  t.true(await hookAdapter.isWebhookVerified(merchantHookKey, validSignature, webhookData));
});

test('should reject invalid webhook signature', async t => {
  t.false(await hookAdapter.isWebhookVerified(merchantHookKey, '0wRB5XqWJxwwPbn5Z9TcbHh8EGYFufSYTsRMB74N095=', webhookData));
  t.false(await hookAdapter.isWebhookVerified(merchantHookKey, '', webhookData));
  t.false(await hookAdapter.isWebhookVerified(merchantHookKey, validSignature.substring(1), webhookData));
  t.false(await hookAdapter.isWebhookVerified(merchantHookKey, validSignature + 'A', webhookData));
});

test('should reject webhook when an argument is missing', async t => {
  t.false(await hookAdapter.isWebhookVerified(null, validSignature, webhookData));
  t.false(await hookAdapter.isWebhookVerified(merchantHookKey, null, webhookData));
  t.false(await hookAdapter.isWebhookVerified(merchantHookKey, validSignature, null));
});
