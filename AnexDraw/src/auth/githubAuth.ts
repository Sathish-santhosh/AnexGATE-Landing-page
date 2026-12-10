import { getSecret } from '../secrets.js';
import { AbsAuth, AuthConfig } from './absAuth.js';

export class GitHubAuth extends AbsAuth {
  private config: AuthConfig | null = null;

  constructor() {
    super();
    this.cookiePath = '/github2';
    this.withRedirectUrl = false;
    this.withAcceptJsonHeader = true;
  }

  protected getConfig(): AuthConfig {
    if (!this.config) {
      const clientSecrets = getSecret('github_client_secret');
      const clientIds = getSecret('github_client_id');
      this.config = new AuthConfig(clientIds, clientSecrets);
      try {
        this.config.AUTH_SERVICE_URL = getSecret('github_auth_url');
      } catch {
        this.config.AUTH_SERVICE_URL = 'https://github.com/login/oauth/access_token';
      }
      this.config.REDIRECT_PATH = '/github2';
    }
    return this.config;
  }

  protected processAuthResponse(authRes: string, jsonResponse: boolean): string {
    if (jsonResponse) return authRes;

    return (
      `<!DOCTYPE html><html><head><script type="text/javascript">` +
      `(function() { var authInfo = ${authRes};` +
      `if (window.opener != null && window.opener.onGitHubCallback != null){` +
      `\twindow.opener.onGitHubCallback(authInfo, window);` +
      `} else {\tonGitHubCallback(authInfo);}` +
      `})();</script></head><body></body></html>`
    );
  }
}

export const githubAuth = new GitHubAuth();
