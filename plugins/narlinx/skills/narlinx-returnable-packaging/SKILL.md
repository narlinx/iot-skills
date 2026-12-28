---
name: narlinx-returnable-packaging
description: 'Returnable transport packaging and other pooled assets (roll cages, pallets, crates, kegs, totes, insulated boxes) moving in loops between a depot, customers and a wash or repair site: loops and cycle times, allowed holding (dwell) times and overdue tiers, counts by customer, losses, pool sizing, unit exchanges and tracker swaps, spreadsheet imports, and what Narlinx does not record (custody, signatures, orders, billing). Use when setting up a tracked packaging pool, answering where units are or which are overdue, or handling a tracker swap.'
license: Apache-2.0
---

# Returnable packaging pools

Use this skill for pools of returnable transport items: units that go out full to customers, come back empty, get washed or repaired, and go out again. Trackers on the units show where each one is and how long it has been there.

## The loop

A typical loop:

1. **Depot:** clean units wait, then leave full on a delivery.
2. **Customer site** (a store, a distribution centre, a plant): the unit is unloaded and held until it is returned.
3. **Wash or repair site:** returned units are cleaned, inspected and repaired.
4. Back to the **depot**.

Variations: units exchanged one for one at delivery, collections by a third party, units sent one way and collected later, and pools shared between several companies.

## What to measure

- **Holding time (dwell)** at each site: departure minus arrival, or now minus arrival for a unit still there. Narlinx keeps each visit as a stay, so read holding times from the stays and their summary (`narlinx-sites-and-locations`, "Watch assets in an area") instead of pairing entries and exits by hand.
- **Allowed holding time:** what the contract or the operation allows at each kind of site (for example a number of days at a customer and fewer at the wash). Past it the unit is **overdue**: chased, charged a daily fee, or counted as lost after a longer time.
- **Overdue tiers:** a warning at the allowed time and a critical level later. A unit's due time is its arrival plus the allowed time; give it in the site's local time.
- **Cycle (turn) time:** from leaving the depot to leaving it again. Turns per year are 365 divided by the average cycle days.
- **Pool size:** units in circulation are about the units issued per day times the average cycle days (Little's law); 200 units a day on a 12-day cycle keep about 2,400 units moving, plus stock for peaks, repairs and losses. A shorter holding time at customers frees units.
- **Losses:** units not seen for longer than a set time, as a share of units issued.
- **Balance per customer:** units sent minus units returned. For untracked units this comes from shipping records, not from trackers.
- **Idle stock:** units sitting at the depot or the wash longer than needed.

## Tracked and untracked units

- Often only some units carry trackers. Their times stand for the whole pool only if they are issued like the others; units that only ever go to one customer say little about the rest.
- Trackers report rarely while still (every few hours) and often while moving. An arrival is known to within one reporting interval.
- A quiet tracker shows only that it has not been heard. Say how long against its usual rhythm, and what could explain it: a flat battery, metal stacks or a closed trailer blocking the radio, a site with poor coverage.
- Satellite positions fail indoors and in stacks; a unit inside a warehouse may report its last outdoor position or a coarse one.
- Make each site's boundary large enough for its yard and loading area plus GPS error, and remember trailers parked just outside it.

## Swaps

Three different things are called a swap; ask which one when it is not clear.

- **Unit exchange:** at delivery the customer hands back as many empty units as it receives. The units coming back are not the ones that went: the counts balance but the units move between customers, so per-customer figures come from counts, and a tracked unit's route says nothing about the customer's balance.
- **Tracker swap:** a tracker is broken or flat and another one is fitted to the same unit. In Narlinx this is an unlink of the old tracker and a link of the new one, which must already exist as a device; Narlinx keeps which tracker was on the unit when, so the unit's history runs across the change. Keep the old tracker and mark it with a tag or attribute rather than deleting it; ask before any delete.
- **Unit replacement:** a unit is scrapped and its tracker moves to a new unit. The new unit is a new record; the scrapped one keeps its history and is marked as out of service.

## Importing an asset register

Registers kept in spreadsheets drift from reality. Before importing one, check:

- that each kind of identifier follows one written form, and fix formatting only, never the characters themselves;
- that nothing appears twice where it should appear once, and ask about a clash rather than pick a side;
- that every reference points at something that exists, and report the rest rather than fill the gaps;
- the status of each record: units marked no longer in service (scrapped, retired, cancelled, decommissioned) are left out and named with their status in the report, and added only when the member asks;
- whether any column holds credentials, which stay out of Narlinx and out of answers.

Report what was brought in, what was left out, and why.

## What Narlinx records, and what it does not

Narlinx records:

- each unit as an asset with its category, the attributes the member defines (owner or condition, for example) and its home site;
- which tracker was on which unit and when, with the history of every swap;
- positions over time, and entries into and exits from sites (and from the geofences a unit is assigned to), with the reading's time;
- dwell alerts and other alerts with their history.

Narlinx does not record, so say it plainly when asked:

- **custody:** who signed for a unit, handovers, partial deliveries, proof of delivery or signatures;
- **orders and shipments:** delivery notes, quantities exchanged, the balance of untracked units at a customer;
- **money, mostly:** invoices, payments and charges for lost units. What Narlinx does hold is dwell rates (a price per geofence, optionally per asset category, set by the member in the web under Settings, Project, Dwell rates) and the charge each stay works out to under them, read on demand and never stored as an invoice. Rental or holding fees that do not follow dwell time in a geofence are outside it;
- **work at the wash or repair site:** work orders and repair records;
- **where untracked units are.**

The closest in Narlinx is an attribute on the unit (a text attribute can hold a short remark). Otherwise these belong in the member's ERP, warehouse system or proof-of-delivery system.

## In Narlinx: overdue alerts

- An entry or exit is written whenever a tracked unit crosses a site's boundary, without any assignment. An overdue alert needs more: a dwell threshold on each unit's assignment to the site or geofence, and a geofence rule for dwell on the unit's category (or on the unit).
- Holding time and its charge per customer site come from the stays: read the summary, then the charges of its groups with `keys`. Search the operations for "dwell time" and "dwell charges". Show each amount with its currency and never add different currencies. Units still at the site are ongoing and their charges provisional.
- Units at a customer past their allowed time right now come from the asset list's dwell filters (`narlinx-sites-and-locations`, "Dwell on the asset list"): dwelling at that site for more than the allowed hours, longest first. A partner dwell board shows the same with its charges on a dashboard (`narlinx-dashboard-design`, "Dwell widgets").
- A dwell threshold belongs to one asset at one geofence. More than one time limit for the same place therefore means more than one geofence drawn over it; tell the member how each limit was set up.
- Units times sites make many assignments (250 units at 8 customer sites is 2,000): work in batches.
- An assignment to a site's boundary made while a unit is already inside counts from the unit's real arrival there, so a unit already past its threshold raises its alert within about a minute.
- A rule does one thing: raise an alert or change a value on the record. Doing both on the same reading or event takes two rules.

## Tell the member

- Counts by site and kind, the overdue units with how long each has been held, and which fall due next with their due times in local time.
- After an import, the counts brought in and left out, with the reasons.
- What Narlinx cannot hold, and where it belongs instead.

## Common mistakes

- Declaring a unit lost because its tracker is quiet.
- Inferring a customer's balance from the few tracked units.
- Deleting a replaced tracker without asking.
- Guessing where a register contradicts itself.
- Copying credentials from a register into records or answers.
- Promising signatures, delivery notes or billing in Narlinx.
