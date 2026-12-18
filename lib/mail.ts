// Sends one plain-text email through the Google Workspace SMTP relay (guide E4: smtp-relay.gmail.com, port 587,
// STARTTLS, allowed by the VPS's IP, no password). Written on Node's own net and tls modules so the site carries no
// mail library (step 4c-2: the usual one had open security advisories). Used only for brand sign-in codes.
// Settings: SMTP_HOST, SMTP_FROM, optional SMTP_PORT (587) and SMTP_HELO (the host of AUTH_URL).
import net from "node:net";
import tls from "node:tls";
import { randomUUID } from "node:crypto";
import { cleanEmail } from "./auth/brand-code";
import { testModeOn } from "../auth.config";

const TIMEOUT_MS = 15_000;

type Conn = { send: (line: string) => void; reply: () => Promise<{ code: number; text: string }>; sock: net.Socket };

function wrap(sock: net.Socket): Conn {
  let buf = "";
  const waiting: ((l: string) => void)[] = [];
  const lines: string[] = [];
  const onData = (d: Buffer) => {
    buf += d.toString("utf8");
    let i;
    while ((i = buf.indexOf("\r\n")) >= 0) {
      const l = buf.slice(0, i);
      buf = buf.slice(i + 2);
      const w = waiting.shift();
      if (w) w(l); else lines.push(l);
    }
  };
  sock.on("data", onData);
  const nextLine = () => new Promise<string>((res, rej) => {
    const l = lines.shift();
    if (l !== undefined) return res(l);
    const t = setTimeout(() => rej(new Error("the mail relay did not answer in time")), TIMEOUT_MS);
    waiting.push((x) => { clearTimeout(t); res(x); });
  });
  return {
    sock,
    send: (line) => { sock.write(line + "\r\n"); },
    reply: async () => {
      const parts: string[] = [];
      for (;;) {
        const l = await nextLine();
        parts.push(l.slice(4));
        if (!/^\d{3}-/.test(l)) return { code: Number(l.slice(0, 3)), text: parts.join(" ") };
      }
    },
  };
}

async function expect(c: Conn, want: number, step: string) {
  const r = await c.reply();
  if (r.code !== want) throw new Error(`the mail relay refused at ${step} (${r.code})`);
  return r;
}

function connect(host: string, port: number, secure: boolean, ca?: string): Promise<net.Socket> {
  return new Promise((res, rej) => {
    const s = secure ? tls.connect({ host, port, servername: host, ca }) : net.connect({ host, port });
    s.setTimeout(TIMEOUT_MS, () => s.destroy(new Error("the mail relay did not answer in time")));
    s.once(secure ? "secureConnect" : "connect", () => res(s));
    s.once("error", rej);
  });
}

function upgrade(sock: net.Socket, host: string, ca?: string): Promise<tls.TLSSocket> {
  return new Promise((res, rej) => {
    sock.removeAllListeners("data");
    const t = tls.connect({ socket: sock, servername: host, ca }, () => res(t));
    t.once("error", rej);
  });
}

/** For the unit test only: a local relay with its own test certificate. The site always uses the settings file. */
export type MailTestOptions = { host: string; port: number; from: string; ca: string };

/** Sends `text` to one address. Throws with a reason that names no address and no code. */
export async function sendMail(toIn: string, subject: string, text: string, t?: MailTestOptions): Promise<void> {
  const to = cleanEmail(toIn);
  if (!to) throw new Error("not a valid address");
  if (/[\r\n]/.test(subject) || /[^\x20-\x7e]/.test(subject)) throw new Error("the subject must be one line of plain text");
  const host = t?.host ?? process.env.SMTP_HOST ?? "";
  const from = cleanEmail(t?.from ?? process.env.SMTP_FROM);
  if (!host) {
    if (testModeOn()) {
      // Local tests only: no relay, so the mail is written to the server's own output.
      console.log(`[test mail] to ${to}: ${subject}\n${text}`);
      return;
    }
    throw new Error("SMTP_HOST is not set in the settings file");
  }
  if (!from) throw new Error("SMTP_FROM is not set in the settings file");
  const port = t?.port ?? Number(process.env.SMTP_PORT || 587);
  let helo = process.env.SMTP_HELO || "";
  if (!helo) try { helo = new URL(process.env.AUTH_URL ?? "").hostname; } catch { helo = ""; }
  if (!/^[a-z0-9.-]+$/i.test(helo)) helo = "localhost";

  let sock = await connect(host, port, port === 465, t?.ca);
  try {
    let c = wrap(sock);
    await expect(c, 220, "greeting");
    c.send(`EHLO ${helo}`);
    const ehlo = await expect(c, 250, "EHLO");
    if (port !== 465) {
      if (!/STARTTLS/i.test(ehlo.text)) throw new Error("the mail relay does not offer TLS");
      c.send("STARTTLS");
      await expect(c, 220, "STARTTLS");
      sock = await upgrade(sock, host, t?.ca);
      c = wrap(sock);
      c.send(`EHLO ${helo}`);
      await expect(c, 250, "EHLO after TLS");
    }
    c.send(`MAIL FROM:<${from}>`);
    await expect(c, 250, "MAIL FROM");
    c.send(`RCPT TO:<${to}>`);
    await expect(c, 250, "RCPT TO");
    c.send("DATA");
    await expect(c, 354, "DATA");
    const body = text.split(/\r?\n/).map((l) => (l.startsWith(".") ? "." + l : l)).join("\r\n");
    const msg = [
      `From: KOL Reporting <${from}>`, `To: <${to}>`, `Subject: ${subject}`, `Date: ${new Date().toUTCString()}`,
      `Message-ID: <${randomUUID()}@${from.split("@")[1]}>`, "MIME-Version: 1.0",
      "Content-Type: text/plain; charset=utf-8", "Content-Transfer-Encoding: 8bit", "Auto-Submitted: auto-generated",
      "", body, ".",
    ].join("\r\n");
    c.send(msg);
    await expect(c, 250, "end of message");
    c.send("QUIT");
  } finally {
    sock.end();
  }
}
