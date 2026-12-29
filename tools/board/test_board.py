import json
import re
import unittest
from pathlib import Path

STEAMI = Path(__file__).resolve().parents[2] / 'pxt-steami'
BOARD = json.loads((STEAMI / 'pxtarget.json').read_text())['simulator']['boardDefinition']
EDGE = (STEAMI / 'libs/core/edge.ts').read_text()


def pins(enum):
    return re.findall(r'^    (P\d+) = \d+', re.search(rf'enum {enum} {{(.*?)^}}', EDGE, re.DOTALL | re.MULTILINE)[1],
                      re.MULTILINE)


class Board(unittest.TestCase):
    """The board definition names the same pins as the blocks."""

    def test_each_pin_has_a_place(self):
        self.assertEqual(sorted(BOARD['gpioPinMap']), sorted(pins('EdgePin')))
        self.assertEqual(sorted(pin for block in BOARD['gpioPinBlocks'] for pin in block), sorted(pins('EdgePin')))

    def test_the_pins_that_measure_a_voltage(self):
        self.assertEqual(sorted(BOARD['analogInPins']), sorted(pins('EdgeAnalogPin')))

    def test_the_buses(self):
        # The schematic of the V1c, page 14; the V1a and the V1b have the same connector.
        self.assertEqual(BOARD['i2cPins'], {'SDA': 'P20', 'SCL': 'P19'})
        self.assertEqual(BOARD['spiPins'], {'MOSI': 'P15', 'MISO': 'P14', 'SCK': 'P13'})


if __name__ == '__main__':
    unittest.main()
