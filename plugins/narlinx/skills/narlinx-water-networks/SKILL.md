---
name: narlinx-water-networks
description: 'Water supply networks with reservoirs, pump stations, district pressure and flow loggers and valve actuators: pressure zones and district metered areas, minimum night flow and leak signatures, working out a loss from a reservoir level drop, stuck or flat-lining sensors, pump wear seen in motor current, and throttling a district valve. Use when looking for leaks or anything unusual in a water network, judging whether a pressure reading is real, or setting up watches on reservoirs and districts.'
license: Apache-2.0
---

# Water networks

Use this skill to find leaks and other unusual behaviour in a drinking water network from its loggers, to tell a sensor fault from a network event, and to explain what a valve change will do. Readings usually arrive every few minutes to every 15 minutes from reservoir level sensors, pump stations, district pressure loggers, flow meters and valve actuators.

The utility's own records (the network schematic or GIS, asset lists, pump schedules) say how the pieces connect. Read them first and use the utility's names for places and equipment.

## How a network is laid out

- **Pressure zones** are areas supplied at one hydraulic level: by gravity from a reservoir, by pumps, or behind a pressure-reducing valve.
- **District metered areas (DMAs)** are areas whose inflows are metered, so their water balance and leakage can be watched. A district is fed from a reservoir or a zone through one or more valves.
- **Pressure at a logger** is the water level feeding it, minus the logger's own elevation, minus friction losses on the way. 1 bar is 100 kPa, about 10.2 m of water. Loggers at different heights in one zone read differently, so compare each logger with its own history and with neighbours at similar heights.
- **Night pressure** is higher in a gravity zone: demand is low, so friction losses are small. A pumped zone follows its pumps.
- **Leakage rises with pressure.** Leak flow is often written as `Q = C · P^N1`; N1 lies between about 0.5 and more than 2, depending on the kind of leak and the pipe material. That is why lowering pressure (pressure management) reduces leakage.

## Minimum night flow

- The **minimum night flow (MNF)** is a district's lowest inflow at night, usually between about 02:00 and 05:00 local time, when legitimate use is smallest. What is left after legitimate night use is mostly leakage.
- **Legitimate night use** is estimated per customer. Published figures vary widely: about 1.7 litres per customer per hour in the UK, and from about 1 to 5 litres per customer per hour across countries, more for businesses. Large night users (irrigation, a factory on night shift, tanks refilling) distort it; ask the member about them.
- **The trend matters more than the level.** Compare each night with that district's own normal (for example the median of the same window over the previous weeks, weekdays with weekdays):
  - a sudden step that stays up points to a burst;
  - a slow rise over days or weeks points to a growing or unreported leak;
  - a single high night that returns points to an event (water taken from a fire hydrant, a tank filling, a festival night).
- **A rise that began earlier.** When it began before the weeks you compare with, take the normal from before it began and say from when: a normal that holds part of the rise understates it.
- **From night to day.** A leak runs fastest at night pressure, so a night leak rate multiplied by 24 hours overstates the daily loss. Utilities scale it with a night-day factor worked out from the zone's pressure over the day. Without one, the plain 24-hour figure is only an upper bound; label it as such.

## A reservoir as a flow meter

When the pumps filling a reservoir are off and nothing else fills it, its level drop measures what leaves it:

- **Outflow** (m³/h) = floor area (m²) × level drop (m) ÷ time (h), for a tank with vertical walls. For other shapes, use the tank's level-to-volume table.
- Example: a 500 m² tank whose level falls 0.10 m in 2 hours with the pumps off delivers 25 m³/h.
- **Level from a radar or ultrasonic sensor:** these measure the distance down to the water. Level = the sensor's mounting height above the tank floor − the distance. The distance falls as the level rises; check whether it is in mm or m.
- Compare each night's pumps-off outflow with what the tank usually shows over the same hours. A rise means water is going somewhere new: into the area the tank supplies, or out of the tank itself. The network records narrow down where; a step test or an acoustic survey finds the leak. Until then it is a likely leak, not a found one.
- Average a few readings at each end of the window: surface ripple and sensor resolution (a few millimetres) matter on small drops.

## Stuck, flat and bad sensors

- **Stuck or flat:** the same value, exactly, across many readings while its neighbours move. Real pressure always moves a little with demand and rises at night. Look for a round number, a range limit (0 or full scale), or a gateway repeating the last value.
- **Spikes:** single readings far off, from electrical noise or air in the line. Real pressure surges from a pump starting or a valve closing last seconds; a logger reading every 15 minutes usually misses them, so a sampled spike may be real but brief.
- **Drift:** a slow move away from neighbours that keep the same daily shape, from calibration drift or a clogged tapping.
- Before treating a pressure change as real, look for a second source: a nearby logger, the flow into the area, customer calls, or a visit. A logger that disagrees with all of them is most likely the fault, and someone should check it on site.

## Pumps

- **Motor current rising at the same flow** over weeks means more power for the same water: wear, a damaged or clogged impeller, bearing trouble, or a change on the discharge side. Compare current at similar flow and discharge pressure, not raw current, against a normal from before the rise began.
- **Flow falling at the same current** points to impeller wear or a blockage.
- Energy per cubic metre (kWh/m³), worked out from power and flow, shows the same trend.
- Present the cause as likely, and recommend an inspection; the data does not prove which part is wearing.

## Valves and pressure changes

- Throttling a district valve lowers pressure downstream, which reduces leakage, and also lowers what customers get, toward the minimum service pressure the utility promises at the district's highest or farthest points: name those points to watch.
- A valve change the member asks for is theirs to decide: make it, and in the same answer say what lies downstream (the customers and sensitive users such as hospitals, tall buildings and fire supply), the lowest service pressure to watch, how to undo the change and what to check afterwards. Ask first only for what the request does not name, such as the valve or the setting.
- Afterwards, compare downstream pressure and the area's night flow with the days before; the effect on leakage shows over the following nights.
- A battery valve actuator on a low-power network takes a command only at its next uplink, so the change starts then, not at once.

## In Narlinx

- Rules compare each reading with a fixed value, optionally held for a duration. They have no time-of-day condition, so a night window ("from 01:00 to 05:00") cannot be part of a rule, and no rate-of-change condition, so "level falling faster than usual" cannot either. The closest are rules on a level, flow or pressure against a fixed value with a duration, which catch large losses and miss slow ones; say plainly which. A device that reports its own night minimum or flow rate can be watched directly.
- Night-flow and level-drop analysis comes from reading the history on demand, worked out in the network's local time from the readings themselves.
- Readings carry UTC times. Convert them to the network's time zone before you pick a night window, and check how a chart or total by day splits its days before comparing it with local nights.
- The data-quality check flags a flatline when a value stays the same for at least 6 hours and 6 readings.
- Units are labels: Narlinx does not convert them. The default catalog may lack bar or m³/h; a member can add a unit.

## Tell the member

- Lead with what needs action. For each finding, the baseline used (which weeks, which hours) and how far the latest figures are from it; show the readings where a picture helps.
- A rise as an excess over the record's own normal, in the unit a person acts on (m³/h, and the volume over the window), next to the two levels and the percent.
- Figures with their basis: the floor area, the window and the drop behind a flow; which figure is measured and which is extrapolated.
- What is suspected and what would confirm it.

## Common mistakes

- Trusting one logger over every other source.
- Multiplying a night leak rate by 24 hours and presenting it as the daily loss.
- Judging a night window in UTC instead of local time.
- Comparing pressure loggers at different heights as if they should agree.
- Claiming a rule watches "night-time" loss.
