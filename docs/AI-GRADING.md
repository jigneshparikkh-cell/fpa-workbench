# AI feedback for the commentary coach

The commentary coach has two graders behind one interface (`src/coach/grader.js`):

| Grader | Cost | Who gets it | Status |
|---|---|---|---|
| **Rubric check** | Free, runs in the browser | Everyone | Live now |
| **AI feedback** | A few cents or less per check, paid by you | Pro | Off until you connect a grading service |

The rubric check looks for the six pieces of a good comment (size, direction, cause,
timing vs permanent, what happens next, length). It can't judge whether the reasoning
is *right*, for example a learner who calls a permanent loss "timing". AI feedback can.

## Why it needs a server

The AI call needs an API key. A key in the website's JavaScript would be public, and
anyone could run up your bill. So the site calls **your** small grading service, and only
that service holds the key. That is why this waits for hosting.

## To switch it on

1. Deploy a grading service (the example below runs on any Node serverless host).
2. Store your Anthropic API key there as `ANTHROPIC_API_KEY`. Never put it in the site.
3. Set `VITE_COACH_API_URL` to the service's URL when you build the site.
4. Before selling: have the service check the buyer's Pro licence, and rate-limit per user.
   Without that, anyone who finds the URL can use your key.

## Contract

The site sends `POST` with JSON:

```json
{
  "scenario": {"line": "Services revenue", "period": "December 2026", "kind": "Revenue",
               "budget": 75000, "actual": 58000, "facts": ["…", "…"]},
  "answer": "Services revenue was $17k below budget …",
  "rubric": [{"id": "number", "label": "States the size", "description": "…"}, "…"]
}
```

It expects:

```json
{
  "criteria": [{"id": "number", "met": true, "feedback": "One sentence."}, "…"],
  "summary": "One or two sentences of overall feedback."
}
```

Any other answer shape, or an error status, makes the page fall back to the rubric check
and say so.

## Example service (TypeScript, Anthropic SDK)

```ts
// npm install @anthropic-ai/sdk zod
import Anthropic from "@anthropic-ai/sdk";
import { z } from "zod";
import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod";

const client = new Anthropic(); // reads ANTHROPIC_API_KEY from the server's environment

const Grade = z.object({
  criteria: z.array(z.object({ id: z.string(), met: z.boolean(), feedback: z.string() })),
  summary: z.string(),
});

export async function grade(body: { scenario: unknown; answer: string; rubric: unknown }) {
  // TODO before launch: check the caller's Pro licence and rate-limit here.
  const response = await client.messages.parse({
    model: "claude-opus-5-5",
    max_tokens: 2000,
    output_config: { effort: "low", format: zodOutputFormat(Grade) },
    system:
      "You review FP&A variance commentary written by a learner. Judge each rubric criterion " +
      "strictly against the scenario facts: a cause that contradicts the facts, or a variance " +
      "called timing when the facts say it is permanent, does not meet the criterion. " +
      "Feedback is one short, specific sentence per criterion, addressed to the learner.",
    messages: [{ role: "user", content: JSON.stringify(body) }],
  });
  if (response.stop_reason === "refusal" || !response.parsed_output) {
    throw new Error("No grade returned");
  }
  return response.parsed_output; // { criteria, summary }
}
```

Notes:

- **Model and cost.** The example uses `claude-opus-5-5` at low effort. Each check is a
  short prompt and a short answer. A cheaper model would cut the cost per check, but
  test its grades against the model answers in `src/content/coach.js` first.
- **Refusals.** The code checks `stop_reason` before reading the result. The site's
  fallback covers any error.
- **Privacy.** Learners' text goes to the grading service and the model provider. Say so
  in the privacy policy before launch.
