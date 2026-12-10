import crypto from 'node:crypto';
import { Request, Response } from 'express';
import { tokenCache } from '../cache.js';
import { encodeURIComponentStrict, HTTP_TIMEOUT } from '../utils.js';

export const SEPARATOR = '/:::/';
const STATE_COOKIE = 'auth-state';
const CODE_EXCHANGE_HEADER = 'X-Auth-Code-Exchange';
const TOKEN_COOKIE = 'auth-token';
export const STATE_COOKIE_AGE = 600; // 10 min
export const TOKEN_COOKIE_AGE = 31536000; // 1 year

const REDIRECT_PATH_PATTERN = /^(\/[A-Za-z0-9_~-][A-Za-z0-9._~-]*)+$/;
const STATE_PATTERN = /^[0-9a-v]{1,52}\.[0-9a-v]{1,52}$/;

export function isUseHttp(): boolean {
  return process.env.DRAWIO_USE_HTTP === '1';
}

export class AuthConfig {
  public REDIRECT_PATH = '';
  public AUTH_SERVICE_URL = '';
  protected clientSecretMap = new Map<string, string>();

  constructor(clientIds: string, clientSecrets: string) {
    const cIds = clientIds.split(SEPARATOR);
    const cSecrets = clientSecrets.split(SEPARATOR);
    if (cIds.length !== cSecrets.length) {
      throw new Error('Invalid config: clientIds and clientSecrets length mismatch');
    }
    for (let i = 0; i < cIds.length; i++) {
      this.clientSecretMap.set(cIds[i], cSecrets[i]);
    }
  }

  getClientSecret(cId: string | undefined): string | undefined {
    if (!cId) return undefined;
    return this.clientSecretMap.get(cId);
  }

  getRedirectUrl(domain: string, pathParam?: string): string | null {
    let targetPath = pathParam;
    if (!targetPath) {
      targetPath = this.REDIRECT_PATH;
    } else if (!REDIRECT_PATH_PATTERN.test(targetPath) || !targetPath.endsWith(this.REDIRECT_PATH)) {
      return null;
    }
    return `${isUseHttp() ? 'http://' : 'https://'}${domain}${targetPath}`;
  }
}

export function isAbsoluteUrl(urlStr: string): boolean {
  if (urlStr.startsWith('//')) return true;
  try {
    const parsed = new URL(urlStr);
    return Boolean(parsed.protocol);
  } catch {
    return false;
  }
}

export function isCachedState(state: string | undefined, remove: boolean): boolean {
  if (state && STATE_PATTERN.test(state)) {
    const key = state.substring(0, state.indexOf('.'));
    if (state === tokenCache.get(key)) {
      if (remove) {
        tokenCache.remove(key);
      }
      return true;
    }
  }
  return false;
}

export function toScriptJson(value: unknown): string {
  return JSON.stringify(value)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026')
    .replace(/=/g, '\\u003d')
    .replace(/'/g, '\\u0027')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029');
}

export abstract class AbsAuth {
  protected postType: 'form' | 'json' = 'form';
  protected cookiePath = '/';
  protected withRedirectUrl = true;
  protected withRedirectUrlInRefresh = true;
  protected withAcceptJsonHeader = false;

  protected abstract getConfig(): AuthConfig;
  protected abstract processAuthResponse(authRes: string, jsonResponse: boolean): string;

  protected processAuthError(_errorCode: string): string {
    return this.processAuthResponse('null', false);
  }

  protected processCodeRelay(relay: string): string {
    return this.processAuthResponse(relay, false);
  }

  protected getTokenFromCookieVal(tokenCookieVal: string | undefined, _req: Request): string | undefined {
    return tokenCookieVal;
  }

  protected async getRefreshTokenCookie(
    refreshToken: string,
    _tokenCookieVal: string | undefined,
    _accessToken: string
  ): Promise<string> {
    return refreshToken;
  }

  protected logout(tokenCookieName: string, _tokenCookieVal: string | undefined, req: Request, res: Response): void {
    this.deleteAuthCookie(tokenCookieName, this.getCookiePath(req), res);
  }

  protected getCookiePath(_req: Request): string {
    return this.cookiePath;
  }

