// Client-side utilities for handling encrypted URLs
export function parseEncryptedUrl(encryptedId: string): string {
  // URL-safe base64 decoding if needed
  return decodeURIComponent(encryptedId);
}

export function createInvitationUrl(encryptedId: string): string {
  const baseUrl = window.location.origin;
  return `${baseUrl}/invite/${encodeURIComponent(encryptedId)}`;
}
