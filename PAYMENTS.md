# LoveSoccer — Payments (PAYMENTS.md)

> How money is handled on LoveSoccer: both real-world payment models, a phased path from
> **tracking** (no money moves through us) to **integrated payments** (Stripe Connect rails),
> and the schema that makes the second phase a config change instead of a rewrite.
> This is a **later milestone** — it must not leak into Session 1 scope (see §8).
> Supersedes the minimal `dues` table sketched in `MIGRATION.md` (kept there for milestone-8 reference).

---

## 1. The two payment models (both are first-class)

Amateur associations run dues one of two ways. LoveSoccer supports **both**, configured per league with per-team override:

**Model A — `player_to_league`.** The association charges each player directly (registration / season dues). One obligation layer: **player → association**.

**Model B — `player_to_team`.** The association charges a *team fee*; the team manager fronts it or collects it from the squad, then settles with the league. Two obligation layers: **team → association** (the invoice the league actually cares about) and **player → team** (the manager's internal split — the league never sees it, the manager lives by it).

> CCS reality check: Friday Over 40 is Model B (manager collects, pays the league). Some leagues will be Model A for individual registration. Both must coexist *within one association*.

## 2. The design principle: model obligations, not "payment methods"

Don't build "a Venmo feature" or "a PayPal feature." Build a **ledger of obligations** — who owes whom, how much, by when — and record **settlements** against them. The *method* (venmo, cash, check, stripe…) is just an attribute of a settlement. Get this right and:

- Model A and Model B are the same machinery with different debtor/creditor types.
- Phase 2 (integrated payments) is "a new method value + a webhook," not a schema migration.
- Partial payments, waivers, and disputes all have a natural home.

This mirrors the platform's event-sourcing stance: **standings are projections over match events; balances are projections over payment events.** Never store "amount_outstanding" as a mutable number — derive it.

## 3. Schema (additive; fits the existing multi-tenant model)

```sql
-- What a league charges for a season (per-league; team override possible later)
create table fee_schedules (
  id uuid primary key default gen_random_uuid(),
  association_id uuid not null references associations,
  season_id uuid not null references seasons,
  league_id uuid not null references leagues,
  model text not null check (model in ('player_to_league','player_to_team')),
  team_fee_cents int,            -- Model B: the team invoice
  player_fee_cents int,          -- Model A: per-player charge; Model B: suggested split (optional)
  due_date date,
  notes text,
  created_at timestamptz not null default now()
);

-- Who owes whom (the ledger's spine). Generated from a fee_schedule, or created ad hoc.
create table obligations (
  id uuid primary key default gen_random_uuid(),
  association_id uuid not null references associations,
  fee_schedule_id uuid references fee_schedules,
  debtor_type text not null check (debtor_type in ('player','team')),
  debtor_player uuid references profiles,   -- exactly one debtor_* set (check constraint)
  debtor_team uuid references teams,
  creditor_type text not null check (creditor_type in ('association','team')),
  creditor_team uuid references teams,      -- set when creditor_type='team'
  amount_cents int not null check (amount_cents > 0),
  due_date date,
  status text not null default 'open'
    check (status in ('open','settled','waived','void')),
  note text,
  created_at timestamptz not null default now(),
  check ( (debtor_type='player') = (debtor_player is not null) ),
  check ( (debtor_type='team')   = (debtor_team   is not null) ),
  check ( (creditor_type='team') = (creditor_team is not null) )
);

-- Money reported against an obligation. Two-sided: reported by payer, confirmed by payee.
create table payments (
  id uuid primary key default gen_random_uuid(),
  obligation_id uuid not null references obligations on delete cascade,
  amount_cents int not null check (amount_cents > 0),
  method text not null check (method in
    ('venmo','paypal','zelle','cashapp','cash','check','other','stripe')), -- 'stripe' used in Phase 2
  external_ref text,                  -- memo / check no. / Stripe payment_intent id
  reported_by uuid references profiles,
  reported_at timestamptz not null default now(),
  confirmed_by uuid references profiles,
  confirmed_at timestamptz            -- null = "reported, awaiting confirmation"
);

-- Where to send external payments (Phase 1 deep links)
create table payment_handles (
  id uuid primary key default gen_random_uuid(),
  association_id uuid not null references associations,
  owner_type text not null check (owner_type in ('association','team')),
  owner_team uuid references teams,
  provider text not null check (provider in ('venmo','paypal','zelle','cashapp','other')),
  handle text not null,               -- '@peejay-ccs', paypal.me/ccsnola, zelle email…
  instructions text,                  -- 'memo: team + last name'
  check ( (owner_type='team') = (owner_team is not null) )
);
```

**Derived balance (never stored):**
```sql
create view v_obligation_balance with (security_invoker) as
select o.id, o.amount_cents,
       coalesce(sum(p.amount_cents) filter (where p.confirmed_at is not null),0) as confirmed_cents,
       coalesce(sum(p.amount_cents) filter (where p.confirmed_at is null),0)     as reported_cents,
       o.amount_cents
         - coalesce(sum(p.amount_cents) filter (where p.confirmed_at is not null),0) as outstanding_cents
from obligations o left join payments p on p.obligation_id = o.id
group by o.id;
```
A trigger (or the confirming RPC) flips `obligations.status` to `settled` when confirmed total ≥ amount. Partial payments fall out for free.

**Generation.** Activating a `fee_schedule` fans out obligations: Model A → one per rostered player (debtor=player, creditor=association); Model B → one per team (debtor=team, creditor=association), plus — *if the manager opts in* — per-player obligations (debtor=player, creditor=team) using `player_fee_cents` or the manager's custom split. The manager's split is their tool; the league's invoice is independent of it.

**RLS sketch.** Players read their own obligations; managers read/write their team's (both directions); association money roles (`manageDues` deputy right or association manager) read all and confirm association-side payments; nothing is public. All rows carry `association_id` → standard `is_member_of` gating on top.

## 4. Phase 1 — track everything, move nothing (ship this)

**LoveSoccer never touches money in Phase 1.** It's a ledger + deep links + nudges. Zero regulatory weight, immediate value.

- **Deep-link "Pay" button.** From `payment_handles`: opens Venmo/PayPal.me/Zelle pre-filled where the provider supports it, with the league's memo instructions shown. Cash and check are first-class methods (over-40 leagues run on checks).
- **Two-sided settlement.** Payer taps **"I paid"** (picks method, optional ref) → payment row with `confirmed_at = null`, shown as *reported*. Creditor side (manager or league money-role) taps **confirm** → settled. The app never pretends to see an external transfer — *reported vs confirmed* is the honest representation, and it's what kills the "I sent it!" disputes.
- **Three views:**
  - **Player:** "You owe **$85** → Friedman FC · due Mar 1" → Pay → I paid. Status chip: open / reported / settled.
  - **Manager (Model B):** roster grid (settled ✓ / reported ⏳ / open ·), one-tap **remind unpaid**, plus their own team→league obligation with its Pay button.
  - **League money view:** Model B → which *teams* are settled; Model A → which players; per-method totals for the season (so reconciling the league bank account is sane); export CSV.
- **Reminders** ride the existing notification rails (milestone 10): due-date approaching, overdue, manager nudge. Calm by default — digest, not spam.
- **UI register:** §3a/§3b data-terminal. Money amounts are tabular numerals, right-aligned, always with explicit direction ("→ Friedman FC"). The referee pay tracker already established this language — dues reuse it (same chips, same "remind" affordance).

**Phase-1 definition of done:** a Model B league runs a season where the manager can answer "who hasn't paid?" in one glance and the league can answer "which teams are settled?" without a spreadsheet.

## 5. Phase 2 — integrated payments (Stripe Connect rails)

When an association asks loudly enough (see §7 gates):

- **Architecture: Stripe Connect, Standard accounts, direct charges.** Each association onboards its own Stripe account (Stripe handles KYC). Player/manager pays by card, **ACH**, or wallet → charge lands **directly on the association's Stripe account**. LoveSoccer never holds funds — that keeps us out of money-transmitter territory; Stripe owns fraud/disputes/payouts. Optionally take a **platform application fee** per transaction (1–2%) — likely out-earns the SaaS fee eventually.
- **PayPal/Venmo are buttons, not the platform.** Stripe Checkout can present PayPal (and Venmo via PayPal) as payment methods — players who live on PayPal keep their button; we keep one integration. A native PayPal Commerce Platform integration is a *fallback option* if an association demands PayPal-only rails; don't build it speculatively.
- **Scope: only legs where the creditor is the association.** Model A player→league, and Model B's **team→league** invoice (manager pays by card/ACH in-app). The player→manager leg **stays on Phase-1 tracking** — volunteer managers must not be forced through merchant KYC onboarding, and we don't want that support surface. The ledger doesn't care: those settlements just keep `method='venmo'`.
- **Mechanics:** "Pay" on an association-creditor obligation → server creates a Checkout Session on the association's connected account (`payment_intent_data.metadata.obligation_id`) → webhook (`checkout.session.completed`) inserts a `payments` row with `method='stripe'`, `external_ref=payment_intent`, **auto-confirmed**. Refunds via Stripe insert a negative-effect adjustment (or void) — never edit history.
- **Fees, transparently:** cards ≈ 2.9% + 30¢; **ACH ≈ 0.8% capped at $5** — make ACH the default for team-sized invoices ($1,200 team fee: ~$5 ACH vs ~$35 card). Per-association setting: absorb vs pass on (surcharging rules vary; pass-on shown as a "processing fee" line).
- **Phase 2 is additive:** new method value, webhook handler, Connect onboarding flow, and a "Pay online" button that appears when the association has a live connected account. No schema change — that's the payoff of §2/§3.

## 6. What we never build

- **No holding balances.** No wallets, no pooling player money for later payout, no escrow. That's actual money transmission (licensing, audits). Direct charges to the association only.
- **No custody of cash records we can't support:** we record what users report; we don't adjudicate external disputes beyond the reported/confirmed mechanism.
- **No per-manager merchant onboarding** (see §5 scope).
- **No storing card/bank data** — Stripe-hosted surfaces only (Checkout / Payment Element).

## 7. Phase gates & monetization note

- **Phase 1 ships at milestone 8** (team management) — it *replaces* the old minimal `dues` table with this model. Low complexity: CRUD + RLS + one view.
- **Phase 2 gate:** at least one association explicitly committed to paying online **and** willing to do Stripe onboarding; support capacity for refunds/disputes exists. Until both are true, Phase 1 is the product.
- When Phase 2 lands, the **application fee** becomes the cleanest revenue line (scales with usage, invisible to players, no per-seat friction). Price the SaaS + fee together when renegotiating with associations.

## 8. Session-1 guardrail

Nothing in this document is Session-1 scope. The schema above ships at milestone 8 (Phase 1) and the Stripe integration later still. If a build session is tempted to "just add the payments tables while we're in the schema" — don't; additive migrations are cheap, scope creep isn't.
