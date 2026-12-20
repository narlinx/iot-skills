---
name: narlinx-condition-monitoring
description: 'Vibration condition monitoring of motors, fans, compressors and pumps: velocity RMS in mm/s, the ISO 10816-3 zones A to D and classes (and where ISO 20816-3 differs) with their limits by machine group and foundation, what the standard covers and leaves out, company standards built on it, trends against one-off spikes, bearing temperature and planning work for a shutdown. Use when ranking machines to inspect, setting vibration alarms to a standard, or judging whether a high reading means a failing machine.'
license: Apache-2.0
---

# Condition monitoring with vibration

Use this skill to judge machines from their vibration readings: which to look at first, which limits apply to each, whether a high reading is a trend or a one-off, and how to set alarms that follow the member's standard.

The member's own maintenance standard decides when it exists. Read it first: it says which limits apply to which machines, which value is judged (for example the highest of the measured directions at each bearing) and what counts as normal running. Cite that standard as the basis, and ISO only for what ISO itself covers.

## What the sensors measure

- **Velocity RMS (mm/s):** the broadband severity value the ISO zones use. ISO 10816-3 measures it from 10 to 1,000 Hz, and from 2 Hz for machines running at or below about 600 r/min. A wireless sensor may use another band; a different band gives a different number, so check its document.
- **Peak acceleration (g):** reacts earlier to impacts from bearing and gear damage, which are high in frequency. It is not compared with the velocity zones.
- **Displacement (µm):** used for slow machines.
- **Surface temperature** at the bearing: rises late in a failure. A temperature rising together with vibration strengthens the case for a bearing problem; compare it with the room and the season, not only with a fixed value.
- **Directions:** radial readings (horizontal and vertical) on each bearing housing, and axial readings at thrust bearings. A three-axis sensor reports all three.
- **Normal running only.** The ISO criteria apply in steady running at normal speed and load. Readings taken while a machine is stopped, starting or running down are low or odd: leave them out before judging or trending (a velocity near zero usually means the machine was stopped).

## ISO 10816-3 zones

| Zone | Meaning                                                                                   |
| ---- | ----------------------------------------------------------------------------------------- |
| A    | Typical of a newly commissioned machine                                                   |
| B    | Acceptable for unrestricted long-term running                                             |
| C    | Unsatisfactory for long-term running; may run for a limited time until repair can be done |
| D    | Severe enough to damage the machine                                                       |

**Machine groups:**

- **Group 1:** large machines, rated power above 300 kW (up to 50 MW), or electrical machines with a shaft height of 315 mm or more. They normally have sleeve bearings.
- **Group 2:** medium machines, above 15 kW up to 300 kW, or electrical machines with a shaft height from 160 mm up to 315 mm. They normally have rolling bearings and run above 600 r/min.

**Foundation:** a support is **rigid** in a direction when the lowest natural frequency of the machine on its support is at least 25% above the main excitation frequency (usually the running speed); otherwise it is **flexible**. The member's machine list usually states it.

**Zone boundaries, velocity RMS in mm/s (ISO 10816-3:2009, Annex A):**

| Machine class     | A/B | B/C | C/D  |
| ----------------- | --- | --- | ---- |
| Group 1, rigid    | 2.3 | 4.5 | 7.1  |
| Group 1, flexible | 3.5 | 7.1 | 11.0 |
| Group 2, rigid    | 1.4 | 2.8 | 4.5  |
| Group 2, flexible | 2.3 | 4.5 | 7.1  |

So a reading of 5.0 mm/s is zone C on a Group 1 rigid machine, zone D on a Group 2 rigid one, and zone B on a Group 1 flexible one. Always judge a machine by its own class.

**Alarms in the standard:**

- **Alarm:** a machine's own baseline plus 25% of its B/C boundary, normally no higher than 1.25 times the B/C boundary.
- **Trip:** depends on the machine, normally no higher than 1.25 times the C/D boundary.
- **Change:** a change in the steady value of more than 25% of the B/C boundary is significant even inside zone B, more so when it is sudden.
- Some company standards use the zone boundaries themselves as alarm levels instead. Follow the member's standard.

## What ISO 10816-3 covers

