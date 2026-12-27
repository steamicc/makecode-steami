import unittest

from build import described, shortened
from translate import Unsupported, translate

HEAD = '''from steami import Buttons, Led, Screen
steami_buttons = Buttons()
steami_led = Led()
steami_screen = Screen()
'''


class Translate(unittest.TestCase):
    def test_endless_loop_becomes_forever(self):
        got = translate(HEAD + "import utime\nwhile True:\n    steami_led.toggle(Led.BLUE)\n    utime.sleep_ms(500)\n")
        self.assertEqual(got, 'forever(function () {\n    leds.toggleLed(LedColor.Blue)\n    pause(500)\n})\n')

    def test_names_of_buttons_in_a_list_become_buttons(self):
        got = translate(HEAD + "code = ['UP', 'A']\npressed = steami_buttons.wait_for_press()\nif pressed == code[0]:\n    print('yes')\n")
        self.assertIn('let code = [buttons.button(BoardButton.Up), buttons.button(BoardButton.A)]', got)
        self.assertIn('if (pressed == code[0])', got)

    def test_the_remainder_is_never_negative(self):
        self.assertIn('(x - 1 + 5) % 5', translate('x = 0\nx = (x - 1) % 5\nprint(x)\n'))
        self.assertIn('((a - b) % 3 + 3) % 3', translate('a = 1\nb = 2\nprint((a - b) % 3)\n'))
        self.assertIn('x = (x + 1) % 5', translate('x = 0\nx = (x + 1) % 5\nprint(x)\n'))

    def test_a_division_rounds_down(self):
        self.assertIn('Math.idiv(7, 2)', translate('print(7 // 2)\n'))
        self.assertIn('Math.floor(a / 2)', translate('a = -3\nprint(a // 2)\n'))

    def test_a_value_chosen_by_a_condition_becomes_if_else(self):
        got = translate("a = 1\nb = 'x' if a > 0 else 'y'\nprint(b)\n")
        self.assertIn('if (a > 0) {\n    b = "x"\n} else {\n    b = "y"\n}', got)

    def test_bits_become_divisions(self):
        self.assertIn('Math.idiv(a, 2 ** b) % 2', translate('a = 5\nb = 1\nprint((a >> b) & 1)\n'))

    def test_what_has_no_block_is_refused(self):
        with self.assertRaises(Unsupported):
            translate('import asyncio\n')


class Describe(unittest.TestCase):
    def test_keeps_what_the_program_does(self):
        about, hardware, credits = described('"""Titre.\n\nÉcrit comme les blocs le régénèrent, avec `steami.Radio`. Attendre « GO ! » puis '
                                             'appuyer. Plus simple que `main.py`.\n\nMatériel : la carte.\n\nLancer : `mpremote`.\n"""')
        self.assertEqual(about, ['Attendre « GO ! » puis appuyer.'])
        self.assertEqual(hardware, 'la carte.')
        self.assertEqual(credits, '')

    def test_keeps_the_licence_of_the_source(self):
        self.assertIn('CC BY-SA', described('"""Titre.\n\nD\'après une fiche, CC BY-SA 4.0. Allume la LED.\n"""')[2])

    def test_a_card_keeps_whole_sentences(self):
        self.assertEqual(shortened(['Un.', 'Deux.', 'x' * 300]), 'Un. Deux.')


if __name__ == '__main__':
    unittest.main()
