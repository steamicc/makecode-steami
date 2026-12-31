"""Rewrite a few forms of ordinary MicroPython into the simpler ones that translate.py reads.

Nothing here knows MakeCode: what cannot be rewritten without changing the program is left as it is, and
translate.py then refuses it.
"""
import ast

MODULES = {'math', 'random'}
AXES = {'Accelerometer': ('x', 'y', 'z'), 'Gyroscope': ('x', 'y', 'z'), 'Magnetometer': ('x', 'y', 'z'), 'Color': ('red', 'green', 'blue')}


def ordinary(tree):
    names = {n.id for n in ast.walk(tree) if isinstance(n, ast.Name)} | {a.arg for a in ast.walk(tree) if isinstance(a, ast.arg)}
    imported(tree)
    pairs(tree, names)
    readings(tree, names)
    Stop().visit(tree)
    return ast.fix_missing_locations(tree)


def stored(tree, name):
    """The assignments of a name, or None when something else than a plain assignment gives it a value."""
    plain = [s for s in ast.walk(tree) if isinstance(s, ast.Assign) and any(isinstance(g, ast.Name) and g.id == name for g in s.targets)]
    count = sum(isinstance(n, ast.Name) and n.id == name and not isinstance(n.ctx, ast.Load) for n in ast.walk(tree)) \
        + sum(a.arg == name for a in ast.walk(tree) if isinstance(a, ast.arg))
    return plain if len(plain) == count else None


def free(name, names):
    while name in names: name += '_'
    names.add(name)
    return name


class Replace(ast.NodeTransformer):
    def __init__(self, test): self.test = test
    def generic_visit(self, n):
        new = self.test(n)
        return new if new is not None else super().generic_visit(n)


def imported(tree):
    """`from math import cos` and `cos(x)` -> `math.cos(x)`."""
    known = {}
    for s in list(tree.body):
        if isinstance(s, ast.ImportFrom) and s.module in MODULES and all(a.name != '*' and stored(tree, a.asname or a.name) == [] for a in s.names):
            known |= {a.asname or a.name: (s.module, a.name) for a in s.names}
            tree.body.remove(s)
    Replace(lambda n: ast.Attribute(ast.Name(known[n.id][0], ast.Load()), known[n.id][1], ast.Load())
            if isinstance(n, ast.Name) and n.id in known else None).visit(tree)


def pairs(tree, names):
    """`for a, b in pairs:` -> one variable for the pair, and a list for each pair written in the program."""
    loops = [s for s in ast.walk(tree) if isinstance(s, ast.For) and isinstance(s.target, ast.Tuple) and all(isinstance(x, ast.Name) for x in s.target.elts)
             and not (isinstance(s.iter, ast.Call))]
    if not loops: return
    sizes = {len(s.target.elts) for s in loops}
    for n in ast.walk(tree):
        if not isinstance(n, (ast.List, ast.Tuple)) or not n.elts: continue
        if all(isinstance(x, ast.Tuple) and len(x.elts) in sizes for x in n.elts): n.elts = [ast.List(x.elts, ast.Load()) for x in n.elts]
    for s in ast.walk(tree):
        if isinstance(s, ast.Assign) and isinstance(s.value, ast.Tuple) and isinstance(s.targets[0], ast.Name) and all(isinstance(x, ast.List) for x in s.value.elts):
            s.value = ast.List(s.value.elts, ast.Load())
    for s in loops:
        one = free({2: 'paire', 3: 'trio'}.get(len(s.target.elts), 'ligne'), names)
        s.body[:0] = [ast.Assign([x], ast.Subscript(ast.Name(one, ast.Load()), ast.Constant(i), ast.Load())) for i, x in enumerate(s.target.elts)]
        s.target = ast.Name(one, ast.Store())
        names.discard(one)                             # the next loop may take the same name


def readings(tree, names):
    """`x, y, z = sensor.read()`, and `a = sensor.read()` whose program only reads `a.x`, `a.y` or `a.z`."""
    sensors = {s.targets[0].id: s.value.func.id for s in ast.walk(tree) if isinstance(s, ast.Assign) and isinstance(s.targets[0], ast.Name)
               and isinstance(s.value, ast.Call) and isinstance(s.value.func, ast.Name) and s.value.func.id in AXES}
    def sensor(v):
        if isinstance(v, ast.Call) and isinstance(v.func, ast.Attribute) and v.func.attr == 'read' and not v.args and isinstance(v.func.value, ast.Name):
            return sensors.get(v.func.value.id)
    def ask(v, axis): return ast.Call(ast.Attribute(v.func.value, axis, ast.Load()), [], [])
    several = {}
    for s in ast.walk(tree):
        if not isinstance(s, ast.Assign) or len(s.targets) != 1 or not sensor(s.value): continue
        g, axes = s.targets[0], AXES[sensor(s.value)]
        if isinstance(g, ast.Tuple) and len(g.elts) == 3: s.value = ast.Tuple([ask(s.value, a) for a in axes], ast.Load())
        elif isinstance(g, ast.Name): several[g.id] = axes
    for name, axes in several.items():
        uses = [n for n in ast.walk(tree) if isinstance(n, ast.Attribute) and isinstance(n.value, ast.Name) and n.value.id == name]
        loads = sum(isinstance(n, ast.Name) and n.id == name and isinstance(n.ctx, ast.Load) for n in ast.walk(tree))
        given = stored(tree, name)
        if len(uses) != loads or any(n.attr not in axes for n in uses) or not given or not all(sensor(s.value) for s in given): continue
        new = {a: free(f'{name}_{a}', names) for a in axes if any(n.attr == a for n in uses)}
        for s in given:
            s.targets, s.value = [ast.Tuple([ast.Name(v, ast.Store()) for v in new.values()], ast.Store())], ast.Tuple([ask(s.value, a) for a in new], ast.Load())
        Replace(lambda n, new=new, name=name: ast.Name(new[n.attr], ast.Load()) if isinstance(n, ast.Attribute) and isinstance(n.value, ast.Name) and n.value.id == name else None).visit(tree)


class Stop(ast.NodeTransformer):
    """`raise SystemExit`: a program of blocks does not stop, it waits for ever."""
    def visit_Raise(self, n):
        if ast.unparse(n).removesuffix('()') != 'raise SystemExit': return n
        return ast.parse('while True:\n    sleep_ms(1000)').body[0]
