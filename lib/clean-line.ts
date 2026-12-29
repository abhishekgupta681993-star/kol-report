// What staff may read of a job's own words (T-16; spec G8). A job's detail line and the reason of a failure can carry
// the text of an error, and an error can name a server, a login or a key. Each is masked before it reaches a screen, so
// lines stored before this rule are covered too. Content codes, dates, counts, versions and ids stay as they are.
const MASKS: [RegExp, string][] = [
  [/\b[a-z][a-z0-9+.-]*:\/\/\S+/gi, "<address>"],
  [/[\w.+-]+@[\w-]+(?:\.[\w-]+)+/g, "<email>"],
  [/\bBearer\s+\S+/gi, "<key>"],
  [/\b((?:[\w-]*(?:password|passwd|pwd|token|secret|api[_-]?key|private_key))|key)(\s*[=:]\s*)\S+/gi, "$1$2<key>"],
  [/\b(?:apify_api_|sk-|ghp_|AIza|eyJ)[\w.-]{8,}/g, "<key>"],
  [/\b(ENOTFOUND|EAI_AGAIN|ECONNREFUSED|ECONNRESET|ETIMEDOUT|EHOSTUNREACH|ENETUNREACH)\s+[^\s,;)]+/g, "$1 <address>"],
  [/\b(user|role|login)\s+"[^"]*"/gi, "$1 <login>"],
  [/(^|[\s'"(])\/(?:etc|srv|home|root|var|opt|usr|tmp)\/[^\s'",;)]*/g, "$1<path>"],
  [/\b\d{1,3}(?:\.\d{1,3}){3}(?::\d+)?\b/g, "<address>"],
  [/\b(?:[0-9a-f]{0,4}:){3,7}[0-9a-f]{0,4}\b/gi, "<address>"],
  [/\blocalhost(?::\d+)?\b/gi, "<address>"],
  [/\b(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+[a-z]{2,}(?::\d+)?\b/gi, "<address>"],
  [/[A-Za-z0-9_+/=-]{40,}/g, "<key>"],
];

export function cleanLine(text: string): string {
  return MASKS.reduce((t, [re, to]) => t.replace(re, to), text);
}
