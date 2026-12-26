export type EventType = 
  | 'page_view'
  | 'test_start'
  | 'test_complete'
  | 'pdf_download'
  | 'share_click'
  | 'rate_limited';

export interface TrackParams {
  type: EventType;
  path?: string;
  testType?: 'quick' | 'full';
  device?: 'mobile' | 'desktop' | 'tablet';
  guna?: string;
  dosha?: string;
  nakshatra?: string;
  raashi?: string;
  gotra?: string;
}

function getDeviceType(): 'mobile' | 'desktop' | 'tablet' {
  const width = window.innerWidth;
  if (width < 768) return 'mobile';
  if (width < 1280) return 'tablet';
  return 'desktop';
}

export function track(params: TrackParams): void {
  // Fire and forget - never block UI
  const data = {
    ...params,
    device: params.device || getDeviceType(),
    path: params.path || window.location.pathname,
  };

  const payload = JSON.stringify(data);

  // Try sendBeacon first (most reliable)
  if (navigator.sendBeacon) {
    const blob = new Blob([payload], { type: 'application/json' });
    navigator.sendBeacon('/api/track', blob);
    return;
  }

  // Fallback to fetch with keepalive
  fetch('/api/track', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: payload,
    keepalive: true,
  }).catch(() => {
    // Silently fail - analytics should never break the app
  });
}
