import { getSecret } from '../secrets.js';
import { AbsAuth, AuthConfig } from './absAuth.js';

export class GitlabAuth extends AbsAuth {
  private config: AuthConfig | null = null;

  constructor() {
    super();
    this.cookiePath = '/gitlab';
  }

  protected getConfig(): AuthConfig {
    if (!this.config) {
      const clientSecrets = getSecret('gitlab_client_secret');
      const clientIds = getSecret('gitlab_client_id');
      this.config = new AuthConfig(clientIds, clientSecrets);
      try {
        this.config.AUTH_SERVICE_URL = getSecret('gitlab_auth_url');
      } catch {
        this.config.AUTH_SERVICE_URL = 'https://gitlab.com/oauth/token';
      }
      this.config.REDIRECT_PATH = '/gitlab';
    }
    return this.config;
  }

  protected processAuthResponse(authRes: string, jsonResponse: boolean): string {
    if (jsonResponse) return authRes;

    return (
      `<!DOCTYPE html><html><head><script type="text/javascript">` +
      `(function() { var authInfo = ${authRes};` +
      `if (window.opener != null && window.opener.onGitLabCallback != null){` +
      `\twindow.opener.onGitLabCallback(authInfo, window);` +
      `} else {\tonGitLabCallback(authInfo);}` +
      `})();</script></head><body></body></html>`
    );
  }
}

export const gitlabAuth = new GitlabAuth();
