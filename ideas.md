# AePS Float Network — Design Directions

## Three Possible Directions

| Theme Name | Very Brief Intro | Probability |
| --- | --- | --- |
| **Neighbourhood Ledger** | A calm, confident operational workspace that makes a local cash exchange feel accountable, immediate, and human. Soft paper surfaces meet precise financial signals. | 0.064 |
| **Signal Radius** | A crisp digital dispatch board inspired by local-network coverage and real-time status telemetry. Directional lines and pulses make proximity feel tangible. | 0.037 |
| **Bazaar Console** | A warm, commerce-led interface rooted in the everyday rhythm of small neighbourhood shops, balanced by modern financial clarity. | 0.083 |

## Chosen Direction: Neighbourhood Ledger

### Design Movement

**Editorial fintech meets civic utility.** The interface treats every float request as a small, trustworthy local transaction, using the visual calm of a well-kept ledger with the immediate clarity of a dispatch system.

### Core Principles

1. **Trust before spectacle:** crisp labels, explicit state changes, and clear handover instructions reduce uncertainty at every step.
2. **Physical locality made visible:** restrained radius arcs, handoff markers, and a 1 km status footprint remind merchants that the network is nearby.
3. **One decisive action:** the page has a single dominant button and no competing navigation or setup distractions.
4. **Softly structured depth:** warm white surfaces, slate field backgrounds, and shadow hierarchy separate information without visual noise.

### Color Philosophy

The base is a cool **slate-50 field** that feels neutral and reliable, like a transaction ledger. **Indigo 600** is reserved for agency—broadcasting and requesting. **Emerald 500** becomes a meaningful reward, appearing only when a real match is found. A restrained amber indicator conveys time-sensitive local activity without implying failure.

### Layout Paradigm

The dashboard is an **off-centre operations desk**, not a generic centered card. A slim left identity rail anchors merchant context, while a large, layered request surface sits to the right. A vertical status trail makes the request lifecycle readable at a glance and naturally collapses on mobile.

### Signature Elements

1. **The Locality Halo:** a large, low-contrast 1 km radius circle partially tucked behind the main card.
2. **Ledger Tick Marks:** short, thin vertical marks beside lifecycle states that turn from slate to indigo to emerald.
3. **Handover Token:** a distinctive, large four-digit OTP treatment with separated compartments when a match is found.

### Interaction Philosophy

Interactions acknowledge deliberate merchant actions without theatricality. The request button has a tactile press response, status indicators transition immediately, and live state changes are communicated in both color and language. Any connection or submission issue stays local to the action rather than taking over the screen.

### Animation

Buttons use a 140–180 ms press transition with a subtle scale to 0.97. The active dispatch beacon uses a quiet, expanding ring at 2.4 seconds and pauses under reduced-motion preferences. The matched state reveals through opacity and a 10 px upward translation over 220 ms with a custom ease-out curve; no layout-shifting animations are used.

### Typography System

**Manrope** is the primary functional typeface for numbers, labels, and controls because it remains clear at compact sizes. **DM Sans** is used for high-emphasis headings with a compact, confident hierarchy. H1 follows a 34–42 px semibold scale; metric values use 28–36 px bold tabular figures; operational labels use 11–13 px uppercase with measured tracking.

### Brand Essence

**A local liquidity relay for AePS merchants who need cash availability to move as quickly as customer demand.**

Personality: **assured, neighbourly, precise.**

### Brand Voice

Voice is direct, steady, and operational—never overly technical or promotional. Headlines lead with the next useful fact; CTAs name the physical action.

> “Float is one request away.”

> “A nearby shop is ready for handover.”

### Wordmark & Logo

The mark is a rounded **relay loop**: two offset circular paths that meet at a square cash-note center, representing value being passed between nearby merchants. It has no text inside the graphic and remains legible as a compact favicon.

### Signature Brand Color

**Relay Indigo — #4F46E5.** A strong, owned action color that feels more grounded than electric blue and remains highly legible against the slate workspace.

## Style Decisions

- **Relay Indigo is the only dominant action color.** Emerald is held exclusively for a confirmed match or completed handover; gradients are avoided except where a nearly imperceptible surface depth is useful.
- **The relay mark must read as two passing paths around a square cash-note center at small sizes** and should be presented consistently with a confident surrounding field.
- **Visible app copy is merchant-facing only.** It never names vendors, implementation state, environment values, or demo scaffolding; operational system status uses practical language such as “Ready to listen for nearby shops.”
- **Ledger and dispatch signals are repeated intentionally.** Thin ticks, lifecycle connectors, radius arcs, and handover markers should guide the eye without becoming decorative noise.
- **Every primary screen uses at least two dispatch signals.** A locality halo, ledger tick field, lifecycle connector, handover marker, or tabular request row should make the local relay feel operational rather than decorative.
- **The request surface remains calm but accountable.** Small tabular metadata rows add transaction context without competing with the central float action.
