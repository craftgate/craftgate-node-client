import crypto from 'crypto';

/**
 * Generates a random alphanumeric string of the given length.
 *
 * @param length (default: 6) the length of the string to generate
 */
export function generateRandomString(length = 6): string {
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  return new Array(length)
    .fill(0)
    .map(() => Math.floor(Math.random() * alphabet.length))
    .map(i => alphabet[i])
    .join('');
}

/**
 * Calculates the PKI signature using the provided set of components.
 *
 * @param components the components to calculate the signature from
 */
export function calculateSignature({apiKey, secretKey, url, body, randomStr}: {apiKey: string; secretKey: string; url: string; randomStr: string; body?: string}): string {
  const hashStr: string = [url, apiKey, secretKey, randomStr, body].filter(s => !!s).join('');
  return crypto.createHash('sha256').update(hashStr).digest('base64');
}

/**
 * Calculates the hash using the provided set of components.
 *
 * @param hashString
 */
export function calculateHash(hashString): string {
  return crypto.createHash('sha256').update(hashString).digest('hex');
}

/**
 * Calculates the webhook signature using the provided set of components.
 *
 * @param key
 * @param hashString
 */
export function calculateWebhookSignature(key, hashString): string {
  return crypto.createHmac('sha256', key).update(hashString).digest('base64');
}

/**
 * Compares two strings in constant time with respect to the expected value, so the comparison does not reveal how many
 * leading characters match. crypto.timingSafeEqual is not used because it is missing on the oldest supported Node versions.
 *
 * @param expected the trusted value whose length drives the loop
 * @param actual the untrusted value
 */
export function constantTimeEquals(expected: string, actual: string): boolean {
  if (typeof expected !== 'string' || typeof actual !== 'string') {
    return false;
  }

  let diff = expected.length ^ actual.length;
  for (let i = 0; i < expected.length; i++) {
    diff |= expected.charCodeAt(i) ^ actual.charCodeAt(i);
  }
  return diff === 0;
}

/**
 * Creates an absolute URL by combining a base URL with a relative part, preventing duplicate slashes from being produced.
 *
 * @param baseUrl the base URL
 * @param relativeUrl (optional) the relative part of the URL
 */
export function getAbsoluteUrl(baseUrl: string, relativeUrl?: string): string {
  if (!relativeUrl) {
    return baseUrl;
  }

  return baseUrl.replace(/\/+$/g, '') + '/' + relativeUrl.replace(/^\/+/g, '');
}

/**
 * Returns the URL-encoded string representation of a value. If the provided value is null or undefined, returns an empty string.
 *
 * @param value the value
 */
export function getEncodedStringValue(value: any): string {
  if (typeof value === 'undefined' || value === null) {
    return '';
  }

  if (value instanceof Date) {
    return encodeURIComponent(value.toISOString());
  }

  return encodeURIComponent(value);
}

export const HEADER_OPTIONS_KEY = 'headerOptions';

export function omitRequestScopedOptions(data: any): any {
  if (data === null || typeof data !== 'object' || Array.isArray(data)) {
    return data;
  }

  const rest = {...data};
  delete rest[HEADER_OPTIONS_KEY];
  return rest;
}

/**
 * Serializes an object as a query string, using unbracketed keys for array values.
 *
 * @param params the params object
 */
export function serializeParams(params: any): string {
  return Object.keys(params)
    .filter((key: string) => key !== HEADER_OPTIONS_KEY)
    .reduce((acc: Array<string>, key: string) => {
      const value: any = params[key];
      const encodedKey = encodeURIComponent(key);

      if (Array.isArray(value)) {
        const stringValue = value
          .map(getEncodedStringValue)
          .map((value: string) => `${encodedKey}=${value}`)
          .join('&');

        return acc.concat(stringValue);
      }

      const stringValue = getEncodedStringValue(value);
      return acc.concat(`${encodedKey}=${stringValue}`);
    }, [])
    .join('&');
}
