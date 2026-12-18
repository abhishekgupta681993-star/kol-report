# Checks on the test copy: the 4a-1 walk and the 4c-3 brand wall

Version 0.1, 18 December 2026. For Abhishek, on https://kolreport-test.uplink.id after Ian's 17:00 build (step 3-3).
Demo data only: the invented test campaign MP-2701-901. Neither script writes anything; both only read pages.
The build manager cannot sign in on the test copy (Google for staff, an emailed code for brand members), so each check
is a script you paste into your own signed-in browser. Never paste a sign-in code or a password into a chat.

## Step 4a-1 (18:30, guide M2): walk the six levels

1. Sign in on the test copy as staff, with Google.
2. Open `test/screens/walk-test-copy.js` on GitHub (Netlink-IT-Team/kol-report, main), press **Raw**, select all and copy.
3. On the test copy, press F12 (on a Mac Cmd+Option+J) and open **Console**. If Chrome asks, type `allow pasting`.
4. Paste and press Enter. It opens the 112 pages out of sight, one by one (about 3 to 5 minutes), and shows
   "112 of 112". Keep the tab open until it says Done.
5. It downloads `screens-test-copy.json`. Send that file to the build manager, who checks it against the known totals
   (`python3 test/screens/check-screens.py screens-test-copy.json`). Pass: "1084 figures checked, 0 differ".

If it stops with "the page could not be read", you were signed out: sign in again and paste again.

## Step 4c-3 (20:00, guides I5 and G8): try to get past the brand wall

You need one address you control that is **not** a company address (not uplink.id or netlink), so it signs in as a
brand member, plus a private (incognito) window. The script is `test/brand-wall/wall-check.js` (copy it by **Raw**, as
above). Each round ends with a line "Round ...: N of N pass". Any FAIL: copy the table to the build manager.

| # | Where | Do | Expect |
|---|---|---|---|
| 1 | Normal window, staff, Brand team access | Add a brand team member: your test address, brand Demo Biscuit. Make MP-2701-901 visible. Check Demo Client's costs are **hidden**: its button must read "Show costs" (the button names what a click would do); do not click it | Each change shows a green line |
| 2 | Private window | Sign in with "Send me a code" and the code from your inbox | The dashboard opens, no Needs attention, no run strip |
| 3 | Private window, Console | Paste the script, type `visible` | All pass |
| 4 | Staff window | Transparent clients: Demo Client, Show costs | Green line |
| 5 | Private window | Reload, paste again, type `transparent` | All pass (costs now shown) |
| 6 | Staff window | Demo Client: Hide costs. MP-2701-901: Hide | Green lines |
| 7 | Private window | Reload, paste again, type `hidden` | All pass (no campaign) |
| 8 | Staff window | Brand team: your test address, Switch off | Green line |
| 9 | Private window | Reload | Sent to the sign-in page |
| 10 | Private window, sign-in page | "Send me a code" for an address not on the list | The same "code sent" page (it never says who is listed); no mail arrives |
| 11 | Private window | Switch the test address on again (staff window), ask for a code, type a wrong code 5 times, then the right one | The right code is refused after 5 wrong tries |
| 12 | Private window | Ask for a 4th code within 15 minutes | "Three codes have gone to this address in the last 15 minutes" |
| 13 | Staff window | Undo: switch the test address off, MP-2701-901 hidden, Demo Client costs hidden | As at the start |

What the script checks, on every level from all clients down to one piece, by reading the page and the data sent with
it (not only what the screen shows): no Needs attention, run strip, How it works link, admin links or trace of a piece;
no money, cost heading or cost figure unless the client is transparent; How it works and both admin pages send a brand
member home, also by the request the site's own links make; another client, another brand or a campaign that is not
visible shows nothing; the health check holds no campaign data.

Tested on the local copy on 18 December 2026: the three rounds pass (73, 59 and 52 checks); the same script fails when
the wall is open (a transparent client in the visible round: 20 FAIL; a visible campaign in the hidden round: 7 FAIL;
pasted by staff: 57 FAIL), so a pass means the wall held.
