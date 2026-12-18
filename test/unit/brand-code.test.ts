// npm test: brand sign-in codes and the mail that carries them (step 4c-2). Invented addresses only.
import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import net from "node:net";
import tls from "node:tls";
import {
  CODE_MINUTES, MAX_SENDS, MAX_TRIES, checkCode, cleanCode, cleanEmail, codeMail, hashCode, maySend, newCode, type CodeRow,
} from "../../lib/auth/brand-code";
import { sendMail } from "../../lib/mail";

const SECRET = "test-secret-not-real";
const now = new Date("2027-01-14T03:00:00Z");
const row = (o: Partial<CodeRow> = {}): CodeRow => ({
  code_hash: hashCode(SECRET, "buyer@brand-demo.test", "042917"), expires_at: new Date(now.getTime() + 60_000),
  attempts: 0, used_at: null, ...o,
});
const typed = (c: string) => hashCode(SECRET, "buyer@brand-demo.test", c);

test("codes are six digits, leading zeros kept", () => {
  for (let i = 0; i < 200; i++) assert.match(newCode(), /^\d{6}$/);
});
test("a typed code may carry spaces; anything but six digits is refused", () => {
  assert.equal(cleanCode(" 042 917 "), "042917");
  assert.equal(cleanCode("42917"), null);
  assert.equal(cleanCode("04291a"), null);
});
test("addresses are cleaned, and an address with a line break is refused", () => {
  assert.equal(cleanEmail(" Buyer@Brand-Demo.TEST "), "buyer@brand-demo.test");
  assert.equal(cleanEmail("buyer@brand-demo.test\r\nRCPT TO:<x@y.test>"), null);
  assert.equal(cleanEmail("not an address"), null);
});
test("the stored hash depends on the secret, the address and the code", () => {
  assert.notEqual(typed("042917"), hashCode("other", "buyer@brand-demo.test", "042917"));
  assert.notEqual(typed("042917"), hashCode(SECRET, "other@brand-demo.test", "042917"));
  assert.throws(() => hashCode("", "a@b.test", "000000"));
});
test("the right code within the time works", () => assert.equal(checkCode(row(), typed("042917"), now), "ok"));
test("a wrong code is wrong", () => assert.equal(checkCode(row(), typed("042918"), now), "wrong"));
test("no code sent", () => assert.equal(checkCode(null, typed("042917"), now), "none"));
test("a used code does not work again", () => assert.equal(checkCode(row({ used_at: now }), typed("042917"), now), "used"));
test(`a code is dead after ${CODE_MINUTES} minutes`, () => assert.equal(checkCode(row({ expires_at: now }), typed("042917"), now), "expired"));
test(`after ${MAX_TRIES} wrong tries even the right code is refused`, () =>
  assert.equal(checkCode(row({ attempts: MAX_TRIES }), typed("042917"), now), "too_many"));
test(`at most ${MAX_SENDS} codes per address in the window`, () => {
  assert.equal(maySend(MAX_SENDS - 1), true);
  assert.equal(maySend(MAX_SENDS), false);
});
test("the mail holds the code and no link", () => {
  const m = codeMail("042917");
  assert.match(m.text, /042917/);
  assert.doesNotMatch(m.text, /https?:/);
  assert.doesNotMatch(m.subject, /\d/);
});

test("the mail goes through a relay with STARTTLS, one message to one address", async (t) => {
  let dir = "";
  try {
    dir = mkdtempSync(join(tmpdir(), "kol-mail-"));
    execFileSync("openssl", ["req", "-x509", "-newkey", "rsa:2048", "-nodes", "-days", "1", "-subj", "/CN=localhost",
      "-addext", "subjectAltName=DNS:localhost", "-keyout", join(dir, "k.pem"), "-out", join(dir, "c.pem")], { stdio: "ignore" });
  } catch {
    t.skip("openssl is not installed here");
    return;
  }
  const key = readFileSync(join(dir, "k.pem")), cert = readFileSync(join(dir, "c.pem"));
  const seen: string[] = [];
  let tlsUsed = false;
  const server = net.createServer((plain) => {
    let s: net.Socket = plain, buf = "", inData = false;
    const say = (l: string) => s.write(l + "\r\n");
    const onLine = (l: string) => {
      if (inData) { if (l === ".") { inData = false; say("250 queued"); } else seen.push(l); return; }
      seen.push(l);
      if (/^EHLO/.test(l)) s.write(tlsUsed ? "250-localhost\r\n250 OK\r\n" : "250-localhost\r\n250 STARTTLS\r\n");
      else if (l === "STARTTLS") {
        say("220 go ahead");
        plain.removeAllListeners("data");
        const ts = new tls.TLSSocket(plain, { isServer: true, key, cert });
        tlsUsed = true; s = ts; buf = "";
        ts.on("data", feed);
      } else if (/^(MAIL FROM|RCPT TO)/.test(l)) say("250 OK");
      else if (l === "DATA") { inData = true; say("354 go"); }
      else if (l === "QUIT") { say("221 bye"); s.end(); }
    };
    const feed = (d: Buffer) => { buf += d.toString(); let i; while ((i = buf.indexOf("\r\n")) >= 0) { const l = buf.slice(0, i); buf = buf.slice(i + 2); onLine(l); } };
    plain.on("data", feed);
    say("220 localhost test relay");
  });
  await new Promise<void>((r) => server.listen(0, "127.0.0.1", () => r()));
  const port = (server.address() as net.AddressInfo).port;
  try {
    const m = codeMail("042917");
    await sendMail("buyer@brand-demo.test", m.subject, m.text, { host: "localhost", port, from: "no-reply@demo-company.test", ca: cert.toString() });
    assert.equal(tlsUsed, true);
    assert.ok(seen.includes("MAIL FROM:<no-reply@demo-company.test>"));
    assert.ok(seen.includes("RCPT TO:<buyer@brand-demo.test>"));
    assert.equal(seen.filter((l) => l.startsWith("RCPT TO")).length, 1);
    assert.ok(seen.some((l) => l.includes("042917")));
    await assert.rejects(sendMail("buyer@brand-demo.test\r\nRCPT TO:<x@y.test>", m.subject, m.text, { host: "localhost", port, from: "no-reply@demo-company.test", ca: cert.toString() }));
  } finally {
    server.close();
    rmSync(dir, { recursive: true, force: true });
  }
});
