// Sends the daily reminder to one phone (Web Push: RFC 8291 encryption, RFC 8292 sender key). No dependencies.
// BOULIER_PUSH holds the code made by the app in Progress > Settings > Reminders. It stays in the repository's secrets.
import { createECDH, createPrivateKey, createCipheriv, hkdfSync, randomBytes, sign } from 'node:crypto';
import { pathToFileURL } from 'node:url';

const b64 = b => Buffer.from(b).toString('base64url'), raw = s => Buffer.from(s, 'base64url');

export function readCode(code) {
  const c = JSON.parse(raw(code.trim()).toString());
  if (c.v !== 1 || !/^https:\/\//.test(c.e) || !Array.isArray(c.t) || raw(c.p).length !== 65 || raw(c.k).length !== 65) throw new Error('bad code');
  return c;
}
export const localHour = (tz, now = new Date()) => +new Intl.DateTimeFormat('en-US', { timeZone: tz, hour: 'numeric', hourCycle: 'h23' }).format(now);

export function encrypt(text, phoneKey, auth) {
  const me = createECDH('prime256v1'), mine = me.generateKeys(), secret = me.computeSecret(phoneKey), salt = randomBytes(16);
  const ikm = Buffer.from(hkdfSync('sha256', secret, auth, Buffer.concat([Buffer.from('WebPush: info\0'), phoneKey, mine]), 32));
  const key = Buffer.from(hkdfSync('sha256', ikm, salt, 'Content-Encoding: aes128gcm\0', 16)), nonce = Buffer.from(hkdfSync('sha256', ikm, salt, 'Content-Encoding: nonce\0', 12));
  const c = createCipheriv('aes-128-gcm', key, nonce), size = Buffer.alloc(4); size.writeUInt32BE(4096);
  return Buffer.concat([salt, size, Buffer.from([65]), mine, c.update(Buffer.concat([Buffer.from(text), Buffer.from([2])])), c.final(), c.getAuthTag()]);
}
export function senderHeader(c, now = Date.now()) {
  const pub = raw(c.k), key = createPrivateKey({ format: 'jwk', key: { kty: 'EC', crv: 'P-256', x: b64(pub.subarray(1, 33)), y: b64(pub.subarray(33)), d: c.d } });
  const body = b64(JSON.stringify({ typ: 'JWT', alg: 'ES256' })) + '.' + b64(JSON.stringify({ aud: new URL(c.e).origin, exp: Math.floor(now / 1000) + 12 * 3600, sub: c.s }));
  return `vapid t=${body}.${b64(sign('sha256', Buffer.from(body), { key, dsaEncoding: 'ieee-p1363' }))}, k=${c.k}`;
}
export async function send(c, message) {
  const r = await fetch(c.e, { method: 'POST', headers: { TTL: '7200', Urgency: 'high', Topic: 'boulier', 'Content-Encoding': 'aes128gcm', 'Content-Type': 'application/octet-stream', Authorization: senderHeader(c) }, body: encrypt(JSON.stringify(message), raw(c.p), raw(c.a)) });
  if (!r.ok) throw new Error(r.status === 404 || r.status === 410 ? 'This phone no longer accepts reminders: make a new code in the app and replace the secret.' : `The push service answered ${r.status}: ${(await r.text()).slice(0, 200)}`);
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const code = process.env.BOULIER_PUSH, test = process.env.TEST === '1';
  if (!code) console.log('No BOULIER_PUSH secret yet: nothing to send.');
  else {
    let c; try { c = readCode(code); } catch { console.error('The BOULIER_PUSH secret is not a complete code. Copy it again from the app.'); process.exit(1); }
    if (!test && !c.t.includes(localHour(c.z))) console.log('Not a reminder hour.');
    else { await send(c, { test }); console.log('Reminder sent.'); }
  }
}
