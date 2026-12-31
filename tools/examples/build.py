#!/usr/bin/env python3
"""Write the pages and the galleries of the examples, from the examples of micropython-steami-sample.

Nothing of them is kept in this repository but examples.json: the release to take, its sha256, and for each
example its title and its page of the wiki, from the catalogue of the MicroPython editor. Usage:

    build.py                       write pxt-steami/docs/examples/ and pxt-steami/docs/gallery/
    build.py --follow [vX.Y.Z]     first take this release, or the latest one, and the titles of today
    build.py --variants            only list the programs of variants/ whose original has changed
"""
import ast
import hashlib
import io
import json
import pathlib
import re
import sys
import urllib.request
import zipfile

sys.path.insert(0, str(pathlib.Path(__file__).parent))
from translate import Unsupported, translate  # noqa: E402

HERE = pathlib.Path(__file__).resolve().parent
PXT = HERE.parent.parent / 'pxt-steami'
PIN = HERE / 'examples.json'
TEXTS = HERE / 'texts.json'  # written by hand, where the first lines of the program say it badly
OWN = HERE / 'own.json'  # the examples written here, for what MicroPython has no program for: first in their row
BANNERS = HERE / 'banners.json'  # the drawing of the wiki for each card, else a picture of the simulator
SAMPLE = 'https://github.com/steamicc/micropython-steami-sample/releases'
CATALOGUE = 'https://python.steami.cc/exemples/index.json'
LEVELS = {'debutant': 1, 'intermediaire': 2, 'avance': 3}
# The rows written by hand in pxt-steami/docs, and the row they come after.
HAND_ROWS = {
    'premiers': {
        "Fiches Let's STEAM": 'letssteam',
        'Expérimentations TheDexterLab': 'thedexterlab',
    }
}
# The rows written by hand that close the home page, after all the examples.
LAST_ROWS = {
    'Idées de projets': 'letssteam-projets',
    'Inclusion et équité': 'letssteam-inclusion',
}
# The programs written by hand, for the few that the translation leaves far from what one writes with blocks:
# <example>.ts replaces the translation. Its first line keeps the sum of the program that it was written from.
VARIANTS = HERE / 'variants'
VARIANT_HEAD = re.compile(r'// Written by hand from the program with this sum: ([0-9a-f]{12})\n')
ROW_MIN = 3  # a shorter row has no place on the home page: its examples stay in the list and the search
GENERATED = '<!-- Written by tools/examples/build.py: do not edit. -->\n\n'


def fetch(url):
    request = urllib.request.Request(url, headers={'User-Agent': 'makecode-steami'})
    with urllib.request.urlopen(request, timeout=60) as answer:
        return answer.read(), answer.geturl()


def archive_url(version):
    return f'{SAMPLE}/download/{version}/steami-micropython-exemples-{version}.zip'


def archive(version, sha256=None):
    """The examples of a release, checked against the pinned sum. Kept in a cache."""
    cache = HERE / '.cache' / f'{version}.zip'
    data = cache.read_bytes() if cache.exists() else fetch(archive_url(version))[0]
    found = hashlib.sha256(data).hexdigest()
    if sha256 and found != sha256:
        cache.unlink(missing_ok=True)
        sys.exit(f'The archive of {version} is not the pinned one (sha256 {found}).')
    cache.parent.mkdir(exist_ok=True)
    cache.write_bytes(data)
    return zipfile.ZipFile(io.BytesIO(data)), found


def code_sum(source):
    """What tells that a program has changed: its code, not the text that presents it."""
    first = ast.parse(source).body[0]
    skip = first.end_lineno if isinstance(first, ast.Expr) and isinstance(first.value, ast.Constant) else 0
    return hashlib.sha256('\n'.join(source.split('\n')[skip:]).strip().encode()).hexdigest()[:12]


def variant(example):
    """The program written by hand for this example and the sum of its original, or None."""
    path = VARIANTS / f'{example}.ts'
    if not path.exists():
        return None
    text = path.read_text()
    head = VARIANT_HEAD.match(text) or sys.exit(f'{path.relative_to(HERE)}: its first line does not say the sum of its original.')
    return text[head.end():], head[1]


def old_variants(files):
    """The variants whose original has changed since they were written, with the sum of today."""
    found = []
    for path in sorted(VARIANTS.rglob('*.ts')):
        example = path.relative_to(VARIANTS).with_suffix('').as_posix()
        today = sums_of(files, example)
        if variant(example)[1] not in today:
            found.append((example, today[0]))
    return found


def sources_of(files, example):
    """The programs of the example. First the version written with the functional blocks, the closest to these ones."""
    paths = (f'examples/{example}/{name}.py' for name in ('main-vittascience', 'main'))
    return [files.read(path).decode() for path in paths if path in files.namelist()]


