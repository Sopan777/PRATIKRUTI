import { useState } from 'react';
import { getShareUrls, nativeShare, copyToClipboard } from '../lib/share';
import { track } from '../lib/track';

interface ShareBarProps {
  hash: string;
  onDownloadPdf?: () => void;
}

export function ShareBar({ hash, onDownloadPdf }: ShareBarProps) {
  const [copied, setCopied] = useState(false);
  const urls = getShareUrls(hash);
  const hasNativeShare = 'share' in navigator;
  
  const handleNativeShare = async () => {
    await nativeShare(hash);
    track({ type: 'share_click' });
  };
  
  const handleCopy = async () => {
    const success = await copyToClipboard(urls.link);
    if (success) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
      track({ type: 'share_click' });
    }
  };
  
  const handleWhatsAppClick = () => {
    track({ type: 'share_click' });
  };
  
  return (
    <div className="bg-ivory rounded-2xl p-6 shadow-md no-print">
      <h3 className="text-xl font-heading font-bold text-ink mb-4">Share Your Profile</h3>
      <div className="flex flex-wrap gap-3">
        {hasNativeShare && (
          <button
            onClick={handleNativeShare}
            className="px-4 py-2 bg-saffron text-white rounded-lg font-semibold hover:bg-saffron/90 transition-colors"
          >
            Share
          </button>
        )}
        
        <a
          href={urls.whatsapp}
          target="_blank"
          rel="noopener noreferrer"
          onClick={handleWhatsAppClick}
          className="px-4 py-2 bg-green-600 text-white rounded-lg font-semibold hover:bg-green-700 transition-colors"
        >
          WhatsApp
        </a>
        
        <button
          onClick={handleCopy}
          className="px-4 py-2 bg-sage text-white rounded-lg font-semibold hover:bg-sage/90 transition-colors"
        >
          {copied ? 'Copied!' : 'Copy Link'}
        </button>
        
        {onDownloadPdf && (
          <button
            onClick={onDownloadPdf}
            className="px-4 py-2 bg-earth text-white rounded-lg font-semibold hover:bg-earth/90 transition-colors"
          >
            Save PDF
          </button>
        )}
      </div>
    </div>
  );
}
