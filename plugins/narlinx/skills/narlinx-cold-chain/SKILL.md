---
name: narlinx-cold-chain
description: 'Temperature monitoring for medicines and chilled goods in cold rooms, fridges, freezers, reefer vans and insulated boxes: EU GDP (2013/C 343/01) practice, the 2 to 8 °C and 15 to 25 °C ranges, air versus buffered product probes and where to place them, defrost cycles, alarm delays and escalation, excursion reports and mean kinetic temperature (MKT) with ΔH/R of 10,000 K. Use when setting up temperature alarms to a procedure, judging whether an alarm was a real excursion, writing an excursion report or building a daily temperature review.'
license: Apache-2.0
---

# Cold chain monitoring

Use this skill to set up temperature alarms that follow a company's procedure, to tell a real excursion from a defrost or a door opening, to write an excursion report with its figures, and to review a day's temperatures. It is written for medicines under EU Good Distribution Practice (GDP) and holds for chilled food too, where the company's own food safety plan sets the limits.

The member's own procedure (SOP) decides limits, delays, probes and recipients. Read it first and follow it; use this skill to apply it correctly and to notice what it leaves open.

## What EU GDP asks

The EU GDP guidelines (2013/C 343/01, Official Journal C 343, 23.11.2013) set no temperatures of their own. They ask that:

- medicines are protected from the effects of temperature and kept in their storage conditions (section 5.5), and in transport stay within the limits the manufacturer states or the outer packaging shows (9.2);
- a storage area is temperature-mapped under representative conditions before use, and the monitoring devices sit where the mapping found the greatest swings; mapping is repeated after a risk assessment or a significant change (3.2.1);
- monitoring equipment is calibrated at intervals set by risk and reliability, traceable to a national or international standard (3.3); transport monitoring equipment at least once a year (9.2);
- alarms warn of excursions from the defined storage conditions, with alarm levels set appropriately and alarms tested regularly (3.3);
- a temperature excursion in transport is reported to the distributor and the recipient, and a procedure covers investigating and handling excursions (9.2);
- temperature-sensitive products travel in qualified equipment (insulated packaging, temperature-controlled containers or vehicles); temperature-controlled vehicles are mapped with seasonal variation in mind; cool packs never touch the product (9.4);
- the Responsible Person decides the final disposition of returned, rejected, recalled or falsified products (2.2), and a cold-chain product returns to saleable stock only with documented evidence that it stayed within its storage conditions (6.3).

## The ranges

| Product label (EU wording)                        | Range usually monitored                                                                                                     |
| ------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| "Store in a refrigerator"                         | 2 to 8 °C, the range the product information states                                                                         |
| "Do not store above 25 °C" or "Store below 25 °C" | Up to 25 °C. Many wholesalers run ambient areas at 15 to 25 °C; the 15 °C floor is their own choice, set in their procedure |
| "Store in a freezer"                              | Below 0 °C, to the limit the product and the procedure name                                                                 |

- EU product information may not say "room temperature" or "ambient conditions" (the EMA guideline on storage statements does not accept them), so the limit comes from the label or the procedure, never from those words.
- Freezing is an excursion too. Many refrigerated products, vaccines and biologics among them, are damaged by freezing; a 2 to 8 °C zone needs its low limit watched as closely as its high one.
- Chilled food follows the company's food safety plan (HACCP) and national law; take its limit and its counting rule from the member.

## Air probes and product probes

- **Air temperature** swings within minutes: doors, defrosts, fans and loading. **Product temperature** follows slowly, because product has thermal mass.
- A **buffered probe** (product-simulant probe) sits inside a buffer that slows it down so it reads close to product temperature: glycol, glass beads, sand or a Teflon block, or ethanol, glycerin or an aluminium block. It also stops a short door opening from setting off an alarm.
- Size the buffer like the product it stands for. A buffer much larger than the real packs hides warming that small packs would suffer.
- **Placement.** In a warehouse, put monitors where the mapping found the extremes (hot and cold spots), not in the cold air leaving the evaporator. In a fridge, vaccine guidance puts the buffered probe in the centre with product around it, away from walls, floor, ceiling, vents and the door.
- Many units carry both: alarm on the product probe, and use the air probe for early warning and to explain what happened. Take which probe judges an excursion from the procedure; never pick one yourself.
- Name the logger, its probe and its calibration status in every report.

## Defrost cycles

A cold room's or freezer's evaporator collects ice, so it defrosts on a schedule or on demand: cooling stops and the coil warms for some minutes.

- **What a defrost looks like:** a short rise on the air probe (minutes), at a regular interval (every few hours, often at the same clock times), the product probe hardly moving, and a return to normal without anyone acting.
- **What a fault looks like:** both probes climbing, no return, not at the defrost times. A failed compressor or fan keeps rising.
- **What a door looks like:** a sharp air spike when the door contact opens, usually in working hours, with a quick recovery after it closes.
- Do not put an alarm on the air probe of a unit that defrosts unless the procedure asks for it; when it does, its delay must be longer than the longest normal defrost. The procedure may name the defrost length it accepts.

## Excursions, alarm delays and escalation

