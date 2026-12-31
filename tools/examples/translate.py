"""Translate the examples written with the functional blocks of Vittascience into MakeCode TypeScript.

The programs are those of micropython-steami-sample. What has no equivalent raises Unsupported, with
the reason: the example is then left out, never published half right.
"""
import ast
import copy
import json
import re

from ordinary import ordinary

def tidy(lines):
    """A sound and the pause as long as it: one block that waits. A graph needs no pause after it."""
    out = []
    for line in lines:
        before = out[-1] if out else ''
        if not isinstance(line, str) or not isinstance(before, str):   # a mark of the translator
            out.append(line)
            continue
        if (m := re.fullmatch(r'( *)music\.tone\((.+), ([^,]+)\)', before)) and line == f'{m[1]}pause({m[3]})':
            out[-1] = f'{m[1]}music.playTone({m[2]}, {m[3]})'
        elif not (line.strip() == 'pause(50)' and 'console.logValue(' in before): out.append(line)
    return out

class Unsupported(Exception): pass
def no(why, node=None): raise Unsupported(why)

N, S, B = 'number', 'string', 'boolean'
PINS = {'P7', 'P10', 'P11'}
ANALOG = {'P0', 'P1', 'P2', 'P3', 'P4', 'P10'}
SENSOR = {
    ('Temperature', 'read'): ('sensors.temperature()', N), ('Humidity', 'read'): ('sensors.humidity()', N),
    ('Humidity', 'dew_point'): ('sensors.dewPoint()', N),
    ('Pressure', 'read'): ('sensors.pressure()', N), ('Pressure', 'altitude'): ('sensors.altitude({0})', N),
    ('Distance', 'read'): ('sensors.distance(DistanceUnit.Millimeters)', N),
    ('Proximity', 'is_near'): ('sensors.isNear({0})', B),
    ('Accelerometer', 'is_shaken'): ('sensors.isShaken({0})', B), ('Accelerometer', 'is_falling'): ('sensors.isFalling({0})', B),
    ('Compass', 'heading'): ('sensors.heading()', N), ('Compass', 'direction'): ('sensors.direction()', S),
    ('Compass', 'heading_tilt_compensated'): ('sensors.heading(true)', N), ('Accelerometer', 'orientation'): ('sensors.position()', 'position'),
    ('Gesture', 'read'): ('sensors.gestureName(sensors.waitForGesture(50))', S),
    ('Microphone', 'read'): ('sensors.soundLevel()', N), ('Microphone', 'is_loud'): ('sensors.isLoud({0})', B), ('Microphone', 'level_ready'): ('sensors.isSoundReady()', B),
    ('Microphone', 'frequency'): ('sensors.soundFrequency({0})', N), ('Microphone', 'set_window'): ('sensors.setSoundWindow({0})', None),
    ('Battery', 'percent'): ('sensors.battery(BatteryValue.Charge)', N), ('Battery', 'voltage'): ('sensors.battery(BatteryValue.Voltage)', N),
    ('Battery', 'current'): ('sensors.battery(BatteryValue.Current)', N), ('Battery', 'is_charging'): ('sensors.isCharging()', B),
    ('Light', 'read'): ('sensors.light()', N), ('Color', 'red'): ('sensors.colorChannel(LightChannel.Red)', N),
    ('Color', 'green'): ('sensors.colorChannel(LightChannel.Green)', N), ('Color', 'blue'): ('sensors.colorChannel(LightChannel.Blue)', N),
    ('UsbFile', 'set_name'): ('usbFile.setName({0}, {1})', None), ('UsbFile', 'write_line'): ('usbFile.writeLine({0})', None),
    ('UsbFile', 'clear'): ('usbFile.clear()', None), ('UsbFile', 'is_empty'): ('usbFile.isEmpty()', B),
    ('Radio', 'name'): ('radio.name()', S), ('Radio', 'set_group'): ('radio.setGroup({0})', None),
    ('Radio', 'set_interval'): ('radio.setInterval({0})', None), ('Radio', 'stop_advertising'): ('radio.stopAnnouncing()', None),
    ('Radio', 'received'): ('radio.hasNews({0})', B),
    ('Radio', 'devices'): ('radio.boardsNearby()', S + '[]'), ('Radio', 'rssi'): ('radio.signal({0})', N),
}
for k, a in (('Accelerometer', 'acceleration'), ('Gyroscope', 'rotation'), ('Magnetometer', 'magneticField')):
    for m, x in (('x', 'X'), ('y', 'Y'), ('z', 'Z'), ('strength', 'Strength')):
        SENSOR[k, m] = (f'sensors.{a}(BoardAxis.{x})', N)
POSITIONS = {'screen_up': 'ScreenUp', 'screen_down': 'ScreenDown', 'top_down': 'TopDown', 'bottom_down': 'BottomDown',
             'top_edge_down': 'TopDown', 'bottom_edge_down': 'BottomDown', 'left_edge_down': 'LeftDown', 'right_edge_down': 'RightDown',
             'left_down': 'LeftDown', 'right_down': 'RightDown', 'moving': 'Moving'}
PLACES = {'CENTER': 'Center', 'N': 'Top', 'S': 'Bottom', 'E': 'Right', 'W': 'Left', 'NE': 'TopRight', 'NW': 'TopLeft', 'SE': 'BottomRight', 'SW': 'BottomLeft'}
BUTTONS = {'A': 'A', 'B': 'B', 'MENU': 'Menu', 'UP': 'Up', 'DOWN': 'Down', 'LEFT': 'Left', 'RIGHT': 'Right'}
MATH = {'fabs': 'abs', 'sqrt': 'sqrt', 'cos': 'cos', 'sin': 'sin', 'tan': 'tan', 'atan2': 'atan2', 'log': 'naturalLog', 'exp': 'exp', 'floor': 'floor', 'ceil': 'ceil', 'pow': 'pow', 'atan': 'atan', 'acos': 'acos', 'asin': 'asin'}
CLASSES = {c for c, _ in SENSOR} | {'Screen', 'Buttons', 'Led', 'Radio', 'Gesture'}
STATIC = {'Steami', 'Function', 'Pad'}
CALIBRATED = {'magnetometer': 'Magnetometer', 'accelerometer': 'Accelerometer', 'microphone': 'Microphone'}
COLORS = {'BLACK': '0x000000', 'DARK': '0x666666', 'GRAY': '0x999999', 'LIGHT': '0xbbbbbb', 'WHITE': '0xffffff', 'GREEN': '0x77ff77',
          'RED': '0xff5555', 'BLUE': '0x5555ff', 'YELLOW': '0xffff55'}
LIBRARIES = {'steami', 'steami_screen', 'pyb', 'utime', 'time', 'random', 'math', 'machine', 'jacdac'}
RESERVED = {'screen', 'radio', 'music', 'sensors', 'buttons', 'leds', 'pads', 'edge', 'console', 'control', 'steami', 'usbFile', 'loops', 'forever', 'pause', 'input', 'pins',
            'note', 'let', 'new', 'function', 'var', 'case', 'switch', 'default', 'this', 'class', 'enum', 'void', 'text', 'config', 'serial', 'game', 'images', 'light', 'storage', 'settings', 'range', 'helpers', 'jacdac', 'modules', 'do', 'delete', 'typeof', 'export', 'const', 'Math', 'Array', 'String', 'Number', 'melody'}

def number(t): return re.sub('button|position', N, t)
def replaced(node, old, new):
    """A copy of the tree with another node in the place of one of them."""
    if node is old: return new
    out = copy.copy(node)
    for field, v in ast.iter_fields(node):
        if isinstance(v, ast.AST): setattr(out, field, replaced(v, old, new))
        elif isinstance(v, list): setattr(out, field, [replaced(x, old, new) if isinstance(x, ast.AST) else x for x in v])
    return out

