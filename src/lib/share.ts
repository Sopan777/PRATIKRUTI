import LZString from 'lz-string';
import type { SharedResult } from './types';

/**
 * Encode result into URL hash
 */
export function encodeResult(result: SharedResult): string {
  const json = JSON.stringify(result);
  const compressed = LZString.compressToEncodedURIComponent(json);
  return `r=${compressed}`;
}

/**
 * Decode result from URL hash
 */
export function decodeResult(hash: string): SharedResult | null {
  try {
    // Remove leading # if present
    const clean = hash.startsWith('#') ? hash.slice(1) : hash;
    
    // Extract r= parameter
    const match = clean.match(/r=([^&]+)/);
    if (!match) return null;
    
    const compressed = match[1];
    const json = LZString.decompressFromEncodedURIComponent(compressed);
    if (!json) return null;
    
    return JSON.parse(json);
  } catch {
    return null;
  }
}

/**
 * Generate share URLs
 */
export function getShareUrls(hash: string) {
  const url = `${window.location.origin}/result#${hash}`;
  const encoded = encodeURIComponent(url);
  
  return {
    link: url,
    whatsapp: `https://wa.me/?text=${encodeURIComponent('Check out my Pratikruti character profile:')}%20${encoded}`,
  };
}

/**
 * Native share if available
 */
export async function nativeShare(hash: string): Promise<boolean> {
  if (!navigator.share) return false;
  
  const url = `${window.location.origin}/result#${hash}`;
  
  try {
    await navigator.share({
      title: 'My Pratikruti Profile',
      text: 'Check out my Pratikruti character profile',
      url,
    });
    return true;
  } catch {
    return false;
  }
}

/**
 * Copy to clipboard
 */
export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}
