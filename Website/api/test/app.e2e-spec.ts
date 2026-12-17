import { InMemoryMailTransport, MailTransport } from '@nestjs/mail';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { Test } from '@nestjs/testing';
import { DATASHEETS, PARTNER_FIELDS } from '@anexgate/contracts';
import svgCaptcha from 'svg-captcha';
import request from 'supertest';
import {
  afterAll,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest';

const ADMIN_KEY = 'e2e-admin-key-0123456789abcdef';
Object.assign(process.env, {
  NODE_ENV: 'test',
  DATABASE_FILE: ':memory:',
  ADMIN_API_KEY: ADMIN_KEY,
  MAIL_TO: 'team@example.com',
  MAIL_TO_PARTNERS: 'partners@example.com',
});
// Imported after the environment is set: ConfigModule.forRoot() reads it when the module loads.
const { AppModule } = await import('../src/app.module.js');
const { configureApp } = await import('../src/setup.js');

describe('AnexGATE API (e2e)', () => {
  const mailbox = new InMemoryMailTransport();
  let app: NestExpressApplication;
  const http = () => request(app.getHttpServer());

  /** A captcha whose answer is known. */
  const solveCaptcha = async () => {
    vi.spyOn(svgCaptcha, 'create').mockReturnValueOnce({
      data: '<svg/>',
      text: 'Xy7Kp',
    });
    const res = await http().get('/api/captcha').expect(200);
    return { captchaId: res.body.id as string, captchaAnswer: 'xy7kp' };
  };

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] })
      .overrideProvider(MailTransport)
      .useValue(mailbox)
      .compile();
    app = moduleRef.createNestApplication<NestExpressApplication>({
      bodyParser: false,
      logger: false,
    });
    configureApp(app);
    await app.init();
  });

  afterAll(() => app.close());
  beforeEach(() => mailbox.clear());

  it('GET /api/health', () =>
    http()
      .get('/api/health')
      .expect(200)
      .expect((r) => expect(r.body.status).toBe('ok')));

  it('GET /api/captcha is never cached', async () => {
    const res = await http().get('/api/captcha').expect(200);
    expect(res.headers['cache-control']).toBe('no-store');
    expect(res.body.image).toMatch(/^data:image\/svg\+xml;base64,/);
  });

  describe('POST /api/contact', () => {
    const form = {
      name: 'Asha',
      email: 'asha@example.com',
      phone: '9876543210',
      message: 'Need a quote',
    };

    it('stores the enquiry and mails the team', async () => {
      const res = await http()
        .post('/api/contact')
        .send({ ...form, ...(await solveCaptcha()) })
        .expect(201);
      expect(res.body).toMatchObject({ ok: true, id: expect.any(String) });
      const mail = mailbox.assertSent({ to: 'team@example.com' });
      expect(mail.subject).toBe('Website enquiry from Asha');
      expect(mail.html).toContain('Need a quote');
      expect(mail.message.replyTo[0]?.address).toBe('asha@example.com');
    });

    it('escapes what visitors type in the mail', async () => {
      await http()
        .post('/api/contact')
        .send({ ...form, name: '<b>x</b>', ...(await solveCaptcha()) })
        .expect(201);
      expect(mailbox.assertSent().html).toContain('&lt;b&gt;x&lt;/b&gt;');
    });

    it('refuses a wrong captcha with code captcha_invalid', async () => {
      const { captchaId } = await solveCaptcha();
      const res = await http()
        .post('/api/contact')
        .send({ ...form, captchaId, captchaAnswer: 'nope' })
        .expect(400);
      expect(res.body).toMatchObject({
        code: 'captcha_invalid',
        message: 'Captcha incorrect',
      });
      mailbox.assertNotSent();
    });

    it('names the invalid fields', async () => {
      const res = await http()
        .post('/api/contact')
        .send({ ...form, email: 'x', phone: '123', ...(await solveCaptcha()) })
        .expect(400);
      expect(res.body.message).toEqual(
        expect.arrayContaining([
          expect.stringMatching(/^email: /),
          expect.stringMatching(/^phone: /),
        ]),
      );
    });

    it('refuses unknown fields', async () => {
      await http()
        .post('/api/contact')
        .send({ ...form, admin: true, ...(await solveCaptcha()) })
        .expect(400);
    });
  });

  describe('POST /api/support-requests', () => {
    const form = {
      variant: 'anexcare',
      companyName: 'Acme',
      contactPerson: 'Ravi',
      designation: 'IT Head',
      phone: '9876543210',
      email: 'ravi@example.com',
      city: 'Bengaluru',
      serialNumber: '',
      systemId: '',
      message: 'Renew please',
    };

    it('needs a serial number or license key for AnexCare', async () => {
      const res = await http()
        .post('/api/support-requests')
        .send(form)
        .expect(400);
      expect(res.body.message).toContain(
        'serialNumber: Please enter either a Serial Number or a License Key.',
      );
    });

    it('accepts a renewal request without either', async () => {
      await http()
        .post('/api/support-requests')
        .send({ ...form, variant: 'renewal' })
        .expect(201);
      expect(mailbox.assertSent().subject).toBe('Renewal request: Acme');
    });
  });

  it('POST /api/partner-applications mails the partners address', async () => {
    const body = Object.fromEntries(
      PARTNER_FIELDS.map((f) => [
        f.name,
        f.type === 'email'
          ? 'p@example.com'
          : f.type === 'tel'
            ? '9876543210'
            : 'x',
      ]),
    );
    await http().post('/api/partner-applications').send(body).expect(201);
    const mail = mailbox.assertSent({ to: 'partners@example.com' });
    expect(mail.html).toContain('Bank Details');
  });

  describe('POST /api/downloads', () => {
    const sheet = DATASHEETS[0]!;
    const form = {
      kind: 'datasheet',
      file: sheet.file,
      name: 'Asha',
      number: '+919876543210',
      email: 'asha@example.com',
    };

    it('returns the document URL', async () => {
      const res = await http()
        .post('/api/downloads')
        .send({ ...form, ...(await solveCaptcha()) })
        .expect(201);
      expect(res.body).toMatchObject({
        ok: true,
        file: sheet.file,
        url: `/uploaded/files/${encodeURIComponent(sheet.file)}`,
      });
    });

    it('refuses a file that is not in the catalog', async () => {
      const res = await http()
        .post('/api/downloads')
        .send({ ...form, file: '../../etc/passwd', ...(await solveCaptcha()) })
        .expect(400);
      expect(res.body.message).toContain('file: Unknown document');
    });
  });

  describe('admin', () => {
    it('needs the API key', async () => {
      await http().get('/api/admin/submissions').expect(401);
      await http()
        .get('/api/admin/submissions')
        .set('x-api-key', 'wrong')
        .expect(401);
    });

    it('lists and exports the submissions', async () => {
      const list = await http()
        .get('/api/admin/submissions?type=contact')
        .set('x-api-key', ADMIN_KEY)
        .expect(200);
      expect(list.body.total).toBeGreaterThanOrEqual(2);
      expect(list.body.items[0].payload).not.toHaveProperty('captchaAnswer');
      const csv = await http()
        .get('/api/admin/submissions/export.csv')
        .set('x-api-key', ADMIN_KEY)
        .expect(200);
      expect(csv.headers['content-type']).toContain('text/csv');
      expect(csv.text).toContain('"Asha"');
    });
  });

  it('rate limits the forms per IP', async () => {
    const statuses: number[] = [];
    for (let i = 0; i < 4; i++)
      statuses.push(
        (
          await http()
            .post('/api/support-requests')
            .send({})
            .set('x-forwarded-for', '203.0.113.9')
        ).status,
      );
    expect(statuses).toContain(429);
  });
});
