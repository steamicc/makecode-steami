import json
import tempfile
import unittest
from pathlib import Path

import tried_site

REPOSITORY = 'steamicc/makecode-steami'
COMMIT, HEAD, MERGE, TREE = 'c' * 40, 'a' * 40, 'b' * 40, 'd' * 40


def answers(pull=None, run=None, artifact=None):
    """The answers of GitHub, all good unless changed."""
    pull = {
        'number': 7,
        'merged_at': '2026-12-30T19:33:54Z',
        'merge_commit_sha': COMMIT,
        'base': {'ref': 'main'},
        'head': {'sha': HEAD, 'repo': {'full_name': REPOSITORY}},
        **(pull or {}),
    }
    run = {
        'id': 1,
        'event': 'pull_request',
        'conclusion': 'success',
        'head_sha': HEAD,
        'head_repository': {'full_name': REPOSITORY},
        **(run or {}),
    }
    artifact = {'name': f'site-{TREE}', 'expired': False, **(artifact or {})}

    def api(path):
        if path.endswith('/pulls'):
            return [pull]
        return {'artifacts': [artifact]} if '/artifacts' in path else {'workflow_runs': [run]}

    return api


class Find(unittest.TestCase):
    def find(self, **changes):
        return tried_site.find(REPOSITORY, COMMIT, TREE, answers(**changes))

    def test_same_tree(self):
        self.assertEqual(self.find(), {'run': 1, 'artifact': f'site-{TREE}', 'number': 7})

    def test_any_doubt(self):
        fork = {'full_name': 'someone/makecode-steami'}
        for changes in (
            {'pull': {'merged_at': None}},
            {'pull': {'merge_commit_sha': HEAD}},
            {'pull': {'base': {'ref': 'other'}}},
            {'pull': {'head': {'sha': HEAD, 'repo': fork}}},
            {'pull': {'head': {'sha': HEAD, 'repo': None}}},
            {'run': {'conclusion': 'failure'}},
            {'run': {'conclusion': None}},
            {'run': {'event': 'workflow_dispatch'}},
            {'run': {'head_sha': MERGE}},
            {'run': {'head_repository': fork}},
            {'artifact': {'name': f'site-{MERGE}'}},
            {'artifact': {'expired': True}},
        ):
            with self.subTest(changes), self.assertRaises(tried_site.Doubt):
                self.find(**changes)


def target(branch, tag, commit, version):
    package = {'name': 'core', 'targetVersions': {'target': version, 'pxt': '13.3.3'}}
    return json.dumps(
        {
            'versions': {
                'branch': branch,
                **({'tag': tag} if tag else {}),
                'commits': f'https://github.com/{REPOSITORY}/commits/{commit}',
                'target': version,
                'pxt': '13.3.3',
            },
            'bundledpkgs': {'core': {'pxt.json': json.dumps(package, indent=4)}},
            # Another package can have the same number.
            'other': {'version': '1.51.0'},
        },
        indent=4,
    )


class Version(unittest.TestCase):
    def setUp(self):
        folder = tempfile.TemporaryDirectory()
        self.addCleanup(folder.cleanup)
        self.site = Path(folder.name)
        self.write(target('refs/pull/7/merge', None, MERGE, '1.51.0'))
        (self.site / 'release.manifest').write_text('CACHE MANIFEST\n# ver Wed Dec 30 2026\n')

    def write(self, text):
        for name in tried_site.VERSIONED:
            (self.site / name).write_text(f'var pxtTargetBundle = {text}' if name.endswith('.js') else text)

    def set_version(self, tag='v1.52.0', number=7):
        return tried_site.set_version(self.site, REPOSITORY, tag, COMMIT, number)

    def test_same_as_a_build(self):
        self.assertEqual(self.set_version(), '1.51.0')
        self.assertEqual((self.site / 'target.json').read_text(), target('main', 'v1.52.0', COMMIT, '1.52.0'))
        self.assertEqual(
            (self.site / 'target.js').read_text(),
            'var pxtTargetBundle = ' + target('main', 'v1.52.0', COMMIT, '1.52.0'),
        )

    def test_wrong_tag_or_pull_request(self):
        for changes in ({'tag': 'main'}, {'tag': 'v1.52'}, {'number': 8}):
            with self.subTest(changes), self.assertRaises(tried_site.Doubt):
                self.set_version(**changes)

    def test_not_the_same_version_everywhere(self):
        (self.site / 'targetlight.json').write_text(target('refs/pull/7/merge', None, MERGE, '1.50.0'))
        with self.assertRaises(tried_site.Doubt):
            self.set_version()

    def test_version_in_another_file(self):
        for text in ('{"target": "1.51.0"}', MERGE, 'refs/pull/7/merge'):
            self.setUp()
            (self.site / 'new.js').write_text(text)
            with self.subTest(text), self.assertRaises(tried_site.Doubt):
                self.set_version()


if __name__ == '__main__':
    unittest.main()