- Machine sets above 15 kW running at 120 to 15,000 r/min, measured in place on bearings, pedestals or housings: steam turbines up to 50 MW (and some larger ones), rotary compressors, industrial gas turbines up to 3 MW, generators, electric motors of any type, blowers and fans.
- **Fans:** its criteria generally fit only fans above 300 kW or fans that are not flexibly supported; limits for other fans are agreed between maker and user.
- **Left out:** pumps (moved to ISO 10816-7 in the 2009 edition), rotary positive displacement compressors such as screw compressors, reciprocating compressors and pumps, machines coupled to reciprocating machines, submerged motor-pumps, wind turbines, hydraulic power plants, larger gas turbines, and large steam turbine generators at their synchronous speeds (other parts of the series cover several of these).
- It does not diagnose gears or rolling bearings, and it judges only vibration the machine makes itself, not vibration coming from outside.
- A company standard may apply these limits to machines outside the scope, such as pumps, screw compressors or small fans. That is the company's decision: name the company standard as the basis for those machines, never ISO.

**Editions.** ISO 10816-3:2009 has been withdrawn. ISO 20816-3 replaced it in 2022, joining the shaft-vibration part (ISO 7919-3) and widening the speeds to 30,000 r/min; a second edition of ISO 20816-3 followed in 2026. The four zones carry over. The figures above are the 2009 edition's: before quoting a number "per ISO 20816-3", check that edition's own table.

## Reading the data

- **Baseline:** each machine's own normal level in steady running over recent weeks. Judge a machine against its zone and against its baseline.
- **Trend:** a sustained rise over days or weeks across many readings. Fit a line to daily values (for example the daily median or maximum in normal running) and project it to the date that matters, such as a planned shutdown. Bearing wear usually speeds up near the end, so a straight line is optimistic: give the date it reaches the next zone as an estimate, and say so.
- **One-off spike:** one high reading, or a few, then back to the baseline. Look for a cause in the maintenance record or the operation: work on the machine, a coupling or bearing job, alignment, a start-up, a knock on the sensor. It is not a failure unless it repeats or the level stays raised. Treat it as an outlier only when later readings are back at the baseline, and give what explains it.
- **Step change:** a jump to a new steady level, often after maintenance. It can be a new baseline, or a fault the work introduced (misalignment, imbalance, looseness); worth one check.
- **Slow drift inside zone B:** watch it, and use the 25% change criterion to decide when it deserves a look.
- **Sensor problems:** a value stuck at one number, readings that jump erratically (a loose mount), gaps in the data. Separate sensor faults from machine faults before ranking, and remember that a machine whose sensor has gone quiet is not being watched.

## Ranking machines for a planned stop

Order machines by the risk that they fail before the stop or soon after it. Weigh how severe the vibration is for the machine's class, how fast it is changing, whether other signs agree (temperature, acceleration, recent work on the machine) and what a failure would cost the plant. Keep each finding short, with the figures it rests on.

## Setting alarms

- Give each machine its own class's limits: a warning and a critical level per class, as the member's standard sets them.
- Machines of one kind can sit in different classes (rigid or flexible support, above or below 300 kW), so a limit chosen for the kind can be wrong for some of them.
- When the standard judges the highest of several axes, watch each axis with the same limit, or work out the highest axis as one value (in the device's decoder, for new readings).
- With hourly readings, one reading can be a spike. Unless the member said otherwise, let one reading raise zone D and need two in a row for a warning, and say which you chose.

## In Narlinx

- A rule compares each reading with a fixed value, optionally held for a duration or counted within a window (up to 7 days). It has no trend or rate-of-change condition: trends come from reading the history.
- Narlinx takes the last reading as still true until a later one shows otherwise. With hourly readings, a duration shorter than the interval therefore fires on a single reading; to need two readings in a row, count occurrences (2 within a little over one interval) or use a duration a little longer than one interval.
- Where a rule is attached decides which machines share its limit, so attach it where every machine it reaches has the same class.
- A rule does one thing: raise an alert or change a value on the record. Doing both takes two rules.
- Narlinx watches condition; it does not plan maintenance. Work orders, schedules and repair history belong in the member's maintenance system (CMMS). Asked to plan or schedule a repair, say so, then offer in the same answer the nearest thing Narlinx can hold (a value on the machine's record, an attribute such as a next-service date) and ask whether to record it.

## Tell the member

- What to look at first and why, in the member's terms, with the figures behind each finding.
- The basis for each limit: the member's standard, and ISO where ISO covers the machine.
- What is an estimate (a projected date) and what was measured.
- When the member names a date (a shutdown, a visit), each flagged machine's projected value on that date, marked as an estimate, with the days the line was fitted to; the figures of every finding reach the answer.

## Common mistakes

- Judging every machine by one class's limits.
- Calling a one-off spike after maintenance a failure.
- Citing ISO 10816-3 for pumps, screw compressors or small flexibly supported fans.
- Trending readings taken while the machine was stopped.
- Projecting a straight line and presenting the date as certain.
- Speaking of maintenance as planned when no work order exists in the maintenance system.
