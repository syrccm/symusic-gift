import { readSiteSettings, SITE_SETTINGS_KEY, type SiteSettings } from '../shared/gift';

/** KV 에 저장된 사이트 설정. 없거나 읽지 못하면 기본값. */
export async function getSiteSettings(kv: KVNamespace): Promise<SiteSettings> {
  try {
    return readSiteSettings(await kv.get(SITE_SETTINGS_KEY, 'json'));
  } catch {
    return readSiteSettings(null);
  }
}
