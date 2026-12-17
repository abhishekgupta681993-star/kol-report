// npm test: the staff sign-in decision (step 2j-1).
import { test } from "node:test";
import assert from "node:assert/strict";
import { decideSignIn, type SignInFacts } from "../../lib/auth/decision";

const base: SignInFacts = {
  email: "staff.member@uplink.id", emailVerified: true, hd: "uplink.id",
  allowedDomains: ["uplink.id", "netlinkindonesia.com"], adminEmails: ["boss@uplink.id"], existing: null,
};
const d = (o: Partial<SignInFacts>) => decideSignIn({ ...base, ...o });

test("a company account signs in as staff", () => assert.deepEqual(d({}), { allow: true, role: "staff", email: "staff.member@uplink.id" }));
test("the second company domain works", () => assert.equal(d({ email: "a@netlinkindonesia.com", hd: "netlinkindonesia.com" }).allow, true));
test("capital letters and spaces in the address do not matter", () => assert.deepEqual(d({ email: " Staff.Member@UPLINK.id " }), { allow: true, role: "staff", email: "staff.member@uplink.id" }));
test("an address in ADMIN_EMAILS signs in as admin", () => assert.deepEqual(d({ email: "boss@uplink.id" }), { allow: true, role: "admin", email: "boss@uplink.id" }));
test("an admin made on the site stays admin", () => assert.deepEqual(d({ existing: { role: "admin", active: true } }), { allow: true, role: "admin", email: "staff.member@uplink.id" }));
test("a personal Gmail account is refused", () => assert.deepEqual(d({ email: "someone@gmail.com", hd: null }), { allow: false, reason: "not_company" }));
test("a company address without the company Workspace domain is refused", () => assert.deepEqual(d({ hd: null }), { allow: false, reason: "not_company" }));
test("a Workspace domain that is not the company's is refused", () => assert.deepEqual(d({ email: "x@other.com", hd: "other.com" }), { allow: false, reason: "not_company" }));
test("an unverified address is refused", () => assert.deepEqual(d({ emailVerified: false }), { allow: false, reason: "unverified" }));
test("no address is refused", () => assert.deepEqual(d({ email: null }), { allow: false, reason: "unverified" }));
test("a switched-off person is refused, even an admin", () => {
  assert.deepEqual(d({ existing: { role: "staff", active: false } }), { allow: false, reason: "switched_off" });
  assert.deepEqual(d({ email: "boss@uplink.id", existing: { role: "admin", active: false } }), { allow: false, reason: "switched_off" });
});
test("a brand team member is sent to the email code", () => assert.deepEqual(d({ email: "b@uplink.id", existing: { role: "brand", active: true } }), { allow: false, reason: "brand_uses_code" }));
test("with no company domains set, only ADMIN_EMAILS can sign in", () => {
  assert.equal(d({ allowedDomains: [] }).allow, false);
  assert.equal(d({ allowedDomains: [], email: "boss@uplink.id" }).allow, true);
  assert.equal(d({ allowedDomains: [], email: "boss@uplink.id", hd: null }).allow, false); // personal account: refused
});

test("an admin address with no company Workspace domain is refused (step 2j-4 review)", () => {
  assert.deepEqual(d({ email: "boss@uplink.id", hd: null }), { allow: false, reason: "not_company" });
  assert.deepEqual(d({ email: "boss@uplink.id" , hd: "uplink.id" }), { allow: true, role: "admin", email: "boss@uplink.id" });
});
