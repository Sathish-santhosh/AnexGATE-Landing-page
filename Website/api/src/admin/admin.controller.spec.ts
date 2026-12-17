import { describe, expect, it } from 'vitest';
import { toCsv } from './admin.controller.js';

describe('toCsv', () => {
  it('writes one column per payload field and neutralises formulas', () => {
    const csv = toCsv([
      {
        id: '1',
        type: 'contact',
        payload: { name: '=HYPERLINK("x")', message: 'a "quote"' },
        ip: '1.2.3.4',
        userAgent: null,
        createdAt: '2026-01-01T00:00:00.000Z',
      },
      {
        id: '2',
        type: 'download',
        payload: { name: 'B', file: 'x.pdf' },
        ip: null,
        userAgent: 'UA',
        createdAt: '2026-01-02T00:00:00.000Z',
      },
    ]);
    const [header, first, second] = csv
      .replace('\uFEFF', '')
      .trim()
      .split('\r\n');
    expect(header).toBe(
      '"id","type","createdAt","ip","userAgent","name","message","file"',
    );
    expect(first).toBe(
      '"1","contact","2026-01-01T00:00:00.000Z","1.2.3.4","","\'=HYPERLINK(""x"")","a ""quote""",""',
    );
    expect(second).toBe(
      '"2","download","2026-01-02T00:00:00.000Z","","UA","B","","x.pdf"',
    );
  });
});
