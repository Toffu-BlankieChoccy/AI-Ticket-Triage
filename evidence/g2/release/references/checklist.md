# validateTicket case matrix

Source: `src/schema.js`, function `validateTicket`. Check against the current
implementation and requirements before using these expectations.
Start from a valid ticket and vary one field at a time. Look for equivalent
assertions across the tests before reporting a gap.

| Check | Accept and return the ticket | Reject by throwing |
| --- | --- | --- |
| Input shape | Plain ticket object | null, array, string |
| Keys | Exactly title, priority, team, reproduction_steps | Missing key, extra key, or a renamed key with the same key count |
| Title | Nonblank strings of length 1 and 120 | Empty, whitespace only, number, length 121 |
| Priority | P0, P1, P2, unknown | P9, lowercase p1, null |
| Team | billing, auth, ui, other, unknown | admin, uppercase UI, null |
| Steps container | null or an array of 1 to 20 valid strings | Empty array, 21 entries, single string |
| Individual step | Nonblank string of length 1 or 500 | Whitespace only, non-string, length 501, including a bad entry after a valid one |

Use ASCII for exact length boundaries. Check the relevant error message when
several branches could throw. A passing negative test should exercise the intended rule.
