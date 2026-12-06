# RACK — Experience Design Specification

## Experience vision

Transform a traditional industrial equipment supplier landing page into an intelligent, conversational and spatial product discovery experience.

The experience must progressively evolve within the landing page hero rather than immediately presenting a conventional dashboard.

## Emotional design framework

Apply the three levels of emotional design:

- Visceral: create desire through premium visual craft, cinematic spatial visualization and ambient AI presence.
- Behavioral: create ease through conversational guidance, immediate feedback, meaningful visual updates and reversible decisions.
- Reflective: create confidence through a tangible, understandable project summary that the customer can own and share.

Target emotional journey:

Uncertainty → Curiosity → Understanding → Control → Confidence → Action.

## Primary persona

A warehouse owner, operations manager or procurement specialist who understands their business requirements but may not understand technical storage equipment specifications.

This persona is a hypothesis pending customer validation.

## Hero architecture

Create a single adaptive hero workspace containing three persistent zones:

1. Context panel: headline, value proposition, requirements, comparisons and primary CTA.
2. Visual workspace: Three.js warehouse, equipment configurations, contextual charts and project visualization.
3. AI composer: SmoothUI Siri Orb, conversational input, suggested prompts and contextual responses.

Use approximately 40/60 proportions between contextual content and visualization on desktop. Adapt the layout for mobile.

The workspace should progressively reveal complexity. Do not display a full analytics dashboard on initial arrival.

## Journey storyboard

### Scene 01 — Arrival

Emotion: curiosity.

Headline: Your warehouse. Reimagined.

Supporting copy: Find the right storage equipment for your space, budget and business.

Primary CTA: Plan my warehouse.

Secondary CTA: Explore an example.

Visual: cinematic interactive warehouse preview.

AI state: ambient idle.

Do not request contact details.

### Scene 02 — Engagement

Emotion: reassurance.

Activate the conversational composer and invite the customer to describe their requirements.

Provide suggested starting prompts.

Ask one question at a time and allow uncertain answers.

Visual: simplify the warehouse into a neutral planning canvas.

Primary action: describe requirements.

### Scene 03 — Understanding

Emotion: recognition.

Extract structured project requirements from the conversation.

Display editable requirement chips.

Reflect back what the AI understands and identify missing information.

Visual: warehouse boundaries and illustrative spatial zones.

Primary CTA: Explore storage options.

Secondary CTA: Edit requirements.

### Scene 04 — Discovery

Emotion: delight.

Generate two predefined illustrative storage scenarios using procedural Three.js geometry.

Synchronize equipment cards, requirements and the visual workspace.

Explain practical tradeoffs between scenarios.

Primary CTA: Compare options.

Secondary CTA: Change requirements.

### Scene 05 — Refinement

Emotion: control.

Allow customers to explore alternative equipment and budget scenarios.

Introduce Mono Charts or Dither Charts contextually.

Animate changes in costs, selections and spatial configurations.

Explain what changed and why.

Support undo and reversible decisions.

Primary CTA: Review my project.

### Scene 06 — Conversion

Emotion: confidence and accomplishment.

Assemble a structured project brief with visual preview, equipment preferences, requirements, illustrative costs and outstanding questions.

Allow the customer to review and edit the brief.

Request contact details only when the customer chooses to proceed.

Primary CTA: Request a personalized quote.

Secondary CTA: Keep exploring.

For this prototype, simulate submission without transmitting data.

## CTA principles

Use one dominant primary CTA at each stage.

Communicate customer outcomes rather than AI capabilities.

Avoid competing calls to action, premature lead forms and unnecessary registration.

Keep the current project context when moving between stages.

## Art direction

Industrial precision meets ambient intelligence.

Use deep graphite backgrounds, neutral surfaces, fine borders, Swiss-inspired typography, monospace technical numerals and restrained monochromatic charts.

Use the colorful Siri Orb as the visual representation of intelligence.

The warehouse visualization should feel like a premium architectural model rather than a video game.

## Motion principles

Motion must communicate causality, hierarchy and continuity.

Prioritize:

- Cinematic initial reveal.
- AI idle, listening, thinking and responding states.
- Progressive requirements extraction.
- Procedural rack assembly.
- Scenario transitions.
- Animated chart updates.
- Project summary assembly.

Use GSAP where appropriate and React Three Fiber for scene behavior.

Respect reduced-motion preferences.

## State architecture

Maintain a single shared project state containing:

- Current journey stage.
- Conversation history.
- Warehouse requirements.
- Known and unknown information.
- Selected equipment.
- Active layout scenario.
- Illustrative budget.
- Quotation summary.

All UI, charts and 3D visualizations must derive from this state.

Do not maintain disconnected mock data across components.

## Business and safety constraints

This is a public creative prototype that supports our AI Concierge business.

Use fictional branding and clearly labelled demonstration data.

Do not impersonate a real supplier.

Do not provide structural engineering guarantees, verified capacity calculations or actual supplier quotations.

The product assists pre-sales discovery and lead qualification. A qualified specialist must validate final equipment recommendations.

## Implementation priorities

P0:

- Adaptive hero layout.
- Primary CTA progression.
- Siri Orb interaction states.
- One complete conversational journey.
- Two illustrative 3D scenarios.
- Contextual cost visualization.
- Editable project summary.
- Simulated quotation request.

P1:

- Additional conversational branches.
- Selectable 3D equipment.
- Richer transitions.
- Additional comparison views.

Out of scope:

- Full CAD tools.
- Automated engineering calculations.
- Authentication.
- Production CRM.
- Live inventory.
- Voice AI.
- Full warehouse simulation.

## Definition of done

A customer can arrive at the landing page, understand the value proposition, describe their requirements, explore a visual configuration, compare an alternative and prepare a quotation request without navigating away from the hero workspace.

The experience should feel coherent, premium, accessible and emotionally reassuring.

The prototype must clearly distinguish mock intelligence and illustrative data from verified information.

Preserve the original Day 006 challenge requirements, including dark UI, Siri Orb and experimental charts.