# Interview protocol

## Rules

1. **Exactly one question per message.** The message ends with that single question and nothing else
   is asked in it: no numbered lists of questions, no "and also…", no "a few quick questions". This holds
   even when several points are pending and even when the tool makes asking feel slow. Wait for the
   answer before the next question. One question asks about one thing: "What is the goal, who uses it and
   are there restrictions?" is three questions, so ask them one at a time.
2. **Language**: detect the user's language from their messages (or the system locale if they have not
   written yet) and talk in it. Never store the language as a setting. Everything written to disk is
   en-US, except the user's answers quoted verbatim in the local, never-committed `session/interview.md`.
3. **Profile**: `.tailor/state.json` stores `profile` (`layperson` or `professional`). Before it exists,
   the first question of `tailor-new-project` and `tailor-adopt-project` asks it.
   - Layperson: plain words, no Git/DevOps or technical jargon, explain consequences in everyday
     business terms, help the user understand what each choice means, and offer a recommendation.
   - Professional: precise technical terms, trade-offs, alternatives and versions.
4. **Offer a recommendation** whenever there are options, the very first question included: list 2–4
   choices, recommended first and marked, each with a one-line consequence. The user may always answer in
   their own words.
5. **Checkpoint after every answer**: append the question and the answer to `.tailor/session/interview.md`
   and update `.tailor/session/checkpoint.json` (see [resume.md](resume.md)) before asking the next question.
6. **Stop criterion, not a questionnaire**: each command defines the minimum it needs. When you have it,
   stop asking. Businesses change; capture the goal with a balanced level of detail, never every feature.
7. **Confirm the summary**: end every interview with a short summary of the decisions and ask for one
   confirmation. Only then plan.
8. **Never invent answers.** If an answer is ambiguous, ask a follow-up about that point only.
9. **Mandatory questions are never skipped.** A question a command marks as *always asked* is asked even
   when the answer seems obvious from earlier answers; offer the inferred answer as the recommendation.
10. **Speak in outcomes, never narrate files.** During interviews and recommendations, talk about what
    the user gets or decides (for example "a short protection guide for your repository" or "saving
    changes through review requests"), not which internal or documentation files Tailor will create or
    edit. Point to generated guides only in the final message after saving.

## "You decide" answers

When the user authorizes Tailor to suggest (technologies, architecture), still decide **one item per
message**: state the recommendation, why it fits the business and volume, and the main alternative, then
ask for approval. Approval of one item never extends to the next.

## Recording

`interview.md` format:

```markdown
## Q3 — Expected volume
**Asked:** How many people do you expect to use it in the first year?
**Answer (verbatim):** Uns 2 mil clientes, talvez 50 pedidos por dia.
**Recorded as:** volume.users=2000, volume.ordersPerDay=50
```
