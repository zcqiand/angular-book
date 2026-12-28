// 用户名检查与保存的本地 mock：错误文案用 mock 数据，不虚构后端错误码
export const takenUsernames = ['admin', 'angular'];

export interface UsernameCheckResponse {
  taken: boolean;
}

export function checkUsernameResponse(resp: unknown): UsernameCheckResponse {
  return resp as UsernameCheckResponse;
}

export interface RegisterProfile {
  username: string;
  email: string;
  accountType: string;
  companyName: string;
}

export interface SaveUserResponse {
  ok: boolean;
  message?: string;
}

export async function saveUser(profile: RegisterProfile): Promise<SaveUserResponse> {
  await delay(400);
  if (profile.username === 'fail') {
    return { ok: false, message: '保存失败（mock：服务端返回冲突文案）' };
  }
  return { ok: true };
}

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
