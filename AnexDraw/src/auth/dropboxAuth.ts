import { getSecret } from '../secrets.js';
import { AbsAuth, AuthConfig } from './absAuth.js';

export class DropboxAuth extends AbsAuth {
  private config: AuthConfig | null = null;

  constructor() {
    super();
    this.cookiePath = '/dropbox';
    this.withRedirectUrlInRefresh = false;
  }

  protected getConfig(): AuthConfig {
    if (!this.config) {
      const clientSecrets = getSecret('dropbox_client_secret');
      const clientIds = getSecret('dropbox_client_id');
      this.config = new AuthConfig(clientIds, clientSecrets);
      this.config.AUTH_SERVICE_URL = 'https://api.dropboxapi.com/oauth2/token';
      this.config.REDIRECT_PATH = '/dropbox';
    }
    return this.config;
  }

  protected processAuthResponse(authRes: string, jsonResponse: boolean): string {
    if (jsonResponse) return authRes;

    return (
      `<!DOCTYPE html><html><head><script type="text/javascript">` +
      `(function() { var authInfo = ${authRes};` +
      `if (window.opener != null && window.opener.onDropboxCallback != null){` +
      `\twindow.opener.onDropboxCallback(authInfo, window);` +
      `} else {\tonDropboxCallback(authInfo);}` +
      `})();</script></head><body></body></html>`
    );
  }
}

export const dropboxAuth = new DropboxAuth();
