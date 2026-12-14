export type AdPlacement = 'home' | 'lesson';

export interface AdSenseEnv {
  [key: string]: string | undefined;
  PUBLIC_ADSENSE_CLIENT_ID?: string;
  PUBLIC_ADSENSE_SLOT_HOME?: string;
  PUBLIC_ADSENSE_SLOT_LESSON?: string;
  PUBLIC_ADSENSE_CMP_READY?: string;
}

const CLIENT_ID = /^ca-pub-\d{10,20}$/;
const SLOT_ID = /^\d{6,20}$/;

export function validAdSenseClientId(value: string | undefined): string | null {
  const clean = value?.trim() ?? '';
  return CLIENT_ID.test(clean) ? clean : null;
}

export function adSenseConfig(env: AdSenseEnv, placement: AdPlacement) {
  const clientId = validAdSenseClientId(env.PUBLIC_ADSENSE_CLIENT_ID);
  const rawSlot =
    placement === 'home' ? env.PUBLIC_ADSENSE_SLOT_HOME : env.PUBLIC_ADSENSE_SLOT_LESSON;
  const slotId = rawSlot && SLOT_ID.test(rawSlot.trim()) ? rawSlot.trim() : null;
  const cmpReady = env.PUBLIC_ADSENSE_CMP_READY === 'true';
  return { clientId, slotId, cmpReady, enabled: Boolean(clientId && slotId && cmpReady) };
}

export function adsTxtLine(clientId: string | undefined): string | null {
  const valid = validAdSenseClientId(clientId);
  if (!valid) return null;
  return `google.com, ${valid.replace(/^ca-/, '')}, DIRECT, f08c47fec0942fa0\n`;
}