  protected addAuthCookie(name: string, val: string, age: number, cookiePath: string, res: Response): void {
    const sec = isUseHttp() ? '' : '; Secure; SameSite=none';
    res.append('Set-Cookie', `${name}=${val}; Max-Age=${age};path=${cookiePath}${sec}; HttpOnly`);
  }

  protected deleteAuthCookie(name: string, cookiePath: string, res: Response): void {
    const sec = isUseHttp() ? '' : '; Secure; SameSite=none';
    res.append('Set-Cookie', `${name}= ;path=${cookiePath}; expires=Thu, 01 Jan 1970 00:00:00 UTC${sec}; HttpOnly`);
  }

  protected isCodeExchange(req: Request): boolean {
    const site = req.get('Sec-Fetch-Site');
    return (
      req.method === 'GET' &&
      req.get(CODE_EXCHANGE_HEADER) === '1' &&
      (site === undefined || site === 'same-origin')
    );
  }

  public async handleRequest(req: Request, res: Response): Promise<void> {
    if (req.query.getState === '1') {
      const key = BigInt('0x' + crypto.randomBytes(32).toString('hex')).toString(32);
      const rand = BigInt('0x' + crypto.randomBytes(32).toString('hex')).toString(32);
      const state = `${key}.${rand}`;
      tokenCache.put(key, state);
      res.status(200);
      this.addAuthCookie(STATE_COOKIE, key, STATE_COOKIE_AGE, this.getCookiePath(req), res);
      res.setHeader('Content-Type', 'text/plain');
      res.send(state);
      return;
    }

    const code = req.query.code as string | undefined;
    const error = req.query.error as string | undefined;
    const state = req.query.state as string | undefined;
    const stateVars: Record<string, string> = {};

    let domain: string | undefined;
    let client: string | undefined;
    let stateToken: string | undefined;
    let cookieToken: string | undefined;
    let successRedirect: string | undefined;
    let redirectPath: string | undefined;
    let codeRelay = false;
    let codeExchange = false;

    try {
      if (state) {
        for (const part of state.split('&')) {
          const [k, v] = part.split('=');
          if (k !== undefined && v !== undefined) {
            stateVars[k] = v;
          }
        }
      }

      domain = stateVars.domain;
      client = stateVars.cId;
      stateToken = stateVars.token;
      successRedirect = stateVars.redirect;
      redirectPath = stateVars.path;

      if (successRedirect && isAbsoluteUrl(successRedirect)) {
        successRedirect = undefined;
      }

      codeExchange = Boolean(code && this.isCodeExchange(req));
      if (codeExchange) {
        successRedirect = undefined;
      }

      const cacheKey = req.cookies?.[STATE_COOKIE] as string | undefined;
      if (cacheKey) {
        cookieToken = tokenCache.get(cacheKey);
        tokenCache.remove(cacheKey);
        this.deleteAuthCookie(STATE_COOKIE, this.getCookiePath(req), res);
      } else if (stateToken && code) {
        if (codeExchange) {
          if (isCachedState(stateToken, true)) {
            cookieToken = stateToken;
          }
        } else if (stateVars.relay === '1') {
          codeRelay = isCachedState(stateToken, false);
        }
      }

      const config = this.getConfig();
      const redirectUri = config.getRedirectUrl(domain ?? req.hostname, redirectPath);
      const secret = config.getClientSecret(client);
      const tokenCookie = `${TOKEN_COOKIE}${client ?? ''}`;

      let refreshToken = req.query.refresh_token as string | undefined;
      let tokenCookieVal: string | undefined;
      if (!refreshToken) {
        tokenCookieVal = req.cookies?.[tokenCookie] as string | undefined;
        refreshToken = this.getTokenFromCookieVal(tokenCookieVal, req);
      }

      if (req.query.doLogout === '1') {
        this.logout(tokenCookie, tokenCookieVal, req, res);
        res.status(200).end();
        return;
      }

      if (error) {
        res.status(401).send(this.processAuthError(error));
        return;
      }

      if ((!code && !refreshToken) || !client || !redirectUri || !secret) {
        res.status(400).end();
        return;
      }

      if (codeRelay) {
        const relay = { authCode: code, state, token: stateToken };
        res.status(200);
        res.setHeader('Content-Type', 'text/html');
        res.send(this.processCodeRelay(toScriptJson(relay)));
        return;
      }

      if (!stateToken || !cookieToken || stateToken !== cookieToken) {
        res.status(401).end();
        return;
      }

      const authResp = await this.contactOAuthServer(
        config.AUTH_SERVICE_URL,
        code,
        refreshToken,
        secret,
        client,
        redirectUri,
        Boolean(successRedirect || codeExchange)
      );

      res.status(authResp.status);

      if (authResp.refreshToken && authResp.accessToken) {
        const cookieVal = await this.getRefreshTokenCookie(
          authResp.refreshToken,
          tokenCookieVal,
          authResp.accessToken
        );
        this.addAuthCookie(tokenCookie, cookieVal, TOKEN_COOKIE_AGE, this.getCookiePath(req), res);
      }

      if (authResp.content !== undefined) {
        if (successRedirect) {
          res.redirect(`${successRedirect}#${encodeURIComponentStrict(authResp.content)}`);
        } else {
          if (codeExchange) {
            res.setHeader('Content-Type', 'application/json');
          }
          res.send(authResp.content);
        }
      } else {
        res.end();
      }
    } catch (err) {
      console.error(`AUTH-SERVLET: [${req.ip}] ERROR:`, err);
      res.status(500).end();
    }
  }

