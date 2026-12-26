# Automeva Flow AI

An interactive sales demo with four business workflows, each more complex than the one before.

| Level | Flow | Fictional business | Shows | Steps |
|---|---|---|---|---|
| 1 | New Enquiry Automation | Northstar Home Services | A straight line of actions | 7 |
| 2 | Buyer Lead Qualification | Harbor & Key Realty | Scoring and two different paths | 9 |
| 3 | Client Onboarding | Brightpath Studio | Four jobs at once, then human approval | 11 |
| 4 | Order to Delivery | Meridian Supply Co. | Parallel checks, payment retry, approval, parallel dispatch | 15 |

**Everything is simulated in the browser.** No email, message, payment or CRM call is made. No login, API key or database.

## Run it
Needs Node 20.19 or newer.

```bash
npm install
npm run dev                  # http://localhost:3000
npm run build && npm start   # for client meetings
```

`npm install` needs internet once. After that the app runs offline.

## Commands
`npm run typecheck`, `npm run lint`, `npm test`, `npm run build`, or `npm run check` for all four.

## Architecture
```
src/
  types/            Flow, Node, Step and run state
  data/flows/       the four workflows (content only)
  services/         enquiry validation (Zod) and email text
  features/demo/    graph helpers, runner (timers), Zustand store
  components/       layout, demo-controls, workflow, execution, activity-log, details-panel, sections, ui
tests/              engine tests
```
The runner starts a node once every incoming step has finished, so branches, parallel jobs and merges come from
the graph itself. Approval pauses the run until a person clicks **Approve**.

## Adding or changing a flow
Each file in `src/data/flows` holds nodes (with grid positions), edges and scenarios. A node left out of a
scenario's `steps` is shown dimmed as not used. To add a flow, copy one and list it in `index.ts`.
The canvas follows the running step when a flow has more than 8 nodes.

## Limitations
- No real integrations. Businesses, people, scores and prices are invented.
- Nothing is saved, and scheduled reminders never fire.
- Scoring and risk results are fixed sample values, not a model.
- Below 1024 px the canvas is a vertical list without pan and zoom.
# automeva-automation-demo