- **Excursion:** usually from the first reading outside the limits to the first reading back inside them. Use the procedure's definition when it gives one.
- **Alarm delay:** how long a reading must stay outside before the alarm is raised, so that doors and defrosts do not alarm (often 15 to 30 minutes for a cold room, longer for an ambient area). The alarm comes at the excursion's start plus the delay.
- **Escalation:** procedures often add levels, each reaching more senior people while the excursion goes on. Count each level from the excursion's start: when a level comes a set time after the alarm, it is reached at the alarm delay plus that time. A level is reached only if the excursion is still going then; an excursion that ends first never reaches it.
- **Resolution:** a reading's time is only as precise as the logging interval. Give durations as the readings show them ("40 minutes, readings every 10 minutes"), and say when a gap in the readings falls inside the window: a gap is unknown, never "in range".
- A logger that stops reporting is a gap in the record a GDP inspector will ask about. Treat a silent logger in a monitored zone as urgent.

## The excursion report

An excursion report usually holds:

1. The deviation reference, the zone, unit or vehicle, and the logger and probe with their calibration status.
2. The limits and the alarm delay that applied, and which probe judged it.
3. **Start** (first reading outside) and **end** (first reading back inside), and the **duration**.
4. The **peak** (its value and time), or the lowest value for a cold excursion.
5. The **time outside the limits**, and which alarm levels fired and when.
6. The **mean kinetic temperature** over the excursion window (below).
7. What came before: a door opening, a defrost, a power cut, a delivery, an earlier alarm. The cause, if the data shows it.
8. A chart of the readings from before the start to after the end, with the limits drawn.
9. **Products affected**, the impact assessment and the decision: left for quality and the Responsible Person. Never invent products, batches or a disposition.

Read every figure from the stored readings and state the logging interval. Do not interpolate between readings or round a duration to a figure the data does not show.

## Mean kinetic temperature (MKT)

MKT is the single temperature that would give a product the same total thermal stress as the varying temperatures it saw (the Arrhenius-based formula of Haynes, 1971):

```
T_MKT = (ΔH/R) / ( −ln( Σ tᵢ · e^(−(ΔH/R) / Tᵢ) / Σ tᵢ ) )
```

- `Tᵢ` is each reading in kelvin (°C + 273.15), and `tᵢ` the time each reading stands for. With readings at equal intervals, the inner part is the plain average of `e^(−(ΔH/R) / Tᵢ)`.
- `ΔH/R = 10,000 K` (an activation energy ΔH of 83.144 kJ/mol over the gas constant R, 8.3144 J/(mol·K)), unless the procedure or the product gives another value.
- Subtract 273.15 from the result for °C, and report it to 0.1 °C.

```javascript
// Readings in °C at equal intervals.
function mkt(readingsC, deltaHOverR = 10000) {
  const mean =
    readingsC.reduce(
      (sum, c) => sum + Math.exp(-deltaHOverR / (c + 273.15)),
      0,
    ) / readingsC.length;
  return deltaHOverR / -Math.log(mean) - 273.15;
}
```

Check: readings of 4, 6, 8, 10, 12, 10 and 8 °C at equal intervals average 8.3 °C and give an MKT of 8.6 °C (8.29 and 8.64 before rounding).

- MKT is never below the arithmetic mean, and equals it only when the temperature never changed.
- Over a long window MKT levels out short excursions: a year of readings can hide a hot afternoon. Work it out over the window the procedure names (for an excursion report, usually the excursion itself), and always report it beside the peak and the time outside the limits.
- MKT alone never shows that a product is fine. Whether the product can still be sold is judged against its stability data, from the marketing authorisation holder, by quality and the Responsible Person.

## A daily review

For each zone and vehicle over the last 24 hours:

- the minimum, maximum and average on the product probe and the air probe;
- alarms raised, still open, or closed, and any excursion with its duration;
- gaps in the readings and loggers that went silent;
- logger batteries running low.

Report the few things that need someone today first.

## In Narlinx

- A rule compares each reading with a fixed value, optionally for a duration ("above 8 °C for 15 minutes"). Narlinx takes the last reading as still true until a later one shows otherwise, so a duration counts from the first reading outside the limit, the same clock as an excursion. A reading back inside the limit stops the clock.
- A range has two limits: a 2 to 8 °C zone needs a condition above 8 °C and one below 2 °C, as two rules or one rule with either condition.
- An alert notifies its recipients when it opens. Further matches during the same excursion count on that open alert and notify no one again; after it is resolved, the next match opens a new alert.
- Each escalation level is a rule of its own on the same reading, with a longer duration and its own recipients. A level fires when its time is reached, whether or not anyone has responded to the earlier ones; if the procedure escalates only on an unanswered alarm, tell the member how this differs.
- Rules have no time-of-day condition, and no rule condition notices a logger that stopped reporting; device health and data-quality checks show silent loggers and gaps.
- Narlinx keeps readings and alerts, not stock: which products and batches were in a zone comes from the member's warehouse or quality systems.

## Tell the member

- The rules in plain words, by zone: the limit, the probe, the delay and who hears at each level.
- What the procedure asked that Narlinx cannot do, and the closest thing that was set up.
- For an excursion: the figures, the probe and interval they came from, and what is left for quality to fill in.

## Common mistakes

- Alarming on air temperature without allowing for the unit's defrost cycle.
- Choosing probes, limits or delays yourself when the procedure already sets them.
- Forgetting the low limit of a 2 to 8 °C zone.
- Reading a gap in the data as "in range".
- Treating MKT as a pass mark, or working it out over a long window that hides the excursion.
- Naming products or batches the data does not hold.