class Translator:
    def __init__(self, source):
        self.tree = ordinary(ast.parse(source))
        self.waits = '.wait_for_press(' in source
        self.pads, self.text_radio = {}, False
        self.jacdac = {}     # variable -> output of the Jacdac servo module
        self.objects, self.functions, self.servos, self.colors, self.final, self.heard, self.handlers = {}, {}, {}, set(), False, {}, []
        self.types = {}      # (function or None, variable) -> type
        self.returns = {}
        self.radio_kinds = {}
        self.scope = None
        self.received = []
        self.collect()

    # --- reading the program ------------------------------------------------------------
    def collect(self):
        body, self.body = self.tree.body, []
        for s in body:
            if isinstance(s, ast.Expr) and isinstance(s.value, ast.Constant): continue
            if isinstance(s, ast.ImportFrom):
                if s.module not in LIBRARIES: no('module ' + s.module)
                for a in s.names:
                    if s.module == 'jacdac' and a.name != 'Servo': no('jacdac.' + a.name)
                    if s.module == 'steami_screen' and a.name not in COLORS: no('steami_screen.' + a.name)
                    if s.module == 'steami_screen': self.colors.add(a.name)
                    if s.module == 'steami' and a.name not in CLASSES | STATIC | {'tone', 'no_tone'} and not re.fullmatch(r'PAD_P\d+', a.name): no('steami.' + a.name)
                continue
            if isinstance(s, ast.Import):
                for a in s.names:
                    if a.name not in LIBRARIES: no('module ' + a.name)
                continue
            if isinstance(s, ast.FunctionDef):
                if s.name in ('steami_radio_take', 'steami_board_name', 'steami_calibration_stored'): continue
                if s.args.defaults or s.args.vararg or s.args.kwonlyargs: no('valeurs par défaut')
                self.functions[s.name] = s; continue
            if isinstance(s, ast.Assign) and isinstance(s.targets[0], ast.Name):
                n, v = s.targets[0].id, s.value
                if n.startswith('steami_radio_') and isinstance(v, ast.List): continue
                if isinstance(v, ast.Call) and isinstance(v.func, ast.Name) and v.func.id in CLASSES:
                    self.objects[n] = v.func.id; continue
                if isinstance(v, ast.Call) and ast.unparse(v.func) == 'Servo':
                    out = next((k.value for k in v.keywords if k.arg == 'output'), None)
                    if v.args or len(v.keywords) != 1 or not isinstance(out, ast.Constant) or out.value not in (1, 2): no('servo Jacdac')
                    self.jacdac[n] = out.value; continue
                if isinstance(v, ast.Call) and ast.unparse(v.func) == 'Pad':
                    self.pads[n] = ast.unparse(v.args[0]).removeprefix('PAD_'); continue
                if isinstance(v, ast.Call) and ast.unparse(v.func) in ('machine.PWM', 'PWM'):
                    pin = v.args[0].args[0].value
                    if pin not in PINS: no('impulsions sur ' + pin)
                    self.servos[n] = (pin, next((k.value.value for k in v.keywords if k.arg == 'freq'), 1000)); continue
                if isinstance(v, ast.Call) and ast.unparse(v.func) in ('machine.ADC', 'ADC'):
                    pin = v.args[0].args[0] if isinstance(v.args[0], ast.Call) else v.args[0]
                    if not isinstance(pin, ast.Constant) or pin.value not in ANALOG: no('tension sur ' + ast.unparse(pin))
                    self.servos[n] = (pin.value, 'analog16'); continue
                if isinstance(v, ast.Call) and ast.unparse(v.func) == 'pyb.ADC':
                    self.servos[n] = (v.args[0].value, 'analog'); continue
                if isinstance(v, ast.Call) and ast.unparse(v.func) in ('machine.Pin', 'Pin'):
                    self.servos[n] = (v.args[0].value, 'digital')
                    if len(v.args) > 2: self.body.append(ast.Expr(ast.Call(ast.Name('steami_pull'), [v.args[0], v.args[2]], [])))
                    continue
            if isinstance(s, ast.Expr) and ast.unparse(s).startswith('steami_radio_asked.append'): continue
            if isinstance(s, ast.Try): self.body += s.body; continue
            self.body.append(s)
        used, todo = set(), list(self.body)
        while todo:                                    # leave out the functions that nobody calls
            for n in ast.walk(todo.pop()):
                if isinstance(n, ast.Name) and n.id in self.functions and n.id not in used:
                    used.add(n.id); todo.append(self.functions[n.id])
        self.functions = {k: v for k, v in self.functions.items() if k in used}
        self.specialize()
        self.locals = {}
        for name, f in self.functions.items():
            g = {x for n in ast.walk(f) if isinstance(n, ast.Global) for x in n.names}
            args = {a.arg for a in f.args.args}
            stored = {n.id for n in ast.walk(f) if isinstance(n, ast.Name) and isinstance(n.ctx, ast.Store)}
            self.locals[name] = (stored | args) - g

    def specialize(self):
        """One function for each button, when the button is a parameter: the blocks of the buttons have a list, not a hole."""
        for name, f in list(self.functions.items()):
            args = [a.arg for a in f.args.args]
            asked = {n.args[0].id for n in ast.walk(f) if isinstance(n, ast.Call) and isinstance(n.func, ast.Attribute) and n.args and isinstance(n.args[0], ast.Name)
                     and self.objects.get(ast.unparse(n.func.value)) == 'Buttons' and n.func.attr != 'wait_for_press'} & set(args)
            if not asked: continue
            if len(asked) > 1: no('deux boutons en paramètre')
            i = args.index(asked.pop())
            for scope in [*self.functions.values(), *self.body]:
                for c in ast.walk(scope):
                    if not (isinstance(c, ast.Call) and isinstance(c.func, ast.Name) and c.func.id == name): continue
                    b = c.args[i]
                    if not (isinstance(b, ast.Constant) and b.value in BUTTONS): no('bouton variable')
                    new = f'{name}_{b.value.lower()}'
                    if new not in self.functions:
                        g = self.functions[new] = copy.deepcopy(f)
                        g.name = new; del g.args.args[i]
                        for x in ast.walk(g):
                            for field, v in ast.iter_fields(x):
                                if isinstance(v, list): v[:] = [copy.copy(b) if isinstance(y, ast.Name) and y.id == args[i] else y for y in v]
                                elif isinstance(v, ast.Name) and v.id == args[i]: setattr(x, field, copy.copy(b))
                    c.func.id = new; del c.args[i]
            del self.functions[name]

    def unknown(self, why):                            # an error only once the types are all known
        if self.final: no(why)
    def var(self, n):
        owner = self.scope if self.scope and n in self.locals[self.scope] else None
        return owner, n
    def name(self, n):
        n = {'é': 'e'}.get(n, n)
        return n + '_' if n in RESERVED or n in self.objects else n
    def learn(self, key, t):
        if t is None: return
        old = self.types.get(key)
        if old == t or old == 'any' and t != S: return
        if old == 'any' and not (key[0] in self.functions and self.written(*key)): return
        if old is None or old == '[]': self.types[key] = t
        elif t == '[]' and old.endswith('[]'): return
        else: self.types[key] = 'any'
        self.changed = True

    # --- expressions: (text, type, priority) --------------------------------------------
    def e(self, n): return self.expr(n)[0]
    def t(self, n): return self.expr(n)[1]
    def p(self, n, level):
        text, _, own = self.expr(n)
        return f'({text})' if own < level else text
    def s(self, n):                                    # as a text
        if isinstance(n, ast.Call) and ast.unparse(n.func) == 'str': return self.s(n.args[0])
        text, t, own = self.expr(n)
        if t == S: return text
        if t == 'position': return f'sensors.positionName({text})'
        if t == 'button': return f'buttons.buttonName({text})'
        return f'convertToText({text})'
    def formatted(self, n, spec):                      # {:.1f} -> str(round(n, 1))
        if spec:
            digits = int((re.fullmatch(r'\.(\d)f', spec) or no('format ' + spec))[1])
            n = ast.Call(ast.Name('round'), [n, *([ast.Constant(digits)] if digits else [])], [])
        return ast.Call(ast.Name('str'), [n], [])
    def joined(self, parts):
        """One text from several: the fixed texts that touch make one block, and a number needs no conversion."""
        out = []
        for x in parts:
            fixed = isinstance(x, ast.Constant) and isinstance(x.value, str)
            if fixed and out and isinstance(out[-1], ast.Constant): out[-1] = ast.Constant(out[-1].value + x.value)
            else: out.append(x)
        if not out: return '""', S
        whole = out[0]
        for x in out[1:]: whole = ast.BinOp(whole, ast.Add(), x)
        return self.expr(whole)
    def pieces(self, n):                               # 'a {} b'.format(x) -> texts and values
        parts, values = re.split(r'\{(?::([^}]*))?\}', n.func.value.value), list(n.args)
        for i, part in enumerate(parts):
            if i % 2 == 0:
                if '{' in part or '}' in part: no('format')
                if part: yield part, None
            else: yield values.pop(0), part or ''
    def format(self, n):
        return self.joined([ast.Constant(x) if spec is None else self.formatted(x, spec) for x, spec in self.pieces(n)])

    def expr(self, n):
        m = getattr(self, 'x_' + type(n).__name__, None) or no(type(n).__name__)
        r = m(n)
        return r if len(r) == 3 else (*r, 20)

    def x_Constant(self, n):
        v = n.value
        if v is None: no('None')
        if isinstance(v, bool): return str(v).lower(), B
        if isinstance(v, str):
            v = re.sub(r'\s*Ctrl[+-]C pour arrêter\.?', '', v)   # there is no Ctrl-C here
            return 'extras.newLine()' if v == '\n' else json.dumps(v, ensure_ascii=False), S
        return (repr(v), N) if v >= 0 else (repr(v), N, 15)
    def x_Name(self, n):
        if n.id in self.colors: return f'screen.color({COLORS[n.id]})', N
        if n.id in self.objects: no('objet ' + n.id)
        return self.name(n.id), self.types.get(self.var(n.id))
    def x_List(self, n):
        # Names of buttons, in a program that waits for one: the numbers of the buttons.
        if self.waits and len(n.elts) > 1 and all(isinstance(x, ast.Constant) and x.value in BUTTONS for x in n.elts):
            return '[' + ', '.join(f'buttons.button(BoardButton.{BUTTONS[x.value]})' for x in n.elts) + ']', 'button[]'
        t = next((self.t(x) for x in n.elts if self.t(x)), None)
        if t in (N, S) and {self.t(x) for x in n.elts} >= {N, S}: no('liste de nombres et de textes')
        return '[' + ', '.join(self.e(x) for x in n.elts) + ']', (t + '[]' if t else '[]')
    def x_Tuple(self, n):
        c = self.color(n)
        return (f'screen.color({c})' if c.startswith('0x') else c), N
    def ready(self, n):
        if isinstance(n, ast.Call) and isinstance(n.func, ast.Attribute) and n.func.attr == 'begin':
            k = self.objects.get(ast.unparse(n.func.value))
            w = {'Temperature': 'Thermometer'}.get(k, k)
            if w in ('Thermometer', 'Humidity', 'Pressure', 'Distance', 'Accelerometer', 'Gyroscope', 'Magnetometer', 'Compass', 'Battery', 'Light', 'Color', 'Gesture', 'Microphone'):
                return f'sensors.isReady(BoardSensor.{w})'
            if k == 'Radio': return 'radio.isReady()'
            no('begin() de ' + str(k))
    def x_UnaryOp(self, n):
        if isinstance(n.op, ast.Not) and self.ready(n.operand): return '!' + self.ready(n.operand), B, 15
        if isinstance(n.op, ast.Not): return '!' + self.p(n.operand, 15), B, 15
        return ('-' if isinstance(n.op, ast.USub) else '') + self.p(n.operand, 16), N, 15
    def x_BinOp(self, n):
        a, b = self.t(n.left), self.t(n.right)
        if isinstance(n.op, ast.Add):
            if (a or '').endswith('[]'): no('listes ajoutées')
            if S in (a, b):
                def part(x, first):
                    if isinstance(x, ast.Call) and ast.unparse(x.func) == 'str' and self.t(x.args[0]) in (N, S, B): x = x.args[0]
                    return self.p(x, 11 if first else 12)
                # The first of the two must be a text, or JavaScript adds numbers.
                la, lb = part(n.left, 1), part(n.right, 0)
                kind = lambda x: self.t(x.args[0]) if isinstance(x, ast.Call) and ast.unparse(x.func) == 'str' else self.t(x)
                if kind(n.left) != S and kind(n.right) != S: la = self.s(n.left)
                return f'{la} + {lb}', S, 11
            return f'{self.p(n.left, 11)} + {self.p(n.right, 12)}', a if a == b else N, 11
        op = {ast.Sub: ('-', 11), ast.Mult: ('*', 12), ast.Div: ('/', 12), ast.Mod: ('%', 12)}.get(type(n.op))
        if a == S and op: no('texte ' + op[0])
        if isinstance(n.op, ast.Mult) and isinstance(n.left, ast.List):
            if not isinstance(n.right, ast.Constant) or len(n.left.elts) != 1 or n.right.value > 64: no('liste répétée')
            t = self.t(n.left.elts[0]); return '[' + ', '.join([self.e(n.left.elts[0])] * n.right.value) + ']', t + '[]'
        if isinstance(n.op, (ast.RShift, ast.LShift, ast.BitAnd, ast.BitOr, ast.BitXor)): return self.expr(self.bits(n))
        # Python rounds down and its remainder is never negative; JavaScript rounds towards zero.
        if isinstance(n.op, ast.FloorDiv) and not (self.positive(n.left) and self.positive(n.right)): return f'Math.floor({self.p(n.left, 12)} / {self.p(n.right, 13)})', N
        if isinstance(n.op, ast.Mod) and not self.positive(n.left): return self.remainder(n), N, 12
        if isinstance(n.op, ast.FloorDiv): return f'Math.idiv({self.e(n.left)}, {self.e(n.right)})', N
        if isinstance(n.op, ast.Pow): return f'{self.p(n.left, 16)} ** {self.p(n.right, 15)}', N, 14
        if not op: no(type(n.op).__name__)
        return f'{self.p(n.left, op[1])} {op[0]} {self.p(n.right, op[1] + 1)}', N, op[1]
    def bits(self, n):
        """The same without the operations on bits, which have no block: powers of 2."""
        if not isinstance(n, ast.BinOp): return n
        power = lambda x: ast.Constant(2 ** x.value) if isinstance(x, ast.Constant) else ast.BinOp(ast.Constant(2), ast.Pow(), x)
        if isinstance(n.op, ast.RShift): return ast.BinOp(n.left, ast.FloorDiv(), power(n.right))
        if isinstance(n.op, ast.LShift): return ast.BinOp(n.left, ast.Mult(), power(n.right))
        if isinstance(n.op, ast.BitAnd) and isinstance(n.right, ast.Constant) and n.right.value & (n.right.value + 1) == 0:
            return ast.BinOp(n.left, ast.Mod(), ast.Constant(n.right.value + 1))
        if isinstance(n.op, (ast.BitAnd, ast.BitOr, ast.BitXor)): no('opération sur les bits')
        return n
    def remainder(self, n):
        by, most = self.p(n.right, 12), n.right.value if isinstance(n.right, ast.Constant) else 1
        l = n.left
        if isinstance(l, ast.BinOp) and isinstance(l.op, ast.Sub) and self.positive(l.left) and isinstance(l.right, ast.Constant) and 0 <= l.right.value <= most:
            return f'({self.e(l)} + {by}) % {self.p(n.right, 13)}'
        return f'({self.p(l, 12)} % {self.p(n.right, 13)} + {by}) % {self.p(n.right, 13)}'
    def positive(self, n, seen=()):
        """True when the number, or every number of the list, is surely not negative."""
        ok = lambda x: self.positive(x, seen)
        if isinstance(n, ast.Constant): return isinstance(n.value, (int, float)) and n.value >= 0
        if isinstance(n, ast.List): return all(map(ok, n.elts))
        if isinstance(n, ast.Attribute): return n.attr in ('width', 'height')
        if isinstance(n, ast.ListComp): return ok(n.elt)
        if isinstance(n, ast.Subscript): return ok(n.value)
        if isinstance(n, ast.IfExp): return ok(n.body) and ok(n.orelse)
        if isinstance(n, ast.BinOp):
            if isinstance(n.op, ast.Mod): return ok(n.right)
            if isinstance(n.op, ast.Pow): return ok(n.left)
            return isinstance(n.op, (ast.Add, ast.Mult, ast.Div, ast.FloorDiv)) and ok(n.left) and ok(n.right)
        if isinstance(n, ast.Call):
            if isinstance(n.func, ast.Attribute) and n.func.attr == 'value' and self.servos.get(ast.unparse(n.func.value), ('', ''))[1] == 'digital': return True
            f = ast.unparse(n.func).split('.')[-1]
            if f in ('len', 'abs', 'fabs', 'ticks_ms', 'ticks_us', 'ticks_diff', 'ord'): return True
            return f in ('int', 'round', 'range', 'randint', 'choice', 'list', 'min') and bool(n.args) and all(map(ok, n.args))
        if not isinstance(n, ast.Name): return False
        if n.id in seen: return True
        seen = (*seen, n.id)
        given = self.given(n.id)
        return bool(given) and all(self.positive(x, seen) for x in given)
    def whole(self, n, seen=()):
        """True when the number, or every number of the list, surely has no decimals: its int() is only there for Python."""
        ok = lambda x: self.whole(x, seen)
        if isinstance(n, ast.Constant): return isinstance(n.value, int)
        if isinstance(n, ast.UnaryOp): return ok(n.operand)
        if isinstance(n, ast.List): return all(map(ok, n.elts))
        if isinstance(n, ast.Subscript): return ok(n.value)
        if isinstance(n, ast.BinOp): return isinstance(n.op, (ast.Add, ast.Sub, ast.Mult, ast.Mod, ast.FloorDiv)) and ok(n.left) and ok(n.right)
        if isinstance(n, ast.Call):
            f = ast.unparse(n.func).split('.')[-1]
            if f in self.functions: return False
            if f in ('int', 'len', 'randint', 'index', 'ord') or f == 'round' and len(n.args) == 1: return True
            return f in ('range', 'abs', 'min', 'max', 'choice') and bool(n.args) and all(map(ok, n.args))
        if not isinstance(n, ast.Name): return False
        if n.id in seen: return True
        given = self.given(n.id)
        return bool(given) and all(self.whole(x, (*seen, n.id)) for x in given)
    def given(self, name):
        """Everything that the program puts in the variables of this name."""
        out, unknown = [], ast.Name('?')
        for x in ast.walk(self.tree):
            if isinstance(x, ast.Assign):
                for g in x.targets:
                    if isinstance(g, ast.Tuple) and any(isinstance(e, ast.Name) and e.id == name for e in g.elts):
                        out += [v for e, v in zip(g.elts, x.value.elts, strict=False) if isinstance(e, ast.Name) and e.id == name] if isinstance(x.value, ast.Tuple) else [unknown]
                    while isinstance(g, ast.Subscript): g = g.value
                    if isinstance(g, ast.Name) and g.id == name: out.append(x.value)
            elif isinstance(x, ast.AugAssign):
                g = x.target
                while isinstance(g, ast.Subscript): g = g.value
                if isinstance(g, ast.Name) and g.id == name: out.append(ast.BinOp(x.target, x.op, x.value))
            elif isinstance(x, (ast.For, ast.comprehension)):
                if any(isinstance(e, ast.Name) and e.id == name for e in ast.walk(x.target)): out.append(x.iter if isinstance(x.target, ast.Name) else unknown)
            elif isinstance(x, ast.Call) and isinstance(x.func, ast.Attribute) and x.func.attr in ('append', 'insert', 'extend') and ast.unparse(x.func.value) == name:
                out.append(x.args[-1])
            elif isinstance(x, ast.FunctionDef):
                for i, a in enumerate(x.args.args):
                    if a.arg != name: continue
                    for c in ast.walk(self.tree):
                        if isinstance(c, ast.Call) and ast.unparse(c.func) == x.name: out.append(c.args[i] if i < len(c.args) else unknown)
        return out
    def absent(self, name):
        """True when -1 can say that this number does not exist yet: the program never gives it a negative one."""
        others = [x for x in self.given(name) if not (isinstance(x, ast.Constant) and x.value is None)]
        return bool(others) and all(map(self.positive, others))
    def x_BoolOp(self, n):
        o, l = ('&&', 5) if isinstance(n.op, ast.And) else ('||', 4)
        return f' {o} '.join(self.p(v, l + 1) for v in n.values), B, l
    def x_Compare(self, n):
        left, out = n.left, []
        for op, right in zip(n.ops, n.comparators, strict=True): out.append(self.compare(left, op, right)); left = right
        return (out[0][0], B, out[0][1]) if len(out) == 1 else (' && '.join(x for x, _ in out), B, 5)
    def compare(self, a, op, b):
        if isinstance(op, (ast.In, ast.NotIn)):
            c = f'{self.p(b, 18)}.indexOf({self.e(a)}) ' + ('>= 0' if isinstance(op, ast.In) else '< 0')
            return c, 8
        o = {ast.Eq: '==', ast.NotEq: '!=', ast.Lt: '<', ast.LtE: '<=', ast.Gt: '>', ast.GtE: '>=', ast.Is: '==', ast.IsNot: '!='}.get(type(op)) or no('is')
        u = ast.unparse(a)
        if u.endswith('.orientation()') and isinstance(b, ast.Constant):
            return ('' if o == '==' else '!') + f'sensors.isPosition(BoardPosition.{POSITIONS.get(b.value.lower()) or no("orientation " + b.value)})', 15
        if isinstance(b, ast.Constant) and b.value is None and isinstance(a, ast.Name) and a.id in self.heard:
            return ('' if o == '!=' else '!') + self.heard[a.id], 15
        if isinstance(a, ast.Name) and a.id in self.heard and o == '==' and self.final:
            return f'{self.heard[a.id]} && {self.e(a)} == {self.p(b, 9)}', 5
        if isinstance(a, ast.Call) and isinstance(a.func, ast.Attribute) and a.func.attr == 'value' and self.objects.get(ast.unparse(a.func.value)) == 'Radio' and o in ('==', '!='):
            heard = f'radio.isHeard({self.e(a.args[0])})'
            if isinstance(b, ast.Constant) and b.value is None: return ('' if o == '!=' else '!') + heard, 15
            if o == '==': return f'{heard} && {self.e(a)} == {self.p(b, 9)}', 5
        a, b = self.bits(a), self.bits(b)
        if isinstance(a, ast.BinOp) and isinstance(a.op, ast.Mod) and isinstance(b, ast.Constant) and b.value == 0 and o in ('==', '!='):
            return f'{self.p(a.left, 12)} % {self.p(a.right, 13)} {o} 0', 8
        for x, y in ((a, b), (b, a)):
            if self.t2(x) == 'button':
                if isinstance(y, ast.Constant) and y.value is None: return f'{self.e(x)} {o} 0', 8
                if isinstance(y, ast.Constant): return f'{self.e(x)} {o} buttons.button(BoardButton.{BUTTONS[y.value]})', 8
            if self.t2(x) == 'position' and isinstance(y, ast.Constant):
                return f'{self.e(x)} {o} sensors.positionValue(BoardPosition.{POSITIONS.get(y.value.lower()) or no("position " + y.value)})', 8
        if isinstance(b, ast.Constant) and b.value is None and isinstance(a, ast.Name) and self.absent(a.id) and (self.t(a) == N or not self.t(a) and not self.final): return f'{self.e(a)} {o} -1', 8
        if isinstance(b, ast.Constant) and b.value is None: no('comparaison à None')
        return f'{self.p(a, 9)} {o} {self.p(b, 9)}', 8
    def t2(self, n):
        return None if isinstance(n, ast.Constant) else self.t(n)
    def x_IfExp(self, n): return f'{self.p(n.test, 4)} ? {self.p(n.body, 3)} : {self.p(n.orelse, 3)}', self.t(n.body), 2
    def x_Subscript(self, n):
        v, t = self.p(n.value, 18), self.t(n.value) or ''
        if isinstance(n.slice, ast.Slice):
            if n.slice.step: no('tranche à pas')
            a = self.e(n.slice.lower) if n.slice.lower else '0'
            end = ', ' + self.e(n.slice.upper) if n.slice.upper else ''
            if t == S and a == '0' and n.slice.upper and not end.startswith(', -'): return f'{v}.substr(0{end})', S
            if t == S:
                low, high = n.slice.lower, n.slice.upper
                back = isinstance(low, ast.UnaryOp) and isinstance(low.op, ast.USub)
                if back and not high:
                    if not isinstance(n.value, ast.Name): no('fin d’un texte calculé')
                    return f'{v}.substr({v}.length - {self.e(low.operand)}, {self.e(low.operand)})', S
            return f'{v}.slice({a}{end})', t
        if isinstance(n.slice, ast.UnaryOp) and isinstance(n.slice.op, ast.USub): i = f'{v}.length - {self.e(n.slice.operand)}'
        elif isinstance(n.slice, ast.Call) and ast.unparse(n.slice.func) == 'int' and self.whole(n.slice.args[0]): i = self.e(n.slice.args[0])
        else: i = self.e(n.slice)
        if t == S: return f'{v}.charAt({i})', S
        return f'{v}[{i}]', t[:-2] if t.endswith('[]') and t != '[]' else None
    def x_Attribute(self, n):
        u = ast.unparse(n)
        if u == 'math.pi': return 'Math.PI', N
        if u in ('Led.RED', 'Led.GREEN', 'Led.BLUE'): return f'leds.light(LedColor.{n.attr.capitalize()})', N
        if isinstance(n.value, ast.Name) and self.objects.get(n.value.id) == 'Screen':
            k = {'width': 'Width', 'height': 'Height', 'center_x': 'CenterX', 'center_y': 'CenterY', 'radius': 'Radius', 'max_chars': 'Letters'}.get(n.attr)
            if k: return f'screen.info(ScreenInfo.{k})', N
        no('attribut ' + n.attr)
    def x_JoinedStr(self, n):
        return self.joined([self.formatted(v.value, ''.join(x.value if isinstance(x, ast.Constant) else no('format') for x in v.format_spec.values) if v.format_spec else '')
                            if isinstance(v, ast.FormattedValue) else v for v in n.values])

    # --- colours and places -------------------------------------------------------------
    def color(self, n):
        if isinstance(n, ast.Tuple) and len(n.elts) == 3:
            if any(isinstance(x, ast.Constant) and not isinstance(x.value, int) for x in n.elts): no('tuple')
            if all(isinstance(x, ast.Constant) for x in n.elts): return '0x%02x%02x%02x' % tuple(x.value for x in n.elts)
            return 'screen.rgb(' + ', '.join(self.e(x) for x in n.elts) + ')'
        if isinstance(n, ast.Tuple): no('tuple')
        if isinstance(n, ast.Name) and n.id in self.colors: return COLORS[n.id]
        return self.e(n)
    def lengths(self, nodes):                          # -> texts and the unit
        def grid(x): return isinstance(x, ast.Call) and isinstance(x.func, ast.Attribute) and x.func.attr == 'u'
        def zero(x): return isinstance(x, ast.Constant) and x.value == 0
        if all(grid(x) or zero(x) for x in nodes): return [self.e(x.args[0]) if grid(x) else '0' for x in nodes], ''
        return [self.e(x) for x in nodes], ', ScreenUnit.Pixels'

    # --- calls --------------------------------------------------------------------------
    def x_Call(self, n):
        f, args = n.func, n.args
        kw = {k.arg: k.value for k in n.keywords}
        if isinstance(f, ast.Name): return self.call_name(f.id, args, kw, n)
        if not isinstance(f, ast.Attribute): no('appel')
        if f.attr == 'format' and isinstance(f.value, ast.Constant): return self.format(n)
        if isinstance(f.value, ast.Name):
            o, m = f.value.id, f.attr
            if o in ('utime', 'time'): return self.call_time(m, args)
            if o == 'math' and m == 'isnan': return f'{self.p(args[0], 9)} != {self.p(args[0], 9)}', B, 8  # only NaN is not itself
            if o == 'math': return f'Math.{MATH.get(m) or no("math." + m)}({", ".join(self.e(a) for a in args)})', N
            if o == 'random':
                if m == 'randint': return f'randint({self.e(args[0])}, {self.e(args[1])})', N
                if m == 'random': return 'Math.randomDecimal()', N
                if m == 'choice': return f'{self.p(args[0], 18)}._pickRandom()', (self.t(args[0]) or '')[:-2] or None
                no('random.' + m)
            if o in self.objects: return self.call_object(self.objects[o], m, args, kw)
            if o in self.servos: return self.call_pin(o, m, args)
            if o in self.jacdac:
                if m == 'set_angle' and len(args) == 1 and not kw: return f'modules.servo{self.jacdac[o]}.setAngle({self.e(args[0])})', None
                no('servo Jacdac ' + m)
            if o in self.pads:
                pad = 'BoardPad.' + self.pads[o]
                if m == 'read': return f'pads.read({pad})', N
                if m == 'set_input': return f'pads.setMode({pad}, PadMode.{"InputPullUp" if args and self.e(args[0]) == "true" else "Input"})', None
                no('Pad.' + m)
            if o == 'Steami':
                if m == 'release_name': return 'steami.release()', S
                if m == 'has' and ast.unparse(args[0]).startswith('Function.'): return f'steami.has(BoardFunction.{args[0].attr.capitalize()})', B
                no('Steami.' + m)
        return self.call_method(f.value, f.attr, args)
    def shown(self, f, name):
        """True when the function shows this parameter as a face."""
        return any(isinstance(n, ast.Call) and isinstance(n.func, ast.Attribute) and n.func.attr == 'face' and ast.unparse(n.args[0]) == name for n in ast.walk(self.functions[f]))
    def written(self, f, name):
        """True when the function only writes this parameter, given as a text here and as a number there."""
        if self.types.get((f, name)) not in ('any', S) : return False
        inside = {id(x.args[0]) for x in ast.walk(self.functions[f]) if isinstance(x, ast.Call) and isinstance(x.func, ast.Name) and x.func.id == 'str' and x.args}
        uses = [n for n in ast.walk(self.functions[f]) if isinstance(n, ast.Name) and n.id == name]
        return bool(uses) and all(id(n) in inside for n in uses)
    def call_name(self, f, args, kw, n):
        a = [self.e(x) for x in args] if f not in ('str', 'print', 'tone', 'steami_pull') else []
        if f in self.functions:
            for i, (x, d) in enumerate(zip(args, self.functions[f].args.args, strict=False)):
                if self.shown(f, d.arg): a[i] = f'screen.faceValue(ScreenFace.{x.value.capitalize()})' if isinstance(x, ast.Constant) else self.e(x); self.learn((f, d.arg), N)
                elif self.written(f, d.arg): a[i] = self.s(x); self.learn((f, d.arg), S)
                else: self.learn((f, d.arg), self.t(x))
            return f'{self.name(f)}({", ".join(a)})', self.returns.get(f)
        if f == 'steami_pull': return f'edge.setPull(EdgePin.{args[0].value}, EdgePull.{"Up" if "UP" in ast.unparse(args[1]) else "Down"})', None
        if f == 'steami_board_name': return 'steami.boardName()', S
        if f == 'steami_calibration_stored': return f'sensors.isCalibrated(BoardSensor.{CALIBRATED.get(args[0].value) or no("étalonnage " + args[0].value)})', B
        t0 = self.t(args[0]) if args else None
        if f == 'str': return self.s(args[0]), S
        if f == 'print':
            if kw and (list(kw) != ['end'] or len(args) != 1 or kw['end'].value != ''): no('print()')
            if kw: return f'console.write({self.s(args[0])})', None
            if len(args) == 1:
                x = args[0]
                # The graph of Vittascience, '@Graph:Name:' + str(x) + '|', is a block here.
                g = x.left if isinstance(x, ast.BinOp) and ast.unparse(x.right) == "'|'" else None
                if isinstance(g, ast.BinOp) and isinstance(g.left, ast.Constant) and str(g.left.value).startswith('@Graph:'):
                    v = g.right.args[0] if isinstance(g.right, ast.Call) and ast.unparse(g.right.func) == 'str' else g.right
                    return f'console.logValue({json.dumps(g.left.value[7:].rstrip(":"), ensure_ascii=False)}, {self.e(v)})', None
                x = x.args[0] if isinstance(x, ast.Call) and ast.unparse(x.func) == 'str' else x
                return f'console.log({self.s(x) if self.t(x) in ("position", "button") else self.e(x)})', None
            texts = [x if isinstance(x, ast.Constant) and isinstance(x.value, str) else ast.Call(ast.Name('str'), [x], []) for x in args]
            return f'console.log({self.joined([y for x in texts for y in (ast.Constant(" "), x)][1:])[0]})', None
        if f == 'int': return (a[0] if isinstance(args[0], ast.Constant) else f'parseInt({a[0]})' if t0 == S else f'Math.trunc({a[0]})'), N
        if f == 'float': return (f'parseFloat({a[0]})' if t0 == S else a[0]), N
        if f == 'round': return (f'Math.round({a[0]})' if len(a) == 1 else f'Math.roundDecimals({a[0]}, {a[1]})'), N
        if f == 'abs': return f'Math.abs({a[0]})', N
        if f in ('min', 'max'):
            if len(args) == 1 and isinstance(args[0], ast.List): a = [self.e(x) for x in args[0].elts]
            if len(a) < 2: return f'extras.listValue(ListValue.{dict(min="Smallest", max="Largest")[f]}, {self.e(args[0])})', N
            r = a[-1]
            for x in reversed(a[:-1]): r = f'Math.{f}({x}, {r})'
            return r, N
        if f == 'sum': return f'extras.listValue(ListValue.Sum, {self.e(args[0])})', N
        if f == 'len': return f'{self.p(args[0], 18)}.length', N
        if f == 'chr': return f'String.fromCharCode({a[0]})', S
        if f == 'ord': return f'{self.p(args[0], 18)}.charCodeAt(0)', N
        if f == 'no_tone': return 'music.stopAllSounds()', None
        if f == 'tone':
            x = [self.e(y.args[0]) if isinstance(y, ast.Call) and ast.unparse(y.func) == 'int' else self.e(y) for y in args]
            return (f'music.ringTone({x[0]})' if len(x) == 1 or x[1] == '0' else f'music.tone({x[0]}, {x[1]})'), None
        if f in ('sleep', 'sleep_ms', 'ticks_ms', 'ticks_diff'): return self.call_time(f, args)
        no('fonction ' + f)
    def call_time(self, m, args):
        if m == 'sleep':
            c = args[0]
            return (f'pause({c.value * 1000:g})' if isinstance(c, ast.Constant) else f'pause({self.p(c, 12)} * 1000)'), None
        if m == 'sleep_ms': return f'pause({self.e(args[0])})', None
        if m == 'ticks_ms': return 'control.millis()', N
        if m == 'ticks_diff': return f'{self.p(args[0], 11)} - {self.p(args[1], 12)}', N, 11
        no('utime.' + m)
    def call_method(self, v, m, args):
        t, o, a = self.t(v) or '', self.p(v, 18), [self.e(x) for x in args]
        if m == 'append':
            if isinstance(v, ast.Name) and self.t(args[0]): self.learn(self.var(v.id), self.t(args[0]) + '[]')
            return f'{o}.push({a[0]})', None
        inner = t[:-2] if t.endswith('[]') and t != '[]' else None
        if m == 'pop':
            if not a: return f'{o}.pop()', inner
            return (f'{o}.shift()' if a[0] == '0' else f'{o}.removeAt({a[0]})'), inner
        if m in ('index', 'find'): return f'{o}.indexOf({a[0]})', N
        if m == 'join': return f'{self.p(args[0], 18)}.join({self.e(v)})', S
        if m == 'split': return f'{o}.split({a[0] if a else chr(34) + " " + chr(34)})', S + '[]'
        if m == 'upper': return f'extras.changeCase({self.e(v)}, TextCase.Upper)', S
        if m == 'lower': return f'extras.changeCase({self.e(v)}, TextCase.Lower)', S
        if m == 'isupper': return f'{o} != extras.changeCase({self.e(v)}, TextCase.Lower)', B, 8
        if m == 'isalpha': return f'extras.changeCase({self.e(v)}, TextCase.Upper) != extras.changeCase({self.e(v)}, TextCase.Lower)', B, 8
        if m == 'startswith': return f'{o}.indexOf({a[0]}) == 0', B, 8
        if m == 'clear': return f'{o}.splice(0, {o}.length)', None
        if m == 'strip' and not a: return f'{o}.trim()', S
        no('méthode ' + m)
    def lines(self, args):                             # subtitle("a", "b") or subtitle(*str(x).split("\n"))
        out = []
        for a in args:
            if isinstance(a, ast.Starred):
                if not ast.unparse(a).endswith(".split('\\n')"): no('*')
                a = a.value.func.value
            out.append(self.s(a))
        return ' + extras.newLine() + '.join(out)
    def call_object(self, k, m, args, kw):
        a = [self.e(x) for x in args if k != 'Led' and not isinstance(x, (ast.Starred, ast.Tuple)) and not (isinstance(x, ast.Name) and x.id in self.objects)]
        if m == 'begin': return '', B
        if (k, m) == ('Compass', 'calibrate'): return f'sensors.calibrateCompass({a[0] if a else 12})', None
        if (k, m) == ('Microphone', 'chip'): return 'sensors.about(SensorDetail.Chip, BoardSensor.Microphone)', S
        if (k, m) == ('Microphone', 'is_loud') and not a: a = ['70']
        if (k, m) == ('Radio', 'devices') and not (args and ast.unparse(args[0]).startswith("'STeaMi")): no('appareils qui ne sont pas des STeaMi')
        if k == 'Led':
            if not args: return ('leds.setLedRGBOff()' if m == 'off' else no('LED')), None
            if not ast.unparse(args[0]).startswith('Led.') and m in ('on', 'off'):
                return f'leds.setLight({self.e(args[0])}, {"true" if m == "on" else "false"})', None
            c = ast.unparse(args[0]).split('.')[-1].capitalize()
            if c not in ('Red', 'Green', 'Blue'):
                if m == 'on' and c in ('Yellow', 'Magenta', 'Cyan', 'White'): return f'leds.setLedRGB(AllColors.{c})', None
                no('LED ' + c)
            if m == 'toggle': return f'leds.toggleLed(LedColor.{c})', None
            return f'leds.setLed(LedColor.{c}, {"true" if m == "on" else "false"})', None
        if k == 'Buttons':
            if m == 'wait_for_press':
                return (f'buttons.pressedWithin({a[0]})' if a else 'buttons.nextPress()'), 'button'
            if not isinstance(args[0], ast.Constant): no('bouton variable')
            b = f'BoardButton.{BUTTONS[args[0].value]}'
            if m == 'get_presses': return f'buttons.presses({b})', N
            s = {'was_pressed': 'WasPressed', 'is_pressed': 'IsPressed', 'was_released': 'WasReleased'}.get(m) or no('boutons ' + m)
            return f'buttons.check({b}, ButtonState.{s})', B
        if k == 'Radio':
            if m == 'listen': return 'radio.listen(' + (a[0] if a else 'true') + ')', None
            if m == 'show_activity': return f'radio.showActivity({self.e(args[1]) if len(args) > 1 else "true"})', None
            if m == 'send':
                x = args[0]
                if isinstance(x, ast.Call) and ast.unparse(x.func) == 'str': x = x.args[0] if self.t(x.args[0]) == S else x
                return f'radio.sendText({self.s(x)})', None
            if m == 'send_value':
                t = self.t(args[1])
                if t not in (N, S): self.unknown('type envoyé par radio inconnu')
                if t == N and ast.unparse(args[0]) == "''": return f'radio.sendNumber({self.e(args[1])})', None
                return ('radio.sendValue' if t == N else 'radio.sendNamedText') + f'({self.s(args[0])}, {self.e(args[1])})', None
            if m == 'advertise':
                v = args[1] if len(args) > 1 else kw.get('value')
                if v is None: return ('radio.announceName()' if self.own_name(args) else f'radio.announceNamed({self.s(args[0])}, 0)'), None
                if self.t(v) == S and not self.text_radio: self.text_radio = self.changed = True
                own = self.own_name(args)
                if self.t(v) == S: return (f'radio.announceText({self.e(v)})' if own else no('texte annoncé sous un nom')), None
                return (f'radio.announceNumber({self.e(v)})' if own else f'radio.announceNamed({self.s(args[0])}, {self.e(v)})'), None
            if m == 'value': return (f'radio.textOf({a[0]})', S) if self.text_radio else (f'radio.numberOf({a[0]})', N)
        if k == 'Screen': return self.call_screen(m, args, kw)
        if m == 'error':
            w = {'Temperature': 'Thermometer'}.get(k, k)
            return f'sensors.about(SensorDetail.State, BoardSensor.{w})', S
        if m == 'chip' and k in ('Temperature', 'Humidity', 'Pressure', 'Distance', 'Accelerometer', 'Gyroscope', 'Magnetometer', 'Light'):
            return f'sensors.about(SensorDetail.Chip, BoardSensor.{ {"Temperature": "Thermometer"}.get(k, k)})', S
        r = SENSOR.get((k, m)) or no(f'{k}.{m}')
        return r[0].format(*a, *[''] * 3).replace(', )', ')'), r[1]
    def own_name(self, args):                          # the board announces the name it has
        return not args or ast.unparse(args[0]).endswith('.name()') or isinstance(args[0], ast.Name) and bool(self.given(args[0].id)) and all(ast.unparse(g).endswith('.name()') for g in self.given(args[0].id))
    def call_screen(self, m, args, kw):
        col = self.color(kw.pop('color')) if 'color' in kw else None
        fill = 'fill' in kw and self.e(kw.pop('fill')) == 'true'
        shape = 'ScreenShape.Filled' if fill else 'ScreenShape.Outline'
        c, white = (', ' + col if col else ''), col or '0xffffff'
        if m == 'show': return '', None
        if m == 'u': return f'screen.toPixels({self.e(args[0])})', N
        if m == 'clear': return (f'screen.fill({col or self.color(args[0])})' if col or args else 'screen.clear()'), None
        if m == 'title': return f'screen.title({self.s(args[0])}{c})', None
        if m == 'subtitle': return f'screen.subtitle({self.lines(args)}{c})', None
        if m == 'scroll': return f'screen.scroll({self.s(args[0])}' + (f', {self.e(args[1])}' if len(args) > 1 else '') + ')', None
        if m == 'text_height': return f'screen.textHeight({self.e(args[0]) if args else 1})', N
        if m == 'text':
            at, size = kw.get('at') or (args[1] if len(args) > 1 else ast.Constant('CENTER')), kw.get('scale') or kw.get('size')
            z = self.e(size) if size else None
            tail = f', {z or 1}, {col}' if col else f', {z}' if z else ''
            if isinstance(at, ast.Constant): return f'screen.text({self.s(args[0])}, ScreenPlace.{PLACES[at.value]}{tail})', None
            if not isinstance(at, ast.Tuple): no('place du texte')
            (x, y), unit = self.lengths(at.elts)
            if unit: tail = f', {z or 1}, {white}{unit}'
            return f'screen.textAt({self.s(args[0])}, {x}, {y}{tail})', None
        if m == 'value':
            x = args[0]                                 # '{:.0f}'.format(x), alone, is a number
            if isinstance(x, ast.Call) and isinstance(x.func, ast.Attribute) and x.func.attr == 'format' and isinstance(x.func.value, ast.Constant) and re.fullmatch(r'\{:\.\df\}', x.func.value.value):
                digits = int(x.func.value.value[3])
                args = [ast.Call(ast.Name('round'), x.args + ([ast.Constant(digits)] if digits else []), []), *args[1:]]
            t, unit, label = self.t(args[0]), kw.get('unit'), kw.get('label')
            at = kw.get('at') or ast.Constant('CENTER')
            place = 'ScreenPlace.' + (PLACES.get(at.value) if isinstance(at, ast.Constant) else None or no('place de la valeur'))
            if t == S or t is None or t == 'any':
                if t != S: self.unknown('type affiché inconnu')
                u = '' if unit is None or getattr(unit, 'value', 0) == '' else ' + " " + ' + self.s(unit)
                text = f'screen.text({self.e(args[0])}{u}, {place}, 2{c})'
                if label and at.value != 'CENTER': no('nom d’un texte hors du centre')
                if not label: return text, None
                # The block of the values takes a number: the name goes over the text, in the middle.
                name = self.s(label)
                return f'{text}\nscreen.textAt({name}, screen.info(ScreenInfo.CenterX) - screen.textWidth({name}, 1) / 2, screen.toPixels(40), 1, 0xffffff, ScreenUnit.Pixels)', None
            shown = args[0]
            kept = isinstance(shown, ast.Call) and ast.unparse(shown.func) == 'round' and len(shown.args) == 2 and isinstance(shown.args[1], ast.Constant)
            self.decimals.add(shown.args[1].value if kept else None)
            u, l = self.e(unit) if unit else '""', self.s(label) if label else None
            if col or at.value != 'CENTER': return f'screen.value({self.e(args[0])}, {u}, {l or chr(34) * 2}, {place}{c})', None
            return f'screen.value({self.e(args[0])}' + (f', {u}' if u != '""' or l else '') + (f', {l}' if l else '') + ')', None
        a = [self.e(x) for x in args if not isinstance(x, ast.Tuple)]
        if m == 'gauge':
            lo, hi = (a[1], a[2]) if len(a) > 2 else (self.e(kw['min_val']) if 'min_val' in kw else '0', self.e(kw['max_val']) if 'max_val' in kw else '100')
            return f'screen.gauge({a[0]}, {lo}, {hi}{c})', None
        if m == 'graph': return f'screen.graph({", ".join([*a, *(self.e(kw[x]) for x in ("min_val", "max_val") if x in kw)][:3])}{c})', None
        if m == 'bar':
            hi = a[1] if len(a) > 1 else self.e(kw['max_val']) if 'max_val' in kw else '100'
            return f'screen.bar({a[0]}, {hi}' + (f', {self.e(kw["y_offset"])}' if 'y_offset' in kw else ', 0' if c else '') + f'{c})', None
        if m == 'compass': return f'screen.compass({a[0]}{c})', None
        if m == 'menu': return f'screen.menu({a[0]}, {a[1] if len(a) > 1 else self.e(kw["selected"])}{c})', None
        if m == 'watch': return f'screen.watch({", ".join(a[:3])}{c})', None
        if m == 'face':
            size = ', ScreenSize.Small' if 'compact' in kw and self.e(kw['compact']) == 'true' else ', ScreenSize.Big' if c else ''
            if not isinstance(args[0], ast.Constant): return f'screen.showFace({self.e(args[0])}{size}{c})', None
            return f'screen.face(ScreenFace.{args[0].value.capitalize()}{size}{c})', None
        count = {'pixel': 2, 'line': 4, 'circle': 3, 'rect': 4, 'triangle': 6}.get(m) or no('écran ' + m)
        if len(args) > count and not col: white = self.color(args[count])
        if len(args) < count: no('écran ' + m)
        p, unit = self.lengths(args[:count])
        head = '' if m in ('pixel', 'line') else shape + ', '
        return f'screen.{ {"rect": "rectangle"}.get(m, m) }({head}{", ".join(p)}, {white}{unit})', None
    def share(self, x):                                # a percentage -> 0 to 1023: the block keeps to these limits
        if isinstance(x, ast.Call) and ast.unparse(x.func) == 'min' and isinstance(x.args[0], ast.Call) and ast.unparse(x.args[0].func) == 'max' and ast.unparse(x.args[1]) == '100': x = x.args[0].args[0]
        if isinstance(x, ast.BinOp) and isinstance(x.op, ast.Mult) and ast.unparse(x.right) == '100': return f'{self.p(x.left, 12)} * 1023'
        return f'{self.p(x, 12)} * 1023 / 100'
    def call_pin(self, o, m, args):
        pin, freq = self.servos[o]
        if freq == 'analog': return f'edge.readAnalog(EdgeAnalogPin.{pin}) * 4', N, 12
        if freq == 'analog16':                         # 0 to 65535, from the 0 to 1023 of the block
            if m != 'read_u16': no('broche ' + m)
            return f'edge.readAnalog(EdgeAnalogPin.{pin}) * 64', N, 12
        if freq == 'digital':
            if m not in ('on', 'off', 'value'): no('broche ' + m)
            if m == 'value' and not args: return f'edge.read(EdgePin.{pin})', N
            return f'edge.write(EdgePin.{pin}, {self.e(args[0]) if m == "value" else int(m == "on")})', None
        u = ast.unparse(args[0]) if args else ''
        if m == 'duty_u16' and freq == 50 and u.startswith('int((1550 + min(max('):
            x = args[0].args[0]                        # int(<this>)
            x = next(y for y in ast.walk(x) if isinstance(y, ast.Call) and ast.unparse(y.func) == 'max').args[0]
            return f'edge.servo(EdgePwmPin.{pin}, {self.p(x, 11)} + 90)' if not isinstance(x, (ast.Constant, ast.UnaryOp)) else f'edge.servo(EdgePwmPin.{pin}, {ast.literal_eval(x) + 90})', None
        if m == 'duty_u16' and u.isdigit(): return f'edge.writeAnalog(EdgePwmPin.{pin}, {round(int(u) / 64.06)})', None
        if m == 'duty_u16' and u.endswith('* 65535 / 100)'): return f'edge.writeAnalog(EdgePwmPin.{pin}, {self.share(args[0].args[0].left.left)})', None
        if m == 'freq': return f'edge.setFrequency(EdgePwmPin.{pin}, {self.e(args[0].args[0] if u.startswith("int(") else args[0])})', None
        if m == 'duty_u16' and isinstance(args[0], ast.Name) and self.given(u) and all(ast.unparse(x).endswith('.read_u16()') for x in self.given(u)):
            return f'edge.writeAnalog(EdgePwmPin.{pin}, {self.e(args[0])} / 64)', None
        no('impulsions : ' + u)

    # --- statements -----------------------------------------------------------------------
    def block(self, body, ind):
        out = []
        for s in body: out += self.stmt(s, ind)
        return tidy(out)
    def stmt(self, s, ind):
        k, pad = type(s).__name__, '    ' * ind
        if k in ('Pass', 'Global'): return []
        if k == 'Expr' and isinstance(s.value, ast.Constant): return []
        if k in ('Expr', 'Return', 'Assign', 'AugAssign') and not isinstance(s.value, ast.IfExp) or k == 'Return' and s.value is not None:
            choice = next((x for x in ast.walk(s.value) if isinstance(x, ast.IfExp)), None) if s.value is not None else None
            if choice:                                 # no block says a ? b : c
                def with_(part):
                    new = copy.copy(s); new.value = part if s.value is choice else replaced(s.value, choice, part); return new
                return self.stmt(ast.If(choice.test, [with_(choice.body)], [with_(choice.orelse)]), ind)
        if k == 'Expr':
            x = self.expr(s.value)[0]
            if x.startswith('buttons.check('): return [f'{pad}if ({x}) {{', pad + '}']   # only to forget a press
            return [pad + line for line in x.split('\n')] if x else []
        if k == 'Return':
            if s.value is None: return [pad + 'return']
            x, t, _ = self.expr(s.value)
            if t and self.returns.get(self.scope) != t:
                self.returns[self.scope] = t if self.scope not in self.returns else 'any'; self.changed = True
            return [pad + 'return ' + x]
        if k == 'Assign' and isinstance(s.value, ast.IfExp):  # no block says a ? b : c
            v = s.value
            return self.stmt(ast.If(v.test, [ast.Assign(s.targets, v.body)], [ast.Assign(s.targets, v.orelse)]), ind)
        if k in ('Assign', 'AugAssign'): return self.assign(s, pad)
        if k == 'If' and isinstance(s.test, ast.Call) and isinstance(s.test.func, ast.Attribute):
            kind = self.objects.get(ast.unparse(s.test.func.value))
            if s.test.func.attr == 'begin' and kind in ('Screen', 'Buttons', 'Led'): return self.block(s.body, ind)  # always there
            if (kind, s.test.func.attr) == ('Compass', 'calibrate'):
                return [pad + self.e(s.test), f'{pad}if (sensors.calibrationWorked()) {{', *self.block(s.body, ind + 1), *([pad + '} else {', *self.block(s.orelse, ind + 1)] if s.orelse else []), pad + '}']
        if k == 'If':
            out, head = [], 'if'
            while True:
                r = self.radio_test(s.test)
                out += [f'{pad}{head} ({r or self.condition(s.test)}) {{', *self.block(s.body, ind + 1)]
                if len(s.orelse) == 1 and isinstance(s.orelse[0], ast.If): s, head = s.orelse[0], '} else if'; continue
                if s.orelse: out += [pad + '} else {', *self.block(s.orelse, ind + 1)]
                return out + [pad + '}']
        if k == 'While':
            if s.orelse: no('while else')
            inside = self.block(s.body, ind + 1)
            text = ''.join(map(str, inside))
            if 'screen.' in text and not re.search(r'pause|wait|pressedWithin|nextPress|playTone', text): inside.append(pad + '    pause(20)')   # the screen shows when the program pauses
            return [f'{pad}while ({self.condition(s.test)}) {{', *inside, pad + '}']
        if k == 'Break' or k == 'Continue': return [pad + k.lower()]
        if k == 'For': return self.loop(s, ind, pad)
        if k == 'Try' and all(ast.unparse(h.type or ast.Name('x')) == 'KeyboardInterrupt' for h in s.handlers): return self.block(s.body, ind)
        if k == 'Try' and len(s.handlers) == 1 and '.index(' in ast.unparse(s.body[0]) and isinstance(s.body[0], ast.Assign):
            v = s.body[0].targets[0]
            test = ast.If(ast.Compare(v, [ast.GtE()], [ast.Constant(0)]), s.body[1:], s.handlers[0].body)
            return self.stmt(s.body[0], ind) + self.stmt(test, ind)
        no({'Try': 'try'}.get(k, k))
    def radio_test(self, t): return None
    def condition(self, t):
        if isinstance(t, ast.Call) and ast.unparse(t.func).endswith('.begin'): return self.ready(t)
        x, k, _ = self.expr(t)
        if k == N: return self.compare(t, ast.NotEq(), ast.Constant(0))[0]
        if k in (S,) or (k or '').endswith('[]'): return f'{self.p(t, 18)}.length > 0'
        return x
    def assign(self, s, pad):
        g, v = (s.target if isinstance(s, ast.AugAssign) else s.targets[0]), s.value
        if isinstance(s, ast.Assign) and len(s.targets) == 1 and isinstance(g, ast.Name) and isinstance(v, ast.BinOp) and isinstance(v.op, (ast.Add, ast.Sub)) \
                and ast.unparse(v.left) == g.id and self.types.get(self.var(g.id)) == N and self.t(v.right) == N \
                and (isinstance(v.op, ast.Add) or isinstance(v.right, ast.Constant)):
            s = ast.AugAssign(g, v.op, v.right)        # x = x + 1: one block changes x
        if isinstance(s, ast.AugAssign):
            v = ast.BinOp(s.target, s.op, s.value)
            if isinstance(s.op, (ast.Add, ast.Sub)) and isinstance(s.target, ast.Name):
                # The blocks only add: x -= 1 would come back as 0 - 1.
                if isinstance(s.op, ast.Sub) and isinstance(s.value, ast.Constant): return [f'{pad}{self.name(s.target.id)} += -{self.e(s.value)}']
                return [f'{pad}{self.name(s.target.id)} {"+" if isinstance(s.op, ast.Add) else "-"}= {self.e(s.value)}']
            return [f'{pad}{self.e(s.target)} = {self.e(v)}']
        v = s.value
        # A list repeated many times: a loop fills it.
        if isinstance(v, ast.BinOp) and isinstance(v.op, ast.Mult) and isinstance(v.left, ast.List) and len(v.left.elts) == 1 and not (isinstance(v.right, ast.Constant) and v.right.value <= 64):
            g = s.targets[0]
            if not isinstance(g, ast.Name): no('liste répétée')
            self.learn(self.var(g.id), self.t(v.left.elts[0]) + '[]')
            return [(pad, self.var(g.id), f'{self.name(g.id)} = []'), f'{pad}for (let index = 0; index < {self.p(v.right, 9)}; index++) {{', f'{pad}    {self.name(g.id)}.push({self.e(v.left.elts[0])})', pad + '}']
        # The end of a text that is not in a variable: put the text there first.
        if isinstance(v, ast.Subscript) and isinstance(v.slice, ast.Slice) and isinstance(v.slice.lower, ast.UnaryOp) and not isinstance(v.value, ast.Name) and isinstance(s.targets[0], ast.Name):
            g = s.targets[0]
            return self.assign(ast.Assign([g], v.value), pad) + self.assign(ast.Assign([g], ast.Subscript(ast.Name(g.id, ast.Load()), v.slice)), pad)
        out = []
        for g in s.targets:
            if isinstance(g, ast.Tuple) and isinstance(s.value, ast.Attribute) and s.value.attr == 'center':
                for x, w in zip(g.elts, ('CenterX', 'CenterY'), strict=False):
                    self.learn(self.var(x.id), N); out.append((pad, self.var(x.id), f'{self.name(x.id)} = screen.info(ScreenInfo.{w})'))
                continue
            if isinstance(g, ast.Tuple):
                if not isinstance(s.value, ast.Tuple): no('affectation multiple')
                names = {x.id for x in g.elts if isinstance(x, ast.Name)}
                for v in s.value.elts:
                    if {y.id for y in ast.walk(v) if isinstance(y, ast.Name)} & names: no('échange de variables')
                for x, v in zip(g.elts, s.value.elts, strict=False): out += self.assign(ast.Assign([x], v), pad)
                continue
            v = s.value
            if isinstance(v, ast.Call) and isinstance(v.func, ast.Attribute) and self.objects.get(ast.unparse(v.func.value)) == 'UsbFile' and v.func.attr != 'is_empty':
                out.append(pad + self.e(v)); x, t = 'usbFile.hasWorked()', B
            elif isinstance(v, ast.Call) and isinstance(v.func, ast.Attribute) and v.func.attr == 'value' and self.objects.get(ast.unparse(v.func.value)) == 'Radio' and isinstance(g, ast.Name):
                who = self.e(v.args[0]); self.heard[g.id] = f'radio.isHeard({who})'
                x, t, _ = self.expr(v)
            elif isinstance(v, ast.Constant) and v.value is None and isinstance(g, ast.Name):
                t = self.types.get(self.var(g.id))
                if t is None and not self.final: continue
                if t != N or not self.absent(g.id): no('None')
                x = '-1'                               # a number that the measurements never give
            elif isinstance(v, ast.Constant) and v.value == '' and isinstance(g, ast.Name) and any('.wait_for_press(' in ast.unparse(x) for x in self.given(g.id)):
                x, t = '0', 'button'
            else: x, t, _ = self.expr(v)
            if isinstance(v, ast.Call) and isinstance(v.func, ast.Attribute) and v.func.attr == 'rssi' and isinstance(g, ast.Name):
                self.heard[g.id] = f'radio.isHeard({self.e(v.args[0])})'
            if isinstance(g, ast.Name):
                self.learn(self.var(g.id), t)
                out.append((pad, self.var(g.id), f'{self.name(g.id)} = {x}'))
            else: out.append(f'{pad}{self.e(g)} = {x}')
        return out
    def loop(self, s, ind, pad):
        if not isinstance(s.target, ast.Name): no('boucle sur plusieurs variables')
        key, v, it = self.var(s.target.id), self.name(s.target.id), s.iter
        if isinstance(it, ast.Call) and ast.unparse(it.func) == 'range':
            self.learn(key, N); self.loops.add(key)
            a = it.args
            lo, hi, step = (ast.Constant(0), a[0], 1) if len(a) == 1 else (a[0], a[1], 1 if len(a) == 2 else ast.literal_eval(a[2]))
            body = self.block(s.body, ind + 1)
            used = any(isinstance(n, ast.Name) and n.id == s.target.id for b in s.body for n in ast.walk(b))
            if step != 1 or not (isinstance(lo, ast.Constant) and lo.value == 0):
                if any(isinstance(n, ast.Continue) for b in s.body for n in ast.walk(b)): no('continue dans une boucle à pas')
                self.loops.discard(key)
                op = '<' if step > 0 else '>'
                if isinstance(hi, ast.Constant) and step == 1: end = f'<= {hi.value - 1}'
                else: end = f'{op} {self.p(hi, 9)}'
                return [(pad, key, f'{v} = {self.e(lo)}'), f'{pad}while ({v} {end}) {{', *body, f'{pad}    {v} += {step}', pad + '}']
            if step == 1:
                end = f'{hi.value - 1}' if isinstance(hi, ast.Constant) and used else None
                cond = f'<= {end}' if end else f'< {self.p(hi, 9)}'
                if used and not end: cond = f'<= {self.p(hi, 11)} - 1'
                return [f'{pad}for (let {v} = {self.e(lo)}; {v} {cond}; {v}++) {{', *body, pad + '}']
            op = '<' if step > 0 else '>'
            return [f'{pad}for (let {v} = {self.e(lo)}; {v} {op} {self.p(hi, 9)}; {v} {"+" if step > 0 else "-"}= {abs(step)}) {{', *body, pad + '}']
        t = self.t(it) or ''
        self.learn(key, S if t == S else t[:-2] if t.endswith('[]') and t != '[]' else None); self.loops.add(key)
        each = self.e(it) if t != S else f'{self.p(it, 18)}.split("")'
        return [f'{pad}for (let {v} of {each}) {{', *self.block(s.body, ind + 1), pad + '}']

    # --- the whole program ----------------------------------------------------------------
    def declare(self, lines, owner, params=()):
        """Say `let` at the first assignment when it stands alone at the start of the scope, else at the top."""
        base = '    ' if owner else ''
        done, top, out = set(params), [], []
        for l in lines:
            if isinstance(l, str): out.append(l); continue
            pad, key, text = l
            if key[0] == owner and key[1] not in done:
                done.add(key[1]); t = self.types.get(key)
                if t in (None, 'any', '[]'): no(f'type de {key[1]} inconnu')
                ann = number(t)
                if pad == base and not self.seen(out, key[1]): out.append(f'{pad}let {text.replace(" = ", ": " + ann + " = ", 1) if text.endswith("= []") else text}'); continue
                zero = {N: '0', S: '""', B: 'false', 'button': '0', 'position': '0'}.get(t, '[]')
                top.append(f'{base}let {self.name(key[1])}' + (f': {ann}' if zero == '[]' else '') + f' = {zero}')
            out.append(pad + text)
        return top + out
    def seen(self, lines, n):
        return any(re.search(r'\b' + re.escape(self.name(n)) + r'\b', l) for l in lines)
    def shared(self, texts):
        """The global variables that the functions use are declared before everything."""
        return {n.id for f in self.functions.values() for n in ast.walk(f) if isinstance(n, ast.Name)}

    def translate(self):
        for _ in range(12):
            self.changed, self.loops, self.handlers, self.decimals = False, set(), [], set()
            functions = []
            for name, f in self.functions.items():
                self.scope = name
                functions.append((f, self.block(f.body, 1)))
            self.scope = None
            main = self.receivers() + self.main() if self.received else self.main()
            if self.final: break
            self.final = not self.changed
        # The screen shows one decimal by itself. It is a setting for all its values: only when they agree.
        if len(self.decimals) == 1 and (next(iter(self.decimals)) or 0) > 1: main = [f'screen.setDecimals({next(iter(self.decimals))})', *main]
        out = []
        for f, body in functions:
            self.scope = f.name
            ps = []
            for a in f.args.args:
                t = self.types.get((f.name, a.arg))
                if t in (None, 'any', '[]'): no(f'type de {a.arg} inconnu')
                ps.append(f'{self.name(a.arg)}: {number(t)}')
            body = self.declare(body, f.name, [a.arg for a in f.args.args])
            out += [f'function {self.name(f.name)}({", ".join(ps)}) {{', *body, '}']
        self.scope = None
        return '\n'.join(kept_values(out + self.declare(main, None))) + '\n'
    def main(self):
        body, kept = self.body, []
        for s in body:
            kept.append(s)
            if isinstance(s, ast.While): s.body[:] = self.events(s.body)
        body = kept
        last = body[-1] if body else None
        if isinstance(last, ast.While) and ast.unparse(last.test) == 'True' and not self.leaves(last.body):
            presses, loop = self.presses(body[:-1], last.body)
            out = self.block(body[:-1], 0)
            for button, action in presses: out += [f'buttons.onEvent(BoardButton.{BUTTONS[button]}, ButtonEvent.Pressed, function () {{', *self.block(action, 1), '})']
            inside = self.block(loop, 1)
            if all(isinstance(l, str) and re.fullmatch(r' *pause\(\d+\)', l) for l in inside): return out     # only there to keep Python busy
            return out + ['forever(function () {', *inside, '})']
        return self.block(body, 0)
    def presses(self, start, loop):
        """The buttons that the loop asks, as events, and what is left of the loop. An event acts at any time, even while
        the loop waits: the buttons stay in the loop when this would change what the program does."""
        found, kept = [], []
        for s in loop:
            got = self.pressed(s) if isinstance(s, ast.If) else None
            if got: found += got
            else: kept.append(s)
        asked = {'was_pressed', 'was_released', 'get_presses', 'wait_for_press'}
        actions = [s for _, action in found for s in action]
        others = [x for x in self.steps([*start, *kept, *actions]) if isinstance(x, ast.Attribute) and x.attr in asked]
        if not found or others or self.waits_in(start) or self.waits_in(actions): return [], loop
        changed = self.changes(actions)
        for s in kept:                                 # set again at each turn: the value of the event would be lost
            if isinstance(s, ast.Assign) and {g.id for g in s.targets if isinstance(g, ast.Name)} & changed - {x.id for x in ast.walk(s.value) if isinstance(x, ast.Name)}: return [], loop
        turn = ['wait' if self.is_wait(x) else x.id for x in self.steps(kept) if self.is_wait(x) or isinstance(x, ast.Name) and x.id in changed]
        while turn and turn[-1] == 'wait': turn.pop()
        if any(x == 'wait' and set(turn[:i]) & set(turn[i:]) - {'wait'} for i, x in enumerate(turn)): return [], loop
        return found, kept
    def pressed(self, s):
        """[(button, what to do)] when the test only asks if buttons were pressed, else None."""
        def buttons(t):
            if isinstance(t, ast.BoolOp) and isinstance(t.op, ast.Or):
                each = [buttons(v) for v in t.values]
                return [b for x in each for b in x] if all(each) else None
            if isinstance(t, ast.Call) and isinstance(t.func, ast.Attribute) and t.func.attr == 'was_pressed' and self.objects.get(ast.unparse(t.func.value)) == 'Buttons' \
                    and len(t.args) == 1 and isinstance(t.args[0], ast.Constant) and t.args[0].value in BUTTONS: return [t.args[0].value]
        test, action = s.test, s.body
        if isinstance(test, ast.BoolOp) and isinstance(test.op, ast.And) and not s.orelse:
            rest = test.values[1:]
            test, action = test.values[0], [ast.If(rest[0] if len(rest) == 1 else ast.BoolOp(ast.And(), rest), s.body, [])]
        which = buttons(test)
        if not which: return None
        after = []
        if s.orelse:
            after = self.pressed(s.orelse[0]) if len(s.orelse) == 1 and isinstance(s.orelse[0], ast.If) else None
            if not after: return None
        return [(b, action) for b in which] + after
    def steps(self, nodes, seen=()):
        """Everything that runs, in the order of the program, with the inside of its functions."""
        for n in nodes:
            yield from self.steps([n.value, *n.targets] if isinstance(n, ast.Assign) else ast.iter_child_nodes(n), seen)
            yield n
            if isinstance(n, ast.Call) and isinstance(n.func, ast.Name) and n.func.id in self.functions and n.func.id not in seen:
                mine = self.locals[n.func.id]
                yield from (x for x in self.steps(self.functions[n.func.id].body, (*seen, n.func.id)) if not (isinstance(x, ast.Name) and x.id in mine))
    def is_wait(self, n):
        return isinstance(n, ast.Call) and bool(re.search(r'(?:^|\.)(?:sleep\w*|wait_\w+|calibrate\w*|scroll\w*|scan\w*|tone|play\w*|beep)$', ast.unparse(n.func)))
    def waits_in(self, body): return any(map(self.is_wait, self.steps(body)))
    def changes(self, body):
        """The variables that these lines change, lists included."""
        out = set()
        for x in self.steps(body):
            if isinstance(x, ast.Subscript) and isinstance(x.ctx, ast.Store) or isinstance(x, ast.Attribute) and x.attr in ('append', 'insert', 'extend', 'pop', 'clear', 'remove'):
                out |= {y.id for y in ast.walk(x.value) if isinstance(y, ast.Name) and y.id not in self.objects}
            elif isinstance(x, ast.Name) and isinstance(x.ctx, ast.Store): out.add(x.id)
        return out
    def events(self, body):
        out, i = [], 0
        while i < len(body):
            s = body[i]
            if isinstance(s, ast.Assign) and isinstance(s.value, ast.Call) and ast.unparse(s.value.func) == 'steami_radio_take':
                test = body[i + 1] if i + 1 < len(body) else None
                if not isinstance(test, ast.If) or test.orelse or 'None' not in ast.unparse(test.test): no('réception radio')
                g = s.targets[0]
                self.received.append((ast.literal_eval(s.value.args[0]), [x.id for x in g.elts] if isinstance(g, ast.Tuple) else [g.id], test.body)); i += 2; continue
            out.append(s); i += 1
        return out
    def receivers(self):
        out = []
        for kind, names, body in self.received:
            text = kind == 0 or kind == 2 and any(self.is_text(n, names[1]) for b in body for n in ast.walk(b))
            self.scope = '<radio %d>' % kind
            self.locals[self.scope] = set(names)
            for n, t in zip(names, (S, S if text else N) if kind == 2 else (S if text else N,), strict=False): self.types[self.scope, n] = t
            on = ['Text', 'Number', 'NamedText' if text else 'Value'][kind]
            out += [f'radio.onReceived{on}(function ({", ".join(self.name(n) for n in names)}) {{', *self.block(body, 1), '})']
            self.scope = None
        return out
    def is_text(self, n, name):
        def here(x): return isinstance(x, ast.Name) and x.id == name
        if isinstance(n, ast.Compare) and (here(n.left) or any(map(here, n.comparators))):
            return any(isinstance(x, ast.Constant) and isinstance(x.value, str) for x in [n.left, *n.comparators])
        if isinstance(n, ast.Subscript): return here(n.value)
        if isinstance(n, ast.For): return here(n.iter)
        if isinstance(n, ast.Call):
            f = ast.unparse(n.func)
            if f in ('len', 'ord', 'caesar_cipher') or f.endswith('.index'): return bool(n.args) and here(n.args[0])
            return isinstance(n.func, ast.Attribute) and here(n.func.value)
        return False
    def leaves(self, body, inner=False):
        for s in body:
            if isinstance(s, (ast.Break, ast.Continue)) and not inner: return True
            if isinstance(s, ast.If) and (self.leaves(s.body, inner) or self.leaves(s.orelse, inner)): return True
        return False


def kept_values(lines):
    """An empty list, 0, an empty text or false that only a function or an event uses: the blocks forget its `let`, and
    then make a new variable at each call. A block that sets it keeps one variable for the whole program, and shows its
    value to the student."""
    text, out, inside = '\n'.join(lines), [], []
    for block in re.findall(r'^(?:function .*|.*\(function \(.*)\{\n(?:(?: .*)?\n)*', text, re.M): inside.append(block)
    for l in text.split('\n'):
        out.append(l)
        found = re.fullmatch(r'let (\w+)(?:: .*\[\])? = (\[\]|0|""|false)', l)
        if found and not re.search(rf'^ *{found[1]} [-+*/%]?= ', text, re.M) and any(re.search(rf'\b{found[1]}\b', b) for b in inside):
            out.append(f'{found[1]} = {found[2]}')
    return out


def translate(source): return Translator(source).translate()
