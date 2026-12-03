# Deniable™ by PolicyPal AI

**Live site: [deniable-pink.vercel.app](https://deniable-pink.vercel.app/)**

A satirical AI claims-resolution portal: "Claims resolution at the speed of *no*." You file a first notice of loss, watch Agentic Exclusion Discovery™ read all 847 pages of your policy, and receive a formal denial letter with policy citations, your own statement annotated against you, and a deductible that exceeds your loss by exactly $500. You can appeal (reviewed by the same AI, in a larger font), appeal again (a committee of three copies of the same AI), and finally ask to speak to a human. The hold queue moves in the wrong direction.

It's the claims department of the same fictional company behind [ReplaceableScore™](https://github.com/aegbertjr/replaceablescore).

PolicyPal AI is not a real insurance company. No claims are filed, denied, or paid. This is satire. Don't be an idiot.

## How it works

Every denial is built from your answers:

| Input                 | What it triggers                                                                 |
|-----------------------|----------------------------------------------------------------------------------|
| Loss type             | Peril-specific exclusions (water that was wet, Act of God, gravity, Driving)     |
| When it happened      | Premature notice or late notice (there is no on-time option)                     |
| Your narrative        | Keyword exclusions, highlighted in your statement with their section numbers     |
| Mitigation            | Unauthorized repairs *or* failure to mitigate (both answers lose)                |
| Photos                | Too well lit, insufficient, none, or Betamax only                                |
| Amount                | Deductible = amount + $500                                                       |

After the denial: two appeal rounds, a hold queue, and a satisfaction survey that rounds every rating up to 5 stars.

## Deployment

This site is deployed on **[Vercel](https://vercel.com)** at [deniable-pink.vercel.app](https://deniable-pink.vercel.app/).

- Vercel is connected to this GitHub repo through the Vercel GitHub App.
- Every push to `main` triggers a production deploy.
- There's no build step: Vercel serves `index.html`, `style.css`, and `app.js` as static files.

## Project structure

| File         | What it does                                                                 |
|--------------|------------------------------------------------------------------------------|
| `index.html` | All seven screens (landing, claim wizard, adjudication, letter, appeal, hold, closed) |
| `app.js`     | Loss types, exclusion pools, keyword rules, appeal rounds, hold queue, screen transitions |
| `style.css`  | Styling, including the rubber stamp                                          |

To add an exclusion, add an entry to `LOSS_TYPES[...].reasons` or a regex rule to `KEYWORDS` in `app.js`.

## Running locally

No dependencies. Open `index.html` in a browser, or serve the folder:

```sh
npx serve .
```
