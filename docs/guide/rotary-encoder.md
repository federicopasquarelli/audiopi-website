# Rotary encoder

This plugin turns AudioPi's volume with a knob wired to the Pi: a rotary
encoder. Turn it clockwise for louder, anticlockwise for quieter. It works
whatever is playing (your library, Spotify, AirPlay, Bluetooth or the radio),
the same as the volume slider in the app.

The knob's push button isn't used yet.

## The encoder

Any mechanical rotary encoder with two signal pins works: the common KY-040
modules, or a bare encoder. Wire it with the Pi turned off:

| Encoder pin | Pi pin |
|---|---|
| GND | 6 (ground) |
| CLK (A) | 11 (GPIO17) |
| DT (B) | 13 (GPIO27) |

The module's `+` pin can stay unconnected: the Pi's own pull-up resistors
are used. Its `SW` pin is the push button, which isn't used yet.

You can use other pins (see Settings). GPIO2 and 3 (where the
[OLED display](./oled-display.md) goes) and GPIO18 to 21 (used by DAC
boards) aren't offered, so the encoder can sit next to them.

## Setting it up

1. Open **Plugins** and install Rotary encoder.
2. Turn the knob. The volume moves in the app as you turn.

No restart is needed. If the card says the encoder isn't set up yet and the
message stays, restart AudioPi
(**Restart**, under the power icon next to the bell).

## Settings

In the plugin's card:

- CLK pin and DT pin: where the encoder's two signal wires go. Each choice
  shows the GPIO number and the pin on the header, e.g. GPIO17 (pin 11).
- Volume step: how much one click of the knob changes the volume, out of
  100: 1, 2 (the default) or 5.
- Reverse direction: for a knob that turns the volume down when you turn it
  clockwise. Some encoders have CLK and DT the other way round; this saves
  swapping the wires.

## If the knob does nothing

- The card says what's wrong when it can't use the encoder: the same pin
  chosen for CLK and DT, or an encoder that isn't set up yet.
- If the card shows no problem but turning does nothing, check the three
  wires and the pins chosen. AudioPi can't tell whether a knob is connected,
  so the card can't warn about the wiring.
- If the volume jumps by two clicks at a time, or only moves every other
  click, your encoder counts differently; set a smaller step for now.