def sums_of(files, example):
    """The sums of these programs: a variant may be written from one or the other."""
    return [code_sum(source) for source in sources_of(files, example)]


def source_of(files, example):
    """The program that the page presents."""
    sources, by_hand = sources_of(files, example), variant(example)
    return next((s for s in sources if by_hand and code_sum(s) == by_hand[1]), sources[0])


def translated(files, example):
    """The program in TypeScript, or None, with its Python source, or why it has none."""
    source = source_of(files, example)
    if by_hand := variant(example):
        return by_hand[0], source
    try:
        return translate(source), source
    except Unsupported as why:
        return None, str(why)


def described(source):
    """What the program does and what it needs, from its first lines, without what is about Python files."""
    parts = [' '.join(p.split()) for p in ast.get_docstring(ast.parse(source)).split('\n\n')]
    hardware = next((p.split(':', 1)[1].strip() for p in parts if p.startswith('Matériel')), '')
    kept, credits = [], []
    for part in parts[1:]:
        if re.match(r'Matériel|Firmware|Lancer|Licence|Source|Attention à mpremote', part):
            break
        part = re.sub(r'^(Même programme que `main\.py`|Écrit comme les blocs le régénèrent).*?[.:](?=\s|$)\s*', '', part)
        part = re.sub(r'^Le programme de la page Blocs du wiki\s*[.:]\s*', '', part)
        for sentence in re.split(r'(?<=[.!?])\s+(?=[^a-z»])(?![^«]*»)', part):
            if re.search(r"D'après|CC BY", sentence):
                credits.append(sentence)
            elif sentence and not re.search(r'\.py\b|régénèr|mpremote|Vittascience|MicroPython|Ctrl-', sentence):
                kept.append(sentence[0].upper() + sentence[1:])
    return kept, hardware, ' '.join(credits)


def shortened(about, most=230):
    """The first sentences, for a card."""
    text = about[0]
    for sentence in about[1:]:
        if len(text) + len(sentence) >= most:
            break
        text += ' ' + sentence
    return text


def follow(version):
    if not version:
        version = fetch(f'{SAMPLE}/latest')[1].rsplit('/', 1)[1]
    if not re.fullmatch(r'v\d+\.\d+\.\d+', version):
        sys.exit(f'Not a release: {version}')
    files, sha256 = archive(version)
    catalogue = json.loads(fetch(CATALOGUE)[0])
    texts = json.loads(TEXTS.read_text())
    pin = json.loads(PIN.read_text()) if PIN.exists() else {}
    skip, others = pin.get('skip', {}), pin.get('others', [])
    known = {e['id']: e for e in catalogue['exemples']}

    def entry_of(i):
        link = known[i].get('lien') or {}
        said = i in texts or described(translated(files, i)[1])[0]
        return {'id': i, 'title': known[i]['titre'], **({} if said else {'description': known[i]['description']}),
                **({'url': link['url'], 'page': link['page']} if link else {})}

    rows = []
    for entry in json.loads(files.read('classement.json'))['entrees']:
        for row in entry['rubriques']:
            examples = []
            for i in row['programmes']:
                if i in skip or i not in known or not translated(files, i)[0]:
                    continue
                examples.append(entry_of(i))
            if examples:
                rows.append({'key': row['cle'], 'name': row['nom'], 'level': row['niveau'], 'examples': examples})
    # The programs that the wiki shows and that classement.json leaves out: a page, but no card.
    others = [entry_of(e['id']) if e['id'] in known else e for e in others]
    PIN.write_text(json.dumps({'version': version, 'sha256': sha256, 'skip': skip, 'others': others, 'rows': rows},
                              ensure_ascii=False, indent=2) + '\n')
    # The home page reads its rows here: this file is not generated, only its galleries are.
    path = PXT / 'targetconfig.json'
    text = re.sub(r',\n    "galleries": \{.*?\n    \}', '', path.read_text(), flags=re.S).rstrip()
    block = json.dumps({'galleries': galleries(rows)}, ensure_ascii=False, indent=4)[2:-2]
    path.write_text(text[:-1].rstrip() + ',\n' + block + '\n}\n')


def galleries(rows):
    found = {}
    for row in rows:
        if len(row['examples']) >= ROW_MIN:
            found[row['name']] = f'gallery/{row["key"]}'
        found.update(HAND_ROWS.get(row['key'], {}))
    return found | LAST_ROWS


def slug(example):
    return example.replace('/', '-')


def picture(example, banners):
    return banners[example].replace('/', '-') + '.webp' if example in banners else slug(example) + '.png'


def card(row, example, description, image):
    return {'name': example['title'], 'description': description, 'url': f'/examples/{slug(example["id"])}',
            'cardType': 'example', 'imageUrl': f'/static/examples/{image}',
            'difficulty': LEVELS[row['level']]}


