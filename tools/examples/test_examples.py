import unittest
from unittest import mock

from build import VARIANTS, code_sum, described, page, shortened, sums_of, translated, variant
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

    def test_a_condition_inside_a_text_becomes_if_else(self):
        got = translate("a = 1\nprint('LED {}'.format('on' if a > 0 else 'off'))\n")
        self.assertIn('if (a > 0) {\n    console.log("LED " + "on")\n} else {\n    console.log("LED " + "off")\n}', got)

    def test_a_rounded_number_in_a_text(self):
        got = translate("a = 1.25\nprint('{:.1f} V, {:.0f}'.format(a, a))\n")
        self.assertIn('Math.roundDecimals(a, 1) + " V, " + Math.round(a)', got)

    def test_a_variable_that_changes_by_a_number(self):
        self.assertIn('n += 1\n', translate('n = 0\nn = n + 1\nprint(n)\n'))
        self.assertIn('n += -1\n', translate('n = 0\nn = n - 1\nprint(n)\n'))
        self.assertIn('n += -2\n', translate('n = 0\nn -= 2\nprint(n)\n'))
        self.assertIn('n += a * 2\n', translate('n = 0\na = 3\nn = n + a * 2\nprint(n)\n'))
        # The blocks have no "change by" for a text, and would write 0 - a here.
        self.assertIn('t = t + "a"\n', translate("t = ''\nt = t + 'a'\nprint(t)\n"))
        self.assertIn('n = n - a\n', translate('n = 0\na = 3\nn = n - a\nprint(n)\n'))
        self.assertIn('n = n - a - 1\n', translate('n = 0\na = 3\nn = n - a - 1\nprint(n)\n'))

    def test_a_whole_number_in_a_list_is_not_cut(self):
        names = "import random\nnames = ['a', 'b']\n"
        self.assertIn('names[i]', translate(names + 'i = 0\ni = (i + 1) % len(names)\nprint(names[int(i)])\n'))
        self.assertIn('names[i]', translate(names + 'i = random.randint(0, 1)\nprint(names[int(i)])\n'))
        self.assertIn('names[Math.trunc(i)]', translate(names + 'i = 1\ni = i / 2\nprint(names[int(i)])\n'))
        self.assertIn('names[Math.trunc(i)]', translate(names + 'from steami import Distance\nd = Distance()\ni = d.read()\nprint(names[int(i)])\n'))

    def test_a_list_that_gets_a_decimal_number_is_cut(self):
        names = "names = ['a', 'b']\nplaces = [0]\n"
        self.assertIn('names[places[0]]', translate(names + 'print(names[int(places[0])])\n'))
        self.assertIn('names[Math.trunc(places[0])]', translate(names + 'places[0] = 0.5\nprint(names[int(places[0])])\n'))
        self.assertIn('names[Math.trunc(places[1])]', translate(names + 'places.append(0.5)\nprint(names[int(places[1])])\n'))

    def test_a_line_of_several_values_is_one_text(self):
        self.assertIn('console.log("Total : " + n + " mm")', translate("n = 2\nprint('Total :', n, 'mm')\n"))
        self.assertIn('console.log(n + " " + n)', translate('n = 2\nprint(n, n)\n'))
        self.assertIn('console.log("a b")', translate("print('a', 'b')\n"))
        # Two numbers side by side: one stays a text, or JavaScript adds them.
        self.assertIn('console.log(convertToText(n) + n)', translate("n = 2\nprint(f'{n}{n}')\n"))
        self.assertIn('console.log("Total : " + (n + 1))', translate("n = 2\nprint('Total :', n + 1)\n"))

    def test_a_button_asked_in_the_last_loop_becomes_an_event(self):
        loop = HEAD + "from time import sleep_ms\nn = 0\nwhile True:\n"
        got = translate(loop + "    if steami_buttons.was_pressed('A'):\n        n = n + 1\n        print(n)\n    sleep_ms(20)\n")
        self.assertIn('buttons.onEvent(BoardButton.A, ButtonEvent.Pressed, function () {\n    n += 1\n    console.log(n)\n})', got)
        self.assertNotIn('forever', got)               # it would only wait
        got = translate(loop + "    if steami_buttons.was_pressed('A') or steami_buttons.was_pressed('B'):\n        n = 1\n    elif steami_buttons.was_pressed('MENU'):\n        n = 2\n    print(n)\n    sleep_ms(20)\n")
        for button in ('A', 'B', 'Menu'): self.assertIn(f'buttons.onEvent(BoardButton.{button}, ButtonEvent.Pressed', got)
        self.assertIn('forever(function () {\n    console.log(n)\n    pause(20)\n})', got)
        got = translate(loop + "    if steami_buttons.was_pressed('A') and n < 5:\n        n += 1\n    print(n)\n")
        self.assertIn('ButtonEvent.Pressed, function () {\n    if (n < 5) {\n        n += 1\n    }\n})', got)

    def test_a_button_stays_in_the_loop_where_an_event_would_act_otherwise(self):
        def refused(loop, before=''):
            got = translate(HEAD + 'from time import sleep_ms\nfrom steami import tone\nn = 0\nm = 0\n' + before + 'while True:\n' + loop)
            self.assertNotIn('onEvent', got)
            self.assertIn('forever', got)
        press = "    if steami_buttons.was_pressed('A'):\n"
        refused(press + "        n = 1\n        sleep_ms(500)\n        n = 0\n    print(n)\n")                 # the action waits
        refused(press + "        slow()\n    print(n)\n", 'def slow():\n    sleep_ms(500)\n')
        refused(press + "        n = 1\n    else:\n        n = 2\n    print(n)\n")
        refused("    n = 0\n" + press + "        n = 5\n    print(n)\n")                                     # set again at each turn
        refused(press + "        n = 5\n    if n > 0:\n        tone(440, 40)\n        n -= 1\n    print(m)\n")   # in the middle of a turn
        refused(press + "        n = 1\n    if steami_buttons.get_presses('A') > 2:\n        print(n)\n")      # read twice
        refused(press + "        n = 1\n    print(n)\n", 'sleep_ms(2000)\n')                                # a press during the start

    def test_an_event_still_counts_for_the_sign_of_a_number(self):
        got = translate(HEAD + "n = 0\nwhile True:\n    if steami_buttons.was_pressed('A'):\n        n = n - 1\n    print(n % 5)\n")
        self.assertIn('(n % 5 + 5) % 5', got)

    def test_a_text_without_a_new_line(self):
        self.assertIn('console.write(".")', translate("print('.', end='')\n"))
        self.assertIn('console.logValue("Malades", malades)', translate("malades = 3\nprint('@Graph:Malades:' + str(malades) + '|')\n"))
        self.assertEqual('music.playTone(440, 100)', translate('from steami import tone\nfrom time import sleep_ms\ntone(440, 100)\nsleep_ms(100)\n').strip())
        self.assertIn('music.tone(440, 100)\npause(130)', translate('from steami import tone\nfrom time import sleep_ms\ntone(440, 100)\nsleep_ms(130)\n'))

    def test_a_light_in_a_variable(self):
        got = translate(HEAD + "def blink(couleur):\n    steami_led.on(couleur)\nblink(Led.RED)\n")
        self.assertIn('leds.setLight(couleur, true)', got)
        self.assertIn('blink(leds.light(LedColor.Red))', got)

    def test_a_button_given_to_a_function_makes_one_function_for_each(self):
        got = translate(HEAD + "def seen(button):\n    return steami_buttons.is_pressed(button)\nif seen('A') or seen('B'):\n    print('yes')\n")
        self.assertIn('function seen_a()', got)
        self.assertIn('if (seen_a() || seen_b())', got)

    def test_a_pin_with_a_pull(self):
        got = translate("from machine import Pin\nfrom time import ticks_diff, ticks_ms\np = Pin('P1', Pin.IN, Pin.PULL_UP)\nt = ticks_ms()\nprint(p.value(), ticks_diff(ticks_ms(), t))\n")
        self.assertIn('edge.setPull(EdgePin.P1, EdgePull.Up)', got)
        self.assertIn('edge.read(EdgePin.P1)', got)
        self.assertIn('control.millis() - t', got)

    def test_a_list_that_only_a_function_uses_stays_global(self):
        got = translate('from time import sleep\nvalues = []\ndef add(x):\n    values.append(x)\n    return len(values)\nadd(1)\nprint(add(2))\n')
        self.assertIn('let values: number[] = []\nvalues = []\n', got)
        got = translate('values = []\nvalues.append(1)\nprint(len(values))\n')
        self.assertNotIn('\nvalues = []', got)

    def test_a_zero_that_only_the_loop_reads_gets_a_block(self):
        got = translate(HEAD + "LOW = 0\ncount = 0\nwhile True:\n    count += 1\n    print(LOW + count)\n")
        self.assertIn('let LOW = 0\nLOW = 0\n', got)
        self.assertNotIn('\ncount = 0\n', got)

    def test_a_jacdac_servo(self):
        got = translate('from jacdac import Servo\njacdac_servo_2 = Servo(output=2)\nOPEN = 90\njacdac_servo_2.set_angle(OPEN)\njacdac_servo_2.set_angle(0)\n')
        self.assertIn('modules.servo2.setAngle(', got)
        self.assertIn('modules.servo2.setAngle(0)', got)
        for source in ('from jacdac import Button\n', 'from jacdac import Servo\ns = Servo()\n',
                       'from jacdac import Servo\ns = Servo(output=1)\ns.off()\n'):
            with self.assertRaises(Unsupported):
                translate(source)

    def test_the_page_of_a_jacdac_servo_adds_the_extension(self):
        example = {'id': 'a/b', 'title': 'T'}
        self.assertIn('```package\njacdac-servo\n```', page('v1', example, 'modules.servo1.setAngle(0)\n', ['A.'], '', ''))
        self.assertNotIn('```package', page('v1', example, 'pause(1)\n', ['A.'], '', ''))

    def test_the_names_imported_from_a_module(self):
        got = translate("from random import choice, randint\nfrom math import isnan, sqrt as root\nnames = ['a', 'b']\nx = randint(1, 6)\nif isnan(x):\n    print(choice(names))\nprint(root(x))\n")
        self.assertIn('x = randint(1, 6)', got)
        self.assertIn('if (x != x)', got)
        self.assertIn('names._pickRandom()', got)
        self.assertIn('Math.sqrt(x)', got)

    def test_a_rounded_number_in_a_text_with_f(self):
        self.assertIn('Math.roundDecimals(a, 1) + " V, " + Math.round(a)', translate("a = 1.25\nprint(f'{a:.1f} V, {a:.0f}')\n"))
        with self.assertRaises(Unsupported):
            translate("a = 5\nprint(f'{a:03d}')\n")

    def test_a_list_of_pairs(self):
        got = translate("from time import sleep_ms\nfrom steami import tone\nDO = 262\nsong = [(DO, 200), (330, 400)]\ndef play(notes):\n    for hertz, ms in notes:\n        tone(hertz, ms)\n        sleep_ms(ms + 30)\nplay(song)\n")
        self.assertIn('let song = [[DO, 200], [330, 400]]', got)
        self.assertIn('for (let paire of notes) {\n        hertz = paire[0]\n        ms = paire[1]\n', got)
        with self.assertRaises(Unsupported):           # a list of blocks has one type
            translate("for name, ms in [('a', 1), ('b', 2)]:\n    print(name, ms)\n")

    def test_the_axes_of_a_reading(self):
        head = 'from steami import Accelerometer, Color\nacc = Accelerometer()\ncolor = Color()\n'
        got = translate(head + 'x, y, z = acc.read()\nr, g, b = color.read()\nprint(x, y, z, r, g, b)\n')
        for one in ('x = sensors.acceleration(BoardAxis.X)', 'z = sensors.acceleration(BoardAxis.Z)', 'g = sensors.colorChannel(LightChannel.Green)'): self.assertIn(one, got)
        got = translate(head + 'while True:\n    a = acc.read()\n    print(a.x + a.z)\n')
        self.assertIn('a_x = sensors.acceleration(BoardAxis.X)', got)
        self.assertIn('console.log(a_x + a_z)', got)
        self.assertNotIn('a_y', got)
        with self.assertRaises(Unsupported):
            translate(head + 'a = acc.read()\nprint(a)\n')

    def test_the_analog_pins_of_micropython(self):
        got = translate("from machine import ADC, PWM, Pin\npot = ADC(Pin('P3'))\nled = PWM(Pin('P10'), freq=1000, duty_u16=0)\nwhile True:\n    v = pot.read_u16()\n    led.duty_u16(v)\n")
        self.assertIn('v = edge.readAnalog(EdgeAnalogPin.P3) * 64', got)
        self.assertIn('edge.writeAnalog(EdgePwmPin.P10, v / 64)', got)
        with self.assertRaises(Unsupported):
            translate("from machine import ADC, Pin\npot = ADC(Pin('P5'))\nprint(pot.read_u16())\n")

    def test_two_values_on_the_screen_keep_their_places(self):
        got = translate(HEAD + "steami_screen.value(21, unit='C', at='W', label='T')\nsteami_screen.value(40, at='E')\nsteami_screen.value('ok', at='N')\n")
        self.assertIn('screen.value(21, "C", "T", ScreenPlace.Left)', got)
        self.assertIn('screen.value(40, "", "", ScreenPlace.Right)', got)
        self.assertIn('screen.text("ok", ScreenPlace.Top, 2)', got)

    def test_the_screen_shows_the_decimals_that_the_program_keeps(self):
        got = translate(HEAD + "a = 1.234\nwhile True:\n    steami_screen.value(round(a, 2), unit='g')\n    a = a + 1\n")
        self.assertEqual(got.count('screen.setDecimals(2)'), 1)
        self.assertLess(got.index('screen.setDecimals(2)'), got.index('forever('))
        self.assertIn('screen.setDecimals(3)', translate(HEAD + "a = 1.5\nsteami_screen.value('{:.3f}'.format(a))\n"))
        # One decimal is what the screen shows by itself, and a whole number has to stay whole.
        self.assertNotIn('setDecimals', translate(HEAD + "a = 1.5\nsteami_screen.value(round(a, 1))\n"))
        self.assertNotIn('setDecimals', translate(HEAD + "a = 1.5\nsteami_screen.value(round(a, 2), at='W')\nsteami_screen.value(3, at='E')\n"))

    def test_a_graph_with_named_limits_and_the_name_of_a_chip(self):
        got = translate(HEAD + "from steami import Pressure\np = Pressure()\nlast = [1, 2]\nsteami_screen.graph(last, min_val=0, max_val=50)\nsteami_screen.subtitle(p.chip())\n")
        self.assertIn('screen.graph(last, 0, 50)', got)
        self.assertIn('sensors.about(SensorDetail.Chip, BoardSensor.Pressure)', got)

    def test_a_program_that_stops_without_its_sensor(self):
        got = translate("from steami import Distance\nd = Distance()\nif not d.begin():\n    print('absent')\n    raise SystemExit\nwhile True:\n    print(d.read())\n")
        self.assertIn('    console.log("absent")\n    while (true) {\n        pause(1000)\n    }\n}\nforever(', got)
        with self.assertRaises(Unsupported):
            translate("x = 1\nif x > 2:\n    raise ValueError('x')\n")

    def test_a_record_that_does_not_exist_yet(self):
        got = translate("best = None\nwhile True:\n    gap = abs(3 - 5)\n    if best is None or gap < best:\n        best = gap\n")
        self.assertIn('best = -1', got)
        self.assertIn('if (best == -1 || gap < best)', got)
        with self.assertRaises(Unsupported):           # -1 could be a real value
            translate("best = None\nwhile True:\n    gap = 3 - 5\n    if best is None or gap < best:\n        best = gap\n")

    def test_a_press_to_forget(self):                  # a value alone on its line is no block
        got = translate(HEAD + "from time import sleep_ms\nwhile True:\n    sleep_ms(2000)\n    steami_buttons.was_pressed('A')\n")
        self.assertIn('    if (buttons.check(BoardButton.A, ButtonState.WasPressed)) {\n    }\n', got)

    def test_texts_between_brackets_are_no_colour(self):
        with self.assertRaises(Unsupported):
            translate("for x in ('a', 'b', 'c'):\n    print(x)\n")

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


