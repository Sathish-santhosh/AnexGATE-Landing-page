import { getSecret } from '../secrets.js';
import { AbsAuth, AuthConfig } from './absAuth.js';

export class MSGraphAuth extends AbsAuth {
  private config: AuthConfig | null = null;

  constructor() {
    super();
    this.cookiePath = '/microsoft';
  }

  protected getConfig(): AuthConfig {
    if (!this.config) {
      const clientSecrets = getSecret('msgraph_client_secret');
      const clientIds = getSecret('msgraph_client_id');
      let tenantId = 'common';
      try {
        const t = getSecret('msgraph_tenant_id').trim();
        if (t) tenantId = t;
      } catch {
        // Optional tenant ID
      }

      this.config = new AuthConfig(clientIds, clientSecrets);
      this.config.AUTH_SERVICE_URL = `https://login.microsoftonline.com/${tenantId}/oauth2/v2.0/token`;
      this.config.REDIRECT_PATH = '/microsoft';
    }
    return this.config;
  }

  protected processAuthResponse(authRes: string, jsonResponse: boolean): string {
    if (jsonResponse) return authRes;

    return (
      `<!DOCTYPE html><html><head><script>` +
      `(function() { var authInfo = ${authRes};` +
      `if (window.opener != null && window.opener.onOneDriveCallback != null){` +
      `\twindow.opener.onOneDriveCallback(authInfo, window);` +
      `} else {` +
      `\tvar head = document.getElementsByTagName('head')[0];` +
      `\tvar script = document.createElement('script');` +
      `\tscript.onload = function() {` +
      `\t\tvar authInfoStr = JSON.stringify(authInfo);` +
      `\t\tlocalStorage.setItem('.oneDriveAuthInfo', '{}');` +
      `\t\tOffice.onReady(function () { Office.context.ui.messageParent(authInfoStr, { targetOrigin: window.location.origin });});` +
      `\t};` +
      `\tscript.src = 'https://appsforoffice.microsoft.com/lib/1.1/hosted/office.js';` +
      `\thead.appendChild(script);` +
      `}})();</script></head><body><div>Automatic login interrupted. Please close and select OneDrive again.</div></body></html>`
    );
  }
}

export const msgraphAuth = new MSGraphAuth();
