/** Pages Functions 에 연결되는 바인딩과 비밀값 */
export interface Env {
  GIFTS: KVNamespace;
  ASSETS: Fetcher;
  ADMIN_PASSWORD?: string;
  SESSION_SECRET?: string;
  ANTHROPIC_API_KEY?: string;
}

export type Fn = PagesFunction<Env>;
