# Plan

## Version 1
One flow (new enquiry) with a timed, linear engine.

## Version 2
- Four flows of rising complexity, so more clients see something like their own business.
- A new visual identity that does not use the company website's colours, fonts, background or logo.
- Engine generalised: nodes run when their incoming steps finish, which gives branching, parallel work and
  merges. Approval pauses the run; retry is a step property.
- Flow content is data in `src/data/flows`; components are shared by all flows.
- Camera follow keeps large flows readable.
- Target: every scenario under 30 s on Normal and 12 s on Fast (tested).
