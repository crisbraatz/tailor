# Threat modeling (STRIDE)

Lightweight, during the feature interview, when the feature touches sensitive data, money or
authentication. Background: [OWASP Threat Modeling Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Threat_Modeling_Cheat_Sheet.html).

1. **What are we building?** Draw the data flow in words: who sends what, through which components, where it is stored.
2. **What can go wrong?** Walk STRIDE over each flow:

| Threat | Question (layperson wording in parentheses) |
|---|---|
| Spoofing | Can someone pretend to be another user or system? (Can someone log in as someone else?) |
| Tampering | Can data be changed in transit or at rest? (Can someone change a price or an order?) |
| Repudiation | Can someone deny an action we cannot prove? (Do we keep a record of who did what?) |
| Information disclosure | Can data leak to the wrong person? (Could a customer see another customer's data?) |
| Denial of service | Can someone make it unavailable? (What if someone floods it with requests?) |
| Elevation of privilege | Can a user gain powers they should not have? (Can a customer do what only an admin can?) |

3. **What will we do about it?** One mitigation per relevant threat, each becoming an acceptance criterion with a test.
4. **Did we do a good job?** Check every mitigation in the review step.

Record the result in `features/<slug>.md` under "Threats and mitigations".