class Variants(unittest.TestCase):
    def test_each_one_keeps_the_sum_of_its_original(self):
        files = list(VARIANTS.rglob('*.ts'))
        self.assertTrue(files)
        for path in files:
            program, _ = variant(path.relative_to(VARIANTS).with_suffix('').as_posix())
            self.assertNotIn('Written by hand', program)
            self.assertTrue(program.endswith('\n'))

    def test_a_variant_may_come_from_either_program_of_the_example(self):
        class Files:
            def __init__(self, **texts): self.texts = texts
            def namelist(self): return [f'examples/projets/boule-magique/{n}.py' for n in self.texts]
            def read(self, path): return self.texts[path.rsplit('/', 1)[1][:-3]].encode()
        real = variant('projets/boule-magique')[1]
        self.assertEqual(sums_of(Files(**{'main': 'x = 1\n', 'main-vittascience': 'x = 2\n'}), 'projets/boule-magique'), [code_sum('x = 2\n'), code_sum('x = 1\n')])
        self.assertNotIn(real, sums_of(Files(main='x = 1\n'), 'projets/boule-magique'))
        # What the page says comes from the program that the variant was written from.
        code = '"""Titre.\n\nCelui-ci."""\n\nx = 1\n'
        files = Files(**{'main': code, 'main-vittascience': 'x = 2\n'})
        with mock.patch('build.variant', return_value=('pause(1)\n', code_sum(code))):
            self.assertEqual(translated(files, 'projets/boule-magique'), ('pause(1)\n', code))

    def test_only_the_code_counts_in_the_sum(self):
        self.assertEqual(code_sum('"""Titre.\n\nTexte.\n"""\n\nx = 1\n'), code_sum('"""Autre titre."""\n\nx = 1\n'))
        self.assertNotEqual(code_sum('"""Titre."""\nx = 1\n'), code_sum('"""Titre."""\nx = 2\n'))

    def test_the_page_says_how_the_program_was_written(self):
        said = lambda i: page('v1.0.0', {'id': i, 'title': 'T'}, 'x\n', ['A.'], '', '')
        self.assertIn('Programme écrit pour les blocs', said('projets/boule-magique'))
        self.assertIn('Programme traduit automatiquement', said('bases/variables'))
        self.assertIn('micropython-steami-sample/tree/v1.0.0/examples/projets/boule-magique', said('projets/boule-magique'))


if __name__ == '__main__':
    unittest.main()
