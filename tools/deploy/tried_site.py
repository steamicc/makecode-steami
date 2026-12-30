"""Finds the site that a pull request has already built and tried, and gives it the version of a release.

Usage, in a clone of the commit to deploy, with GH_TOKEN and GITHUB_REPOSITORY:
    tried_site.py find                      prints run=, artifact= and number=, for $GITHUB_OUTPUT
    tried_site.py version <site> <tag> <number>

Any doubt is an error: the caller then builds the site and tries it again.
"""

import json
import os
import re
import subprocess
import sys
from datetime import datetime, timezone
from pathlib import Path
from urllib.request import Request, urlopen

# The files where pxt writes the version of the editor.
VERSIONED = ['target.js', 'target.json', 'targetlight.js', 'targetlight.json']


class Doubt(Exception):
    pass


def git(*args):
    return subprocess.run(['git', *args], check=True, capture_output=True, text=True).stdout.strip()


def api(path):
    # Not gh: the container of release.yml does not have it.
    headers = {'Authorization': f'Bearer {os.environ["GH_TOKEN"]}', 'Accept': 'application/vnd.github+json'}
    with urlopen(Request(f'https://api.github.com/{path}', headers=headers), timeout=30) as answer:
        return json.load(answer)


def find(repository, commit, tree, api=api):
    """The run of the pull request merged as this commit, when it tried this very tree."""
    pulls = [
        pull
        for pull in api(f'repos/{repository}/commits/{commit}/pulls')
        if pull['merged_at'] and pull['merge_commit_sha'] == commit and pull['base']['ref'] == 'main'
    ]
    if len(pulls) != 1:
        raise Doubt(f'{len(pulls)} pull requests merged as {commit}, not one.')
    pull = pulls[0]
    if (pull['head']['repo'] or {}).get('full_name') != repository:
        raise Doubt(f'The pull request {pull["number"]} comes from a fork.')

    artifact = f'site-{tree}'
    head = pull['head']['sha']
    runs = api(f'repos/{repository}/actions/workflows/deploy.yml/runs?event=pull_request&head_sha={head}&per_page=100')
    for run in runs['workflow_runs']:
        if (
            run['event'] != 'pull_request'
            or run['conclusion'] != 'success'
            or run['head_sha'] != head
            or (run['head_repository'] or {}).get('full_name') != repository
        ):
            continue
        found = api(f'repos/{repository}/actions/runs/{run["id"]}/artifacts?name={artifact}')['artifacts']
        if any(one['name'] == artifact and not one['expired'] for one in found):
            return {'run': run['id'], 'artifact': artifact, 'number': pull['number']}
    raise Doubt(f'The pull request {pull["number"]} has no green run with the site of the tree {tree}.')


def set_version(site, repository, tag, commit, number):
    """Writes what a build of this tag writes, and nothing else."""
    if not re.fullmatch(r'v\d+\.\d+\.\d+', tag):
        raise Doubt(f'{tag} is not the tag of a version.')
    site, new = Path(site), tag[1:]
    built = re.compile(
        rf'"branch": "refs/pull/{number}/merge",(\s+)'
        rf'"commits": "https://github\.com/{re.escape(repository)}/commits/([0-9a-f]{{40}})",\s+'
        r'"target": "(\d+\.\d+\.\d+)"'
    )
    traces = set()
    for name in VERSIONED:
        text = (site / name).read_text(encoding='utf-8')
        blocks = list(built.finditer(text))
        if len(blocks) != 1:
            raise Doubt(f'{name}: the version is written {len(blocks)} times, not once.')
        space, merge, old = blocks[0].groups()
        traces.add((merge, old))
        lines = [
            '"branch": "main",',
            f'"tag": "{tag}",',
            f'"commits": "https://github.com/{repository}/commits/{commit}",',
            f'"target": "{new}"',
        ]
        text = text[: blocks[0].start()] + space.join(lines) + text[blocks[0].end() :]
        # The pxt.json of each package, a text in the JSON.
        text = re.sub(
            r'(\\"targetVersions\\": \{\\n +\\"target\\": \\")' + re.escape(old) + r'(\\")',
            lambda found: found[1] + new + found[2],
            text,
        )
        (site / name).write_text(text, encoding='utf-8')
    if len(traces) != 1:
        raise Doubt(f'The files do not have the same version: {sorted(traces)}.')

    merge, old = traces.pop()
    manifest = site / 'release.manifest'
    # Python 3.10 in the container of the CI: no datetime.UTC.
    date = datetime.now(timezone.utc).strftime('%a %b %d %Y %H:%M:%S GMT+0000 (Coordinated Universal Time)')
    text, count = re.subn(r'(?m)^# ver .*$', f'# ver {date}', manifest.read_text(encoding='utf-8'))
    if count != 1:
        raise Doubt(f'release.manifest: {count} dates, not one.')
    manifest.write_text(text, encoding='utf-8')
    check(site, tag, old, merge, number)
    return old


def check(site, tag, old, merge, number):
    left = [merge.encode(), f'refs/pull/{number}/merge'.encode()]
    written = re.compile(rb'\\*"target\\*":\s*\\*"' + re.escape(old).encode() + rb'\\*"')
    for file in site.rglob('*'):
        if not file.is_file():
            continue
        content = file.read_bytes()
        if any(trace in content for trace in left) or (old != tag[1:] and written.search(content)):
            raise Doubt(f'{file.relative_to(site)} still has the version of the pull request.')
    for name in ('target.json', 'targetlight.json'):
        versions = json.loads((site / name).read_text(encoding='utf-8'))['versions']
        if (versions['target'], versions['tag'], versions['branch']) != (tag[1:], tag, 'main'):
            raise Doubt(f'{name}: unexpected version {versions}.')


def main(args):
    repository, commit = os.environ['GITHUB_REPOSITORY'], git('rev-parse', 'HEAD')
    if args == ['find']:
        for name, value in find(repository, commit, git('rev-parse', 'HEAD^{tree}')).items():
            print(f'{name}={value}')
    elif len(args) == 4 and args[0] == 'version':
        old = set_version(args[1], repository, args[2], commit, int(args[3]))
        print(f'Site of the pull request {args[3]}: version {old} replaced by {args[2][1:]}.')
    else:
        sys.exit(__doc__)


if __name__ == '__main__':
    try:
        main(sys.argv[1:])
    except Doubt as doubt:
        sys.exit(f'::notice::{doubt} The site is built and tried again.')