def page(version, example, program, about, hardware, credits):
    out = [GENERATED + f'# {example["title"]}\n', ' '.join(about) + '\n']
    if hardware:
        out.append(f'**Matériel :** {hardware}\n')
    out.append('```blocks\n' + program + '```\n')
    if 'modules.servo' in program:
        out.append('```package\njacdac-servo\n```\n')
    if 'url' in example:
        out.append(f'En savoir plus : [{example["page"]}]({example["url"]}).\n')
    source = f'https://github.com/steamicc/micropython-steami-sample/tree/{version}/examples/{example["id"]}'
    how = 'Programme écrit pour les blocs, à partir de' if variant(example['id']) else 'Programme traduit automatiquement de'
    out.append(f'{how} sa version en MicroPython, [{example["id"]}]({source}).\n')
    if credits:
        out.append(credits + '\n')
    return '\n'.join(out)


def own_page(example):
    out = [GENERATED + f'# {example["title"]}\n', ' '.join([example['about'], *example['details']]) + '\n',
           f'**Matériel :** {example["hardware"]}\n', '```blocks\n' + example['program'] + '```\n',
           '```package\n' + '\n'.join(example['packages']) + '\n```\n',
           f'En savoir plus : [{example["page"]}]({example["url"]}).\n']
    return '\n'.join(out)


def build():
    pin = json.loads(PIN.read_text())
    rows = pin['rows']
    if json.loads((PXT / 'targetconfig.json').read_text()).get('galleries') != galleries(rows):
        sys.exit('The rows of targetconfig.json are not those of examples.json: run build.py --follow.')
    files, _ = archive(pin['version'], pin['sha256'])
    pages, gallery = PXT / 'docs' / 'examples', PXT / 'docs' / 'gallery'
    for folder in (pages, gallery):
        folder.mkdir(exist_ok=True)
        for old in folder.glob('*.md'):
            old.unlink()
    for example, today in old_variants(files):
        print(f'::warning::variants/{example}.ts: its MicroPython program has changed (its sum is now {today}). Compare them.')
    texts = json.loads(TEXTS.read_text())
    if stray := set(texts) - {e['id'] for r in rows for e in r['examples']}:
        sys.exit(f'texts.json speaks of examples that are not here: {", ".join(sorted(stray))}')
    banners = json.loads(BANNERS.read_text())['examples']
    if stray := set(banners) - {e['id'] for r in rows for e in r['examples']}:
        sys.exit(f'banners.json speaks of examples that are not here: {", ".join(sorted(stray))}')

    def write_page(example):
        program, source = translated(files, example['id'])
        if not program:
            sys.exit(f'{example["id"]}: no translation any more ({source}). Run build.py --follow.')
        about, hardware, credits = described(source)
        about = [texts[example['id']]] if example['id'] in texts else about or [example['description']]
        (pages / f'{slug(example["id"])}.md').write_text(page(pin['version'], example, program, about, hardware, credits))
        return about

    own = json.loads(OWN.read_text())
    if stray := {e['row'] for e in own} - {r['key'] for r in rows}:
        sys.exit(f'own.json names rows that are not here: {", ".join(sorted(stray))}')
    count, whole = 0, ''
    for row in rows:
        cards = []
        for example in (e for e in own if e['row'] == row['key']):
            (pages / f'{slug(example["id"])}.md').write_text(own_page(example))
            image = example['banner'].replace('/', '-') + '.webp'
            cards.append(card({'level': example['level']}, example, example['about'], image))
            count += 1
        for example in row['examples']:
            about = write_page(example)
            cards.append(card(row, example, shortened(about), picture(example['id'], banners)))
            count += 1
        cards = f'## {row["name"]}\n\n```codecard\n{json.dumps(cards, ensure_ascii=False, indent=2)}\n```\n'
        (gallery / f'{row["key"]}.md').write_text(f'{GENERATED}# {row["name"]}\n\n{cards}')
        whole += '\n' + cards
    for example in pin.get('others', []):
        write_page(example)
    (PXT / 'docs' / 'examples.md').write_text(f'{GENERATED}# Exemples\n{whole}')
    if plain := [e['id'] for r in rows for e in r['examples'] if e['id'] not in banners]:
        print(f'No drawing in banners.json, their cards show the simulator: {", ".join(plain)}')
    print(f'{count} examples in {len(rows)} rows, {len(galleries(rows))} of them on the home page, '
          f'and {len(pin.get("others", []))} without a card.')


if __name__ == '__main__':
    if sys.argv[1:2] == ['--variants']:
        pin = json.loads(PIN.read_text())
        for example, today in old_variants(archive(pin['version'], pin['sha256'])[0]):
            print(f'- `{example}`: the sum of its MicroPython program is now `{today}`')
        sys.exit()
    if sys.argv[1:2] == ['--follow']:
        follow(sys.argv[2] if len(sys.argv) > 2 else None)
    build()
