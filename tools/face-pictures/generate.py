#!/usr/bin/env python3
"""Put the picture of each face in the list of the block "show face".

The shapes come from the library of the board (SteamiScreenConst.h of arduino-steami-lib): the
pictures are the faces that the screen shows. Usage, from the root of the repository:

    tools/face-pictures/generate.py <folder of arduino-steami-lib>
"""

import base64
import math
import re
import sys
from pathlib import Path

SCREEN = Path("pxt-steami/libs/core/screen.ts")
BACKGROUND = "#000"
COLOR = "#ff0"
BAR = 255


def numbers(text):
    return [int(n) for n in re.findall(r"\d+", text)]


def read_faces(library):
    header = (Path(library) / "lib/steami_board/src/SteamiScreenConst.h").read_text()
    table = re.search(r"STEAMI_FACE_SHAPES\[\d+\]\[6\] = \{(.*?)\n\};", header, re.S).group(1)
    shapes = [numbers(row) for row in re.findall(r"\{([^{}]*)\}", table)]
    sizes = numbers(re.search(r"STEAMI_FACE_SIZES\[\d+\] = \{(.*?)\}", header).group(1))
    faces = []
    for size in sizes:
        faces.append(shapes[:size])
        shapes = shapes[size:]
    assert not shapes
    return faces


def point(cx, cy, radius, degrees):
    angle = math.radians(degrees)
    return f"{cx + radius * math.cos(angle):.0f} {cy + radius * math.sin(angle):.0f}"


def draw(shape):
    if shape[5] == BAR:
        x0, y0, x1, y1, width, _ = shape
        return f'<path d="M{x0} {y0}L{x1} {y1}" stroke="{COLOR}" stroke-width="{width}"/>'
    cx, cy, outer, inner, start, sweep = shape
    color = COLOR
    if inner > outer:  # drawn in black
        outer, inner, color = inner, outer, BACKGROUND
    if sweep == 180:
        if inner == 0:
            return f'<circle cx="{cx}" cy="{cy}" r="{outer}" fill="{color}"/>'
        middle, width = (outer + inner) / 2, outer - inner
        return (
            f'<circle cx="{cx}" cy="{cy}" r="{middle:g}" fill="none" stroke="{color}"'
            f' stroke-width="{width}"/>'
        )
    first, last = 2 * start, 2 * (start + sweep)
    large = int(2 * sweep > 180)
    path = f"M{point(cx, cy, outer, first)}A{outer} {outer} 0 {large} 1 {point(cx, cy, outer, last)}"
    if inner == 0:
        path += f"L{cx} {cy}Z"
    else:
        path += f"L{point(cx, cy, inner, last)}A{inner} {inner} 0 {large} 0 {point(cx, cy, inner, first)}Z"
    return f'<path d="{path}" fill="{color}"/>'


def picture(shapes):
    # A size: Firefox does not draw in a block a picture that has none.
    svg = (
        '<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" viewBox="0 0 240 240">'
        f'<circle cx="120" cy="120" r="120" fill="{BACKGROUND}"/>'
        + "".join(draw(shape) for shape in shapes)
        + "</svg>"
    )
    return "data:image/svg+xml;base64," + base64.b64encode(svg.encode()).decode()


def main():
    faces = read_faces(sys.argv[1])
    source = SCREEN.read_text()
    start = source.index("enum ScreenFace {")
    end = source.index("}", start)
    lines = source[start:end].split("\n")
    index = 0
    for i, line in enumerate(lines):
        comment = re.match(r'(\s*//% block="[^"]*")', line)
        if comment:
            lines[i] = f'{comment.group(1)} iconURL="{picture(faces[index])}"'
            index += 1
    assert index == len(faces), "ScreenFace must have the faces of SteamiFace, in the same order"
    SCREEN.write_text(source[:start] + "\n".join(lines) + source[end:])


main()
