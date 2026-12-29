import json
import os
import re
import shutil
import subprocess
import tempfile
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
SCRIPT = ROOT / 'tools/pins/pins.sh'
CONFIG = json.loads((ROOT / '.github/epinglages.json').read_text())
FILES = ('pxt-steami/libs/core/pxt.json', 'pxt-steami/package.json', 'pxt-steami/targetconfig.json',
         'tools/examples/examples.json')
PINNED = json.loads((ROOT / 'pxt-steami/package.json').read_text())['dependencies']
JACDAC = PINNED['pxt-jacdac'].split('#')[1]
LIBRARY = re.search(r'arduino-steami-lib#([^"]*)', (ROOT / FILES[0]).read_text())[1]


class Config(unittest.TestCase):
    def test_the_script_knows_each_command(self):
        known = set(re.findall(r'^    ([a-z-]+)\)$', SCRIPT.read_text(), re.MULTILINE))
        for name, source in CONFIG['sources'].items():
            for key in ('verifier', 'appliquer'):
                with self.subTest(name=name, key=key):
                    self.assertIn(source[key].removeprefix('bash tools/pins/pins.sh ').split()[0], known)

    def test_the_checks_are_jobs_of_their_workflows(self):
        for check, workflow in CONFIG['checks'].items():
            text = (ROOT / '.github/workflows' / workflow).read_text()
            self.assertRegex(text, rf'(?m)^    {re.escape(check.split()[0])}:$|^        name: {re.escape(check)}$')


class WithFakeTools(unittest.TestCase):
    """In a copy of the pinned files, the commands that use the network are replaced."""

    def setUp(self):
        folder = tempfile.TemporaryDirectory()
        self.addCleanup(folder.cleanup)
        self.root = Path(folder.name)
        for name in FILES:
            (self.root / name).parent.mkdir(parents=True, exist_ok=True)
            shutil.copy(ROOT / name, self.root / name)

    def run_pins(self, *args, version='', **tools):
        (self.root / 'bin').mkdir(exist_ok=True)
        for name, body in tools.items():
            path = self.root / 'bin' / name
            path.write_text(f'#!/bin/bash\n{body}\n')
            path.chmod(0o755)
        env = {**os.environ, 'PATH': f'{self.root}/bin:{os.environ["PATH"]}', 'EPINGLAGE_VERSION': version,
               'EPINGLAGE_NOTE': str(self.root / 'note')}
        return subprocess.run(['bash', str(SCRIPT), *args], cwd=self.root, env=env,
                              capture_output=True, text=True, check=False)

    def latest(self, *args, **tools):
        got = self.run_pins(*args, **tools)
        self.assertEqual(got.returncode, 0, got.stderr)
        return json.loads(got.stdout)

    def git(self, changes):
        # Two libraries are in lib/, and CMakeLists.txt only names the first.
        return ('case "$*" in *show*) echo "set(STEAMI_DRIVERS bme280)";; *ls-tree*) printf "lib/bme280\\nlib/jacdac\\n";;'
                f' *diff-tree*) echo "$*" > paths; {changes};; esac')

    def test_a_library_that_changes_the_firmware_is_new(self):
        got = self.latest('library-check', gh='echo v99.0.0', git=self.git('echo codal/a.cpp'))
        self.assertEqual(got, {'ancienne': LIBRARY, 'nouvelle': 'v99.0.0'})
        paths = (self.root / 'paths').read_text()
        self.assertIn('lib/bme280/src', paths)
        self.assertNotIn('jacdac', paths)

    def test_a_library_that_changes_nothing_here_is_not(self):
        got = self.latest('library-check', gh='echo v99.0.0', git=self.git('true'))
        self.assertEqual(got['nouvelle'], LIBRARY)

    def test_an_older_library_is_not(self):
        self.assertEqual(self.latest('library-check', gh='echo v0.1.0')['nouvelle'], LIBRARY)

    def test_a_failure_is_not_a_version(self):
        for args, tools in ((('library-check',), {'gh': 'exit 1'}), (('jacdac-check',), {'gh': 'exit 1'}),
                            (('package-check', 'partage'), {'npm': 'exit 1'}), (('examples-check',), {'python3': 'exit 1'}),
                            (('library-check',), {'gh': 'echo v99.0.0', 'git': 'exit 1'})):
            with self.subTest(args=args):
                got = self.run_pins(*args, **tools)
                self.assertNotEqual(got.returncode, 0)
                self.assertEqual(got.stdout, '')

    def test_jacdac_only_goes_forward(self):
        def gh(status):
            return f'case "$2" in */compare/*) echo {status};; *) echo {"b" * 40};; esac'
        self.assertNotEqual(self.run_pins('jacdac', version='b' * 12, gh=gh('diverged')).returncode, 0)
        self.assertIn(JACDAC, (self.root / FILES[1]).read_text())
        got = self.run_pins('jacdac', version='b' * 12, gh=gh('ahead'))
        self.assertEqual(got.returncode, 0, got.stderr)
        self.assertIn(f'pxt-jacdac#{"b" * 40}"', (self.root / FILES[1]).read_text())

    def test_a_package_from_elsewhere_is_refused(self):
        def attestation(repository):
            workflow = f'{{repository: "{repository}", path: ".github/workflows/release.yml"}}'
            return ('jq -n \'{attestations: [{predicateType: "https://slsa.dev/provenance/v1", bundle: {dsseEnvelope: '
                    '{payload: ({predicate: {buildDefinition: {externalParameters: {workflow: '
                    f'{workflow}}}}}}}}} | tojson | @base64)}}}}}}]}}\'')
        npm = 'case "$*" in *attestations*) echo https://registry.npmjs.org/a;; esac'
        got = self.run_pins('package', 'partage', version='9.9.9', npm=npm, curl=attestation('https://github.com/a/b'))
        self.assertIn('comes from', got.stderr)
        self.assertNotIn('9.9.9', (self.root / FILES[1]).read_text())
        got = self.run_pins('package', 'partage', version='9.9.9', npm=npm,
                            curl=attestation('https://github.com/steamicc/micropython-steami-editor'))
        self.assertEqual(got.returncode, 0, got.stderr)
        self.assertIn('"@steamicc/partage": "9.9.9"', (self.root / FILES[1]).read_text())

    def test_new_titles_are_a_version(self):
        change = 'cd "$(dirname "$1")" && sed -i \'0,/"title": "/s//"title": "x/\' examples.json'
        pinned = json.loads((ROOT / FILES[3]).read_text())['version']
        self.assertEqual(self.latest('examples-check', python3='true')['nouvelle'], pinned)
        self.assertRegex(self.latest('examples-check', python3=change)['nouvelle'],
                         rf'^{re.escape(pinned)}\+titles\.[0-9a-f]{{8}}$')

    def test_older_examples_are_refused(self):
        got = self.run_pins('examples', version='v0.1.0', python3='true')
        self.assertIn('older than the pinned one', got.stderr)


if __name__ == '__main__':
    unittest.main()
