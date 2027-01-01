---
name: narlinx-lorawan-payloads
description: 'Read a device maker payload document and turn it into a decoder and command encoders: LoRaWAN ports, byte order, signed values, scales, bit flags, TLV frames, invalid-value markers, battery tables, network server envelopes (The Things Stack, ChirpStack, a gateway of its own) and when a Class A device receives a downlink. Use when onboarding a device type from its documents or samples, checking a decoder against samples, or explaining why a command has not reached a device yet.'
license: Apache-2.0
---

# LoRaWAN and binary payloads

Use this skill to read a maker's payload document, decode its frames exactly, build the bytes of its commands, and say when a command will reach the device. Most of it applies to any binary frame (NB-IoT, Sigfox, a relay that posts hex), not only LoRaWAN.

## Read the document first

A payload document (or integration guide) normally holds:

- the uplink frames and how to tell them apart: the port, a type byte, or the length;
- for each value: its offset, size in bytes, signed or unsigned, byte order, scale and offset, and unit;
- markers for "no reading" (such as `0x7FFF` or `0xFFFF`) and status flags;
- the downlink commands: their port, command byte and parameters;
- battery notes, often a table from millivolts to percent;
- sample payloads with their decoded values;
- the firmware version it describes, and a changelog.

Rules:

- Never guess a layout. Without the document or samples with known values, ask the member for them, or find the maker's own published document for the exact model and firmware.
- Note the firmware version. Formats change between versions; a decoder written for one version can read another one's bytes as nonsense without failing.
- LoRaWAN keys (AppKey, NwkKey, AppSKey, NwkSKey) are secrets for the network server only. Never copy one into a record, a note or an answer.

## The frame on the air

- **Ports (FPort):** 0 carries MAC commands only, never application data; 1 to 223 are the application's; 224 is the test protocol; 225 to 255 are reserved. Makers often use the port to tell frame types apart (data on one port, configuration replies on another). Tell frames apart by their bytes; use the port only when two kinds cannot be told apart by their bytes. A port the document names is the device's default, which the network may change: never refuse a frame for its port alone, and name that port in the reply.
- **Size:** payloads are small. In EU868 the largest application payload is 51 bytes at the slowest rates (DR0 to DR2) and 222 bytes at DR4 and above; in US915 it is 11 bytes at uplink DR0. A device far from a gateway sends at a slow rate, so some makers send shorter frames there.
- **Frame counter (FCnt):** several gateways can hear one uplink, and the network server removes those duplicates. A counter seen twice in the data usually means a retransmitted uplink, not a new reading; a counter that falls back to 0 means the device restarted or joined the network again.

## Envelopes: where the bytes are

The network server, or a gateway of the member's own, wraps the bytes in JSON. Find the bytes, the port, the device id and the time:

| Source                | Bytes                                    | Port                    | Device id                | Time                                        |
| --------------------- | ---------------------------------------- | ----------------------- | ------------------------ | ------------------------------------------- |
| The Things Stack (v3) | `uplink_message.frm_payload`, base64     | `uplink_message.f_port` | `end_device_ids.dev_eui` | `received_at`, when the network received it |
| ChirpStack (v4)       | `data`, base64                           | `fPort`                 | `deviceInfo.devEui`      | `time`                                      |
| A gateway or relay    | As its document says, often a hex string | Often `port`            | Often in the URL or body | Its own field, if any                       |

- **Base64 or hex.** Hex uses only `0-9` and `a-f` in pairs; base64 also uses other letters, `+`, `/` and `=` padding. A short string can be valid as both (`0102`), so decode a sample with known values both ways and keep the one that matches.
- **Already decoded.** The Things Stack may add `decoded_payload` from its own formatter. It works, but depends on how that network is set up; decoding the bytes yourself keeps the profile independent of it.
- **Time.** The envelope's time is when the network received the uplink, not when the device measured. When the payload carries its own measurement time, use that as the reading's time. Otherwise the network's time is closer to the truth than the time the platform received it, because a gateway or integration can deliver a backlog late.

## Reading bytes

In a Narlinx decoder, `ctx.helpers.bytes.fromHex` and `fromBase64` turn the text into a plain array of numbers from 0 to 255 (the engine has no `Buffer`). These helpers read values from such an array:

