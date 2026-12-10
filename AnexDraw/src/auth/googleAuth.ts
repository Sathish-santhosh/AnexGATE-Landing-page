import { Request, Response } from 'express';
import { getSecret } from '../secrets.js';
import { HTTP_TIMEOUT } from '../utils.js';
import { AbsAuth, AuthConfig, SEPARATOR, TOKEN_COOKIE_AGE } from './absAuth.js';

export class GoogleAuth extends AbsAuth {
  private config: AuthConfig | null = null;

  constructor() {
    super();
    this.cookiePath = '/google';
  }

  protected getConfig(): AuthConfig {
    if (!this.config) {
      const clientSecrets = getSecret('google_client_secret');
      const clientIds = getSecret('google_client_id');
      this.config = new AuthConfig(clientIds, clientSecrets);
      this.config.REDIRECT_PATH = '/google';
      this.config.AUTH_SERVICE_URL = 'https://www.googleapis.com/oauth2/v4/token';
    }
    return this.config;
  }

  protected getTokenFromCookieVal(tokenCookieVal: string | undefined, req: Request): string | undefined {
    const userId = req.query.userId as string | undefined;
    if (tokenCookieVal && userId) {
      for (const token of tokenCookieVal.split(SEPARATOR)) {
        if (token.startsWith(`${userId}:`)) {
          return token.substring(userId.length + 1);
        }
      }
    }
    return tokenCookieVal;
  }

  protected async getRefreshTokenCookie(
    refreshToken: string,
    tokenCookieVal: string | undefined,
    accessToken: string
  ): Promise<string> {
    let userId: string | undefined;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), HTTP_TIMEOUT);

    try {
      const resp = await fetch('https://www.googleapis.com/oauth2/v2/userinfo?alt=json', {
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'User-Agent': 'draw.io',
        },
        signal: controller.signal,
      });
      if (resp.ok) {
        const data = (await resp.json()) as { id?: string };
        userId = data.id;
      }
    } catch {
      // Ignore userinfo failure
    } finally {
      clearTimeout(timer);
    }

    if (userId) {
      const tokens = [`${userId}:${refreshToken}`];
      if (tokenCookieVal) {
        for (const cur of tokenCookieVal.split(SEPARATOR)) {
          if (!cur.startsWith(`${userId}:`)) {
            tokens.push(cur);
          }
        }
      }
      return tokens.join(SEPARATOR);
    }

    return tokenCookieVal ?? refreshToken;
  }

  protected logout(tokenCookieName: string, tokenCookieVal: string | undefined, req: Request, res: Response): void {
    const userId = req.query.userId as string | undefined;
    if (tokenCookieVal && userId) {
      const tokens = tokenCookieVal.split(SEPARATOR).filter((t) => !t.startsWith(`${userId}:`));
      if (tokens.length > 0) {
        this.addAuthCookie(tokenCookieName, tokens.join(SEPARATOR), TOKEN_COOKIE_AGE, this.getCookiePath(req), res);
      } else {
        this.deleteAuthCookie(tokenCookieName, this.getCookiePath(req), res);
      }
    }
  }

  protected processCodeRelay(relay: string): string {
    return this.buildAuthHtml(relay, false, true);
  }

  protected processAuthResponse(authRes: string, jsonResponse: boolean): string {
    return this.buildAuthHtml(authRes, jsonResponse, false);
  }

  private buildAuthHtml(authRes: string, jsonResponse: boolean, openerOnly: boolean): string {
    if (jsonResponse) return authRes;

    const loaderScript = openerOnly
      ? ''
      : '<script src="/connect/office365/js/driveLoader.js" type="text/javascript"></script>';
    const fallback = openerOnly ? '' : '} else {\tonGDriveCallback(authInfo);';

    return (
      `<!DOCTYPE html><html><head>${loaderScript}<script type="text/javascript">` +
      `(function() { var authInfo = ${authRes};` +
      `if (window.opener != null && window.opener.onGoogleDriveCallback != null){` +
      `\twindow.opener.onGoogleDriveCallback(authInfo, window);` +
      `${fallback}}})();</script></head><body></body></html>`
    );
  }
}

export const googleAuth = new GoogleAuth();
