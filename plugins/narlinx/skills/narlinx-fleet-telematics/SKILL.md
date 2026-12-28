---
name: narlinx-fleet-telematics
description: 'Vehicle tracking for vans, trucks and service fleets: speed units and conversions (mph, km/h, knots), GPS speed noise, harsh driving events, stops and dwell at customer geofences, visits still in progress, delivery windows in local time across time zones and daylight saving, and geofence sizing. Use when setting up speeding, harsh-driving or dwell alerts, reporting visits and delivery-window misses, or answering how long a vehicle spent somewhere.'
license: Apache-2.0
---

# Fleet telematics

Use this skill to set up and read vehicle tracking: speed alerts in the right unit, harsh driving events, how long a vehicle spent at each customer, and whether each visit fell inside its delivery window in local time.

## Speed

- **Units.** 1 mile per hour = 1.609344 km/h exactly; 1 knot = 1.852 km/h; 1 m/s = 3.6 km/h. So 30 mph is 48.28 km/h, 50 mph is 80.47 km/h and 60 mph is 96.56 km/h; 90 km/h is 55.92 mph.
- **Compare like with like.** Convert the threshold into the unit the speed field holds, or convert the field and say so. Never put an mph threshold on a km/h field. Read the tracker's document for the unit it sends; some send knots (as NMEA sentences from GNSS receivers do) or m/s.
- **GPS speed** comes from the satellite fix at that moment. It is accurate on the move, but a single bad fix can show a jump, and a parked vehicle can show small speeds from position drift.
- **Sampling.** A tracker reporting every 30 seconds misses short peaks between fixes and can catch one bad fix. Requiring the speed to hold for a short time (two fixes, or 30 to 60 seconds) avoids alerts from one bad fix; it also misses very short overspeeds. The member chooses.
- **Policy, not law.** Legal limits depend on the road and the vehicle class. A fleet-wide threshold is a company policy; say so when you set it.

## Harsh driving and other events

- **Harsh braking, acceleration and cornering** are events the tracker detects with its own accelerometer and its own thresholds (often in g, or km/h per second). Read the document for what triggers each, and whether the threshold can be changed by a command.
- An event is a count, not a level. One event is not a pattern: compare drivers or vehicles per 100 km or per driving hour, over weeks.
- **Ignition** on and off marks trips; **idling** is ignition on and speed zero for longer than a few minutes.
- **Odometer** values come in metres or kilometres; a distance summed from GPS fixes runs short on winding roads and sparse fixes.
- **External supply voltage** that drops to zero while the tracker keeps reporting on its own battery can mean it was unplugged from the vehicle.

## Stops, visits and dwell

- A **visit** runs from the vehicle entering a customer's geofence to leaving it. **Dwell** is its length: leaving minus entering, or now minus entering for a vehicle that has not left yet, marked as ongoing.
- **Geofence size.** Make it big enough for where the vehicle really stops (the delivery bay, the street outside, the car park) plus GPS error: a few metres in the open, tens of metres among tall buildings. Too small and visits split or go missing; too large and passing traffic counts as a visit.
- **Drift.** A parked vehicle's position wanders. A short exit and re-entry can split one visit in two; merge visits separated by an exit of a minute or two, and say that you did.
- **Passing by.** A vehicle driving through a geofence makes a visit of a minute or less. Set a minimum (for example 2 minutes) before counting a stop.
- **Precision.** Arrival and departure are known to within one reporting interval, and parked trackers often report less often than moving ones. Give times to the minute and dwell as the readings show it.
- **Stops outside any geofence** with the ignition off are breaks, unknown customers or problems; list them separately.

## Delivery windows and time zones

- A delivery window is in the **customer's local time** ("08:30 to 11:00"). Stored times are usually UTC: convert them to the customer's time zone by its name (such as America/Chicago), never by a fixed offset, because daylight saving moves the offset (US Central time is UTC−6 in winter and UTC−5 in summer).
- **On time:** the arrival falls inside the window. Before the start is early (a wait), after the end is late. Whether a visit that starts inside and runs past the end counts as on time is the company's rule; ask or follow it.
- Report each visit with its arrival and departure in local time, the window, and the verdict.
- **Edge cases:** windows that cross midnight; the two days a year when the clocks change (23 or 25 hours); vehicles that cross a time zone or a border. Use the customer's zone for the customer's window and the depot's zone for the driver's day.
- "Today" and "this morning" mean the member's local day, not the UTC day.

## Large setups

- Watching dwell per vehicle and place grows as vehicles times places, so large setups go in batches and are checked by count afterwards.
- Plans limit devices, sites and geofences. Choose a layout that fits the limits before adding anything (customers do not each need a site of their own), and say what had to wait.

## In Narlinx

- A speed rule compares each reading with a fixed value, optionally for a duration; the threshold must be in the field's unit. Units are labels: Narlinx does not convert them, and the default catalog has km/h and m/s but not mph (a member can add a unit).
- Harsh driving reported as events is watched with a rule on the event; each occurrence is one event.
- Geofence entries and exits are dated with the reading's time. When the tracker's payload carries its fix time and the profile uses it as the reading's time, a backlog delivered late still lands at the right times; otherwise visits shift by the delay.
- A dwell alert needs two things: a dwell threshold on the vehicle's assignment to the geofence, and a geofence rule for dwell on the vehicle or its category. The threshold belongs to one vehicle at one geofence.
- Visits are kept as stays: each has its entry, its exit and a state (`closed`, `open`, or `silent` when the tracker has gone quiet). Read them with the stay list and summary operations: search the operations for "geofence stays" and "dwell time". A short exit and re-entry within a few minutes of the same place is already one stay. A vehicle still inside is ongoing; a silent one counts only up to its last contact, so say that the visit's end is unknown.
- Rules cannot depend on the clock, so anything tied to hours of the day or to a delivery window is checked by reading the trips and visits afterwards.

## Tell the member

- Speeds with their unit, and the converted threshold when you converted one.
- Visits as a table in local time: customer, arrival, departure, minutes, window, on time or not; a visit still going, marked as such.
- What was merged, dropped or estimated, and why.

## Common mistakes

- An mph threshold on a km/h field.
- Judging a window in UTC, or with last season's offset.
- Geofences so small that a parked van leaves them.
- Counting a drive-through as a visit.
- Calling one harsh-braking event a driver problem.