```javascript
const i8 = (b, i) => (b[i] > 0x7f ? b[i] - 0x100 : b[i]);
const u16be = (b, i) => (b[i] << 8) | b[i + 1];
const u16le = (b, i) => b[i] | (b[i + 1] << 8);
const i16be = (b, i) => {
  const v = u16be(b, i);
  return v > 0x7fff ? v - 0x10000 : v;
};
const i16le = (b, i) => {
  const v = u16le(b, i);
  return v > 0x7fff ? v - 0x10000 : v;
};
const u32be = (b, i) =>
  ((b[i] << 24) | (b[i + 1] << 16) | (b[i + 2] << 8) | b[i + 3]) >>> 0;
const i32be = (b, i) =>
  (b[i] << 24) | (b[i + 1] << 16) | (b[i + 2] << 8) | b[i + 3];
const f32 = (b, i, littleEndian) =>
  new DataView(Uint8Array.from(b.slice(i, i + 4)).buffer).getFloat32(
    0,
    littleEndian,
  );
const bit = (byte, n) => (byte >> n) & 1;
```

- **Byte order.** Big-endian (also "MSB first", "network order", "Motorola") puts the most significant byte first; little-endian ("LSB first", "Intel") puts it last. A document can mix them: integers big-endian, floats little-endian. When it is unclear, decode a sample with a known value both ways; only one matches.
- **Signed values.** Temperatures, coordinates, accelerations and offsets are usually signed (two's complement); counters, battery millivolts and distances usually unsigned. A cold temperature read as unsigned turns into a huge number: `FF 38` is −200 signed and 65336 unsigned, so −2.00 °C at a scale of 0.01 shows as 653.36 °C.
- **Scale and offset.** The value is the raw number times the scale, plus the offset: `× 0.1`, `× 0.01`, coordinates `× 1e-7` or `× 1e-6`, or `(raw − 400) / 10`. Check units too: mV or V, hPa or Pa, minutes or seconds.
- **Bit flags.** Bit 0 is normally the least significant bit (`0x01`), but some documents number bits from the left; check with a sample. Values can also be packed across bytes, such as two 12-bit numbers in three bytes.
- **Floats.** Read IEEE 754 floats with `f32`, in the byte order the document gives. Compare them with the samples within a small tolerance, not exactly.

### Frames made of tags

Some frames are a list of items, each with a tag (and often a length) before its value. Read them in a loop, and skip unknown tags by their length:

```javascript
const out = {};
let i = 0;
while (i + 2 <= b.length) {
  const tag = b[i];
  const length = b[i + 1];
  const value = b.slice(i + 2, i + 2 + length);
  if (value.length < length) break; // a cut-off frame: keep what was read
  if (tag === 0x01 && length === 2) out.temperature = i16be(value, 0) / 100;
  if (tag === 0x02 && length === 2) out.level = u16be(value, 0);
  i += 2 + length;
}
```

- Check each tag's length against the document before reading its value: a tag with an unexpected length is a fault to report, not a value.
- Without a length byte, each tag's size comes from the document. An unknown tag then cannot be skipped: stop reading and say which tag was unknown.
- Some makers put two bytes before each value (a channel and a type). The same loop works with that table.
- A tag the document says to ignore is still read past by its size.

### Values that are not readings

- **Markers.** A document may say `0x7FFF`, `0x8000`, `0xFFFF` or `0xFF` means "no reading", "probe not connected" or "out of range". A distance sensor may send 0 when it heard no echo. Leave such a value out of the result. Never return 0 or the raw marker, which would show as a real reading.
- **Times in the payload.** Check the epoch and the unit: Unix seconds or milliseconds, or seconds from another start such as 2000-01-01. GPS time starts on 1980-01-06 and runs ahead of UTC by the leap seconds (18 s since 2017).
- **History frames.** A frame can hold several readings with their times, such as values buffered while the device had no coverage. Narlinx stores one value per field from each uplink: keep the newest unless the member said otherwise, and say which you kept.
- **Versions in one fleet.** When firmware versions send different frames, tell them apart by a version or type byte or the length (the port only when the bytes cannot), and keep the older ones working. A frame the decoder does not recognise should fail loudly or return nothing, never be read with the wrong layout.

### Battery tables

When the document gives a table from millivolts to percent, interpolate linearly between its points and clamp to its ends:

```javascript
// [millivolts, percent], highest first, as the document gives them.
function interpolate(table, x) {
  if (x >= table[0][0]) return table[0][1];
  for (let k = 1; k < table.length; k += 1) {
    const [x0, y0] = table[k - 1];
    const [x1, y1] = table[k];
    if (x >= x1) return y0 + ((x - x0) * (y1 - y0)) / (x1 - x0);
  }
  return table[table.length - 1][1];
}
```

A percent worked out from voltage is coarse. Lithium primary cells hold a nearly flat voltage for most of their life and drop late, and cold lowers the voltage for a while. Treat a battery percent as a guide and watch its trend.

## Commands back to the device

- Build the bytes from the document's downlink section: the port, the command byte, then each parameter with its size, byte order and scale. For example, a command `0x05` followed by a little-endian 16-bit number of minutes gives `05 1E 00` for 30 minutes.
- Check each command against the document's examples byte for byte before anyone sends it.
- Send the body in the form the integration expects: hex or base64, with the port. The Things Stack queues downlinks with `f_port` and a base64 `frm_payload`.
- Keep downlinks small and rare. A downlink must fit the rate it is sent at (51 bytes at EU868's slowest rates). Radio time is limited by duty cycle in Europe, and public networks limit downlinks: The Things Network's fair use policy allows 10 a day per device.
- A confirmed downlink asks the device to acknowledge it, which costs more radio time. Many devices confirm a command only by a later uplink that shows the new setting.

## When a command reaches the device

LoRaWAN devices come in three classes:

- **Class A** (almost all battery devices): after each uplink the device opens two short receive windows, RX1 and RX2, seconds after the uplink, then sleeps. The network can only send a downlink in those windows, so a queued downlink waits for the device's next uplink. A device that reports every six hours may wait six hours.
- **Class B:** also opens receive slots at times set by gateway beacons. Shorter waits, shorter battery life.
- **Class C:** listens all the time except while sending. Downlinks arrive almost at once, so these devices are usually mains-powered.

The usual path of a command to a Class A device behind a network server:

1. The platform holds the command until the device's next uplink.
2. The integration that posted that uplink takes the command and queues it at the network server as a downlink.
3. By then that uplink's receive windows have usually closed, so the network server sends it after the following uplink.
4. The device acts on it. A new reporting interval often starts only after its current sleep ends, and its result, if it sends one, comes with a later uplink.

So allow up to about two reporting intervals before calling a command late. NB-IoT devices in power-saving mode are similar: they take commands only when they wake to send.

## Check a decoder against the document

1. Decode every sample in the document and compare every value: integers exactly, scaled numbers to the document's printed precision, floats within a small tolerance (a float32 holds only about 7 significant digits).
2. Include the edge samples: a negative temperature, each marker, each frame type and port, the largest values.
3. When a sample disagrees with the byte table, do not pick one quietly: tell the member which sample and which value, and test with a live uplink if one exists.
4. After the first real uplinks, read the decoded values against what the member expects (a room is not at 650 °C; a parked van does not move 200 km).

## In Narlinx

- A decoder runs on each uplink as it arrives and returns a plain object; fields pick values from it by key. A value the decoder leaves out is stored as no reading, which is what a marker should become.
- A reading's time comes from the field with the sample-time role: the payload's own measurement time, or the network's receive time when that is all the envelope carries, never another time it carries (a boot, a schedule). Keep the role on it, also when the member calls it the receive time, unless they ask or its clock is wrong; without it each reading takes the time it reached Narlinx, and a backlog lands at the wrong time.
- Changing a decoder does not decode stored uplinks again: readings stored with the old decoder stay as they are. True values for that period can be worked out in a report from the raw frames still readable; older ones are archived.
- Narlinx finds a device by its DevEUI, MAC address, Sigfox ID, IMEI or ICCID in any letter case. Give these in one form all the same, a DevEUI as its 16 hex digits in capitals without separators (`0a:1b:2c:…` becomes `0A1B2C…`): Narlinx stores them that way. An ID of the member's own scheme (`custom`) must match letter by letter, so the integration has to send it exactly as stored.
- A command waits in Narlinx until the device next reports, unless its profile pushes commands to a callback address. Behind a network server, the integration must take the commands and queue them as downlinks.

## Tell the member

- Per model, which document, page or repository the decoder follows, with its address (an attached file by its name; never a guessed address), the firmware version it describes or that it names none, and any frame or tag it does not read yet.
- For a format change in the field: each frame kind's length in bytes and the byte that tells them apart, with one frame of each in hex, before asking for a document.
- How each sample decoded, and any sample that disagreed with the document.
- For a command: the exact bytes, the port, and when the device will get it (at its next uplinks, not now).

## Common mistakes

- Reading a signed value as unsigned, or the wrong byte order: the numbers look plausible until the weather turns cold.
- A scale off by ten, or millivolts taken as volts.
- Decoding a "no reading" marker as 0.
- Using the receive time when the payload carries its own measurement time.
- Inventing a layout, or a command's bytes, without the document.
- Promising that a command to a sleeping device takes effect now.
- Copying a LoRaWAN key into a record or an answer.