  private async contactOAuthServer(
    authSrvUrl: string,
    code: string | undefined,
    refreshToken: string | undefined,
    secret: string,
    client: string,
    redirectUri: string,
    directResp: boolean
  ): Promise<{ status: number; content?: string; refreshToken?: string; accessToken?: string }> {
    const jsonResponse = !code;
    const headers: Record<string, string> = {};
    let body = '';

    if (this.postType === 'form') {
      headers['Content-Type'] = 'application/x-www-form-urlencoded';
      if (this.withAcceptJsonHeader) {
        headers['Accept'] = 'application/json';
      }

      const params = new URLSearchParams();
      params.set('client_id', client);
      params.set('client_secret', secret);

      if (code) {
        if (this.withRedirectUrl) {
          params.set('redirect_uri', redirectUri);
        }
        params.set('code', code);
        params.set('grant_type', 'authorization_code');
      } else if (refreshToken) {
        if (this.withRedirectUrlInRefresh) {
          params.set('redirect_uri', redirectUri);
        }
        params.set('refresh_token', refreshToken);
        params.set('grant_type', 'refresh_token');
      }
      body = params.toString();
    } else {
      headers['Content-Type'] = 'application/json';
      const payload: Record<string, string> = {
        client_id: client,
        redirect_uri: redirectUri,
        client_secret: secret,
      };
      if (code) {
        payload.code = code;
        payload.grant_type = 'authorization_code';
      } else if (refreshToken) {
        payload.refresh_token = refreshToken;
        payload.grant_type = 'refresh_token';
      }
      body = JSON.stringify(payload);
    }

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), HTTP_TIMEOUT);

    try {
      const resp = await fetch(authSrvUrl, {
        method: 'POST',
        headers,
        body,
        signal: controller.signal,
      });

      if (!resp.ok) {
        return { status: resp.status === 401 ? 401 : 500 };
      }

      const json = (await resp.json()) as Record<string, unknown>;
      const accessToken = String(json.access_token ?? '');
      const expiresIn = typeof json.expires_in === 'number' ? json.expires_in : -1;
      const newRefreshToken = typeof json.refresh_token === 'string' ? json.refresh_token : undefined;

      const respObj: Record<string, unknown> = { access_token: accessToken };
      if (expiresIn > -1) {
        respObj.expires_in = expiresIn;
      }

      const content = directResp
        ? JSON.stringify(respObj)
        : this.processAuthResponse(toScriptJson(respObj), jsonResponse);

      return {
        status: resp.status,
        content,
        refreshToken: newRefreshToken,
        accessToken,
      };
    } catch {
      return { status: 500 };
    } finally {
      clearTimeout(timer);
    }
  }
}
