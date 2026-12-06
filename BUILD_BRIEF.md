# Build brief — CONCIERGE

## Design hypothesis
Conversation can progressively assemble a product discovery workspace, reducing the friction of preparing a sales enquiry. This is a hypothesis, not a measured conversion improvement.

## Persona and scenario
A warehouse buyer exploring storage equipment. Example: “I need storage for a 10,000 sq ft warehouse and prefer used equipment.” This is synthetic demo input, not a real customer record.

## Experience
Desktop: compact navigation or project rail, central discovery workspace, persistent conversation panel. Mobile: single-column workspace with accessible chat toggle. Use a small number of genuinely functional controls; omit dead navigation.

Flow: enter requirements → assistant asks one useful follow-up → structured project brief updates → illustrative equipment categories appear → user edits requirements → preview a draft enquiry. Ask for missing details, never silently assume. No contact gate before answers. No real submission.

## Data and architecture
Keep UI, conversation adapter and sample knowledge separate. Typed state: messages, requirements (warehouse area, storage type, pallet dimensions/weight if provided, new/used preference, timeline, location), category cards, enquiry draft. Use null for unknown values. Validate structured responses before applying them. If using an approved live model, ground answers in supplied source material and show source references; do not allow the model to execute arbitrary UI or code. Keep a local simulated path for reliable demos.

## Art direction
Industrial precision, restrained Swiss-inspired grid, graphite/warm white with one accent, readable technical typography, generous whitespace. Signature moment: requirement extraction visibly updates the workspace using short, interruptible motion. Avoid ornamental animation and generic dashboard clutter.

## Commercial adaptation (later, not today's scope)
After final qualification and approval, use verified permitted public prospect content, five tested buyer questions and a private clearly labelled website sandbox. Reuse conversation and enquiry components rather than forcing the prospect to adopt the dashboard. Validate traffic, lead economics and willingness to pay with the owner. Agree pilot terms before live deployment.

## Definition of done
One coherent journey, responsive layout, editable requirements, honest demo labeling, draft enquiry, no invented product specifications, no real submissions, tests and a short recorded walkthrough if the founder chooses.
