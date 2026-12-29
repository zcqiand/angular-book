  // B 方案：clientId 取 ?client_id= ?? LOGIN_CLIENT_ID（saas-console 自身应用）。
  // 禁 fallback 到 demo 字面量（ADR-0019）——常量即本应用自标识，非猜值。
  readonly loginClientId = computed(() => {
    const fromUrl = new URLSearchParams(window.location.search).get("client_id");
    return fromUrl || LOGIN_CLIENT_ID;
  });

  readonly oauthReturn = signal<OauthReturn | null>(this.parseOauthReturn());

  /** 解析 OAuth 2.0 authorize 回跳：?code=&redirect_uri=&state=。
   *  用 window.location.search 直接读，不依赖路由的 query 时序。 */
  private parseOauthReturn(): OauthReturn | null {
    const sp = new URLSearchParams(window.location.search);
    const code = sp.get("code");
    const redirect = sp.get("redirect_uri");
    if (code && redirect) {
      return { redirectUri: redirect, code, state: sp.get("state") ?? "" };
    }
    return null;
  }