import { describe, expect, it } from 'vitest';
import { decodeIppResponse, describeBlockingState, encodeIppRequest, ippPrinterUri, resolvePwgMedia } from '../src/services/ipp-client';

function attr(tag: number, name: string, value: Buffer): Buffer {
  const n = Buffer.from(name);
  const head = Buffer.alloc(3);
  head[0] = tag;
  head.writeUInt16BE(n.length, 1);
  const len = Buffer.alloc(2);
  len.writeUInt16BE(value.length, 0);
  return Buffer.concat([head, n, len, value]);
}
const int = (v: number) => {
  const b = Buffer.alloc(4);
  b.writeInt32BE(v, 0);
  return b;
};

describe('ipp-client', () => {
  it('encodes a Print-Job request with operation and job groups', () => {
    const buf = encodeIppRequest(
      0x0002,
      7,
      [{ tag: 0x47, name: 'attributes-charset', values: ['utf-8'] }],
      [{ tag: 0x21, name: 'copies', values: [2] }]
    );
    expect(buf.readUInt16BE(0)).toBe(0x0200);
    expect(buf.readUInt16BE(2)).toBe(0x0002);
    expect(buf.readInt32BE(4)).toBe(7);
    expect(buf[8]).toBe(0x01);
    expect(buf.includes(Buffer.from('attributes-charset'))).toBe(true);
    expect(buf.indexOf(0x02, 9)).toBeGreaterThan(0);
    expect(buf[buf.length - 1]).toBe(0x03);
  });

  it('decodes printer attributes incl. multi-values, ranges, resolutions and skips collections', () => {
    const res = Buffer.alloc(9);
    res.writeUInt16BE(0x0200, 0);
    res.writeUInt16BE(0x0000, 2);
    res.writeInt32BE(1, 4);
    res[8] = 0x04;
    const range = Buffer.concat([int(0), int(6000)]);
    const dpi = Buffer.concat([int(600), int(600), Buffer.from([3])]);
    const body = Buffer.concat([
      res,
      attr(0x49, 'document-format-supported', Buffer.from('image/urf')),
      attr(0x49, '', Buffer.from('image/jpeg')),
      attr(0x33, 'jpeg-x-dimension-supported', range),
      attr(0x32, 'printer-resolution-supported', dpi),
      attr(0x34, 'media-col-default', Buffer.alloc(0)),
      attr(0x4a, '', Buffer.from('media-size')),
      attr(0x37, '', Buffer.alloc(0)),
      attr(0x23, 'printer-state', int(3)),
      Buffer.from([0x03]),
    ]);
    const { statusCode, attributes } = decodeIppResponse(body);
    expect(statusCode).toBe(0);
    expect(attributes['document-format-supported']).toEqual(['image/urf', 'image/jpeg']);
    expect(attributes['jpeg-x-dimension-supported']).toEqual([{ lower: 0, upper: 6000 }]);
    expect(attributes['printer-resolution-supported']).toEqual([{ x: 600, y: 600, units: 3 }]);
    expect(attributes['media-col-default']).toBeUndefined();
    expect(attributes['printer-state']).toEqual([3]);
  });

  it('builds printer URIs for IPv4 and zoned IPv6 hosts', () => {
    expect(ippPrinterUri({ host: '192.168.2.223' })).toBe('ipp://192.168.2.223/ipp/print');
    expect(ippPrinterUri({ host: 'fe80::1%3', port: 8631 })).toBe('ipp://[fe80::1%253]:8631/ipp/print');
  });

  it('maps paper names to PWG media', () => {
    expect(resolvePwgMedia('A4').keyword).toBe('iso_a4_210x297mm');
    expect(resolvePwgMedia('Letter (8.5 x 11 in)').keyword).toBe('na_letter_8.5x11in');
    expect(resolvePwgMedia('unknown').keyword).toBe('iso_a4_210x297mm');
  });

  it('reports only blocking printer states', () => {
    expect(describeBlockingState({ 'printer-state': [3], 'printer-state-reasons': ['none'] })).toBeNull();
    expect(describeBlockingState({ 'printer-state': [3], 'printer-state-reasons': ['media-empty-warning'] })).toBeNull();
    expect(describeBlockingState({ 'printer-state': [5], 'printer-state-reasons': ['media-empty-error'] })).toMatch(/Out of paper/);
    expect(describeBlockingState({ 'printer-state': [5], 'printer-state-reasons': ['media-jam'] })).toMatch(/jam/);
    expect(describeBlockingState({ 'printer-state': [5], 'printer-state-reasons': ['none'] })).toMatch(/stopped/);
  });
});
