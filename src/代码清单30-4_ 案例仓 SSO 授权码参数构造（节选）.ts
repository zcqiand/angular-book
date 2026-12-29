// 计算 authorize/callback 的 redirect_uri：lab 自己绝对地址的裸 /login 路径。
// RFC 6749 §3.1.2：必须与 saas 注册白名单精确匹配，不带任何 query 参数。
function computeRedirectUri(): string {
  if (typeof window === "undefined") return "/login";
  return `${window.location.origin}/login`;
}

// ……（generateOauthState：crypto.getRandomValues 生成 base64url 随机串）……

const resp = await firstValueFrom(
  this.auth.authSsoAuthorize({
    response_type: "code",
    client_id: SAAS_CLIENT_ID,
    redirect_uri: computeRedirectUri(),
    state: csrfState,
  }),
);