# Power LED

This plugin lights an LED of your own, wired to the Pi, whenever and however
the Pi's green LED would light, and turns the green one off. It's for a
light on the front of a case, where the board's own LED can't be seen.

The Pi lights the LED itself, so it keeps working while AudioPi restarts.
On a Pi 5 the green LED stays lit while the Pi is running and goes dark for
a moment each time the SD card is read or written, and so does yours. On a
Pi 4 it's the other way round: dark, blinking on with the card's activity.

## The LED

Any ordinary LED and a resistor of 220 to 330 Ω. Wire it with the Pi turned
off:

| LED | Pi pin |
|---|---|
| + leg (anode, the longer leg) | 37 (GPIO26) |
| − leg (cathode), through the resistor | 39 (ground) |

You can use another pin for the + leg (see Settings). GPIO2 and 3 (where the
[OLED display](./oled-display.md) goes) and GPIO18 to 21 (used by DAC
boards) aren't offered. Don't pick a pin another plugin uses, such as the
[rotary encoder](./rotary-encoder.md)'s (GPIO17 and 27 by default, and 22 for its push button).

## Setting it up

1. Open **Plugins** and install Power LED.
2. Your LED lights the way the green LED did, and the green LED goes dark.

No restart is needed. Turn the plugin off or remove it and the green LED is
back.

The LED starts with AudioPi: while the Pi boots, the green LED lights as
usual and yours stays dark, until AudioPi has started. When you shut the Pi
down, your LED goes dark and stays dark while the Pi is off.

## Settings

In the plugin's card:

- LED pin: where the LED's + leg goes. Each choice shows the GPIO number
  and the pin on the header, e.g. GPIO26 (pin 37).

## If the LED doesn't look right

- If the card says the LED isn't set up yet and the message stays, check
  that no other plugin uses the same pin, then restart AudioPi
  (**Restart**, under the power icon next to the bell).
- If the card shows no problem, check the wiring: an LED put in the other
  way round doesn't light. AudioPi can't tell whether an LED is connected.
- If the LED glows faintly while the Pi is off, move its + leg to a pin
  from GPIO9 to GPIO27 and choose that pin in the card. GPIO0 to 8 are
  pulled up by the Pi when it's off, and that can be enough to light an
  LED a little.
