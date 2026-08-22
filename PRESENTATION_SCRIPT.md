# AePS Float Network — Three-Minute Project Presentation Script

Good morning. This is **AePS Float Network**, a local liquidity relay for merchants who need physical cash float quickly, without leaving their counter.

The problem is simple. A merchant can face cash demand while the counter has limited float, even though a nearby shop may have surplus. Today, coordination is often informal, uncertain, and slow.

AePS Float Network turns that into one clear local workflow. A merchant signs in and requests the demo amount of ten thousand rupees. The request is broadcast within a one-kilometre radius. The interface now moves through practical stages: broadcasting, nearby merchant options, a verified match, and handover completion. It does not remain on a loading screen.

After a short search, the dashboard shows nearby merchant desks from connected records and orders them by distance when location is available. If records are unavailable, the screen explains why and keeps the request live.

When a nearby merchant responds, Supabase Realtime updates the request immediately. The screen switches to a secured match state and displays a four-digit handover token. That token gives both parties a visible checkpoint before the physical cash exchange. Once the handover is confirmed, the request moves to completed and the merchant can create another request.

Merchants can sign in, sign up, request password recovery, and choose a new password. A demo account supports testing from login through live request updates.

Technically, the project combines a React dashboard with Supabase Auth, database records, and Realtime subscriptions. We verified merchant authentication, the database connection, Realtime publication settings, full replica identity, and delivery of an actual matched update through a live subscription.

The next production steps are merchant-scoped Row Level Security, production email delivery, and explicit accept and handover-confirmation actions.

AePS Float Network is not just a dashboard. It is a structured local coordination layer that helps neighbourhood merchants keep cash available, reduce counter downtime, and complete handovers with confidence.
