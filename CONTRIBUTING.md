# Contributing

This repository holds the MakeCode editor of the STeaMi board, online at <https://makecode.steami.cc>.
The [README](README.md) explains how to install it, build it and serve it on your machine.

## Workflow

1. Open an issue that describes the problem or the idea.
2. Create a branch from `main`.
3. Open a pull request that references the issue (`Closes #N`) and says how you tried the change.
4. The pull request is merged with a squash once it has been read again and the CI is green. No approval
   is required.

Never push to `main` directly. A change of a driver goes to
[arduino-steami-lib](https://github.com/steamicc/arduino-steami-lib), and a change of an example to
[micropython-steami-sample](https://github.com/steamicc/micropython-steami-sample): this repository
follows their releases.

## Branches

`<type>/<kebab-case>`, with `type` among `feat`, `fix`, `docs`, `tooling`, `ci`, `test`, `style`, `chore`
and `refactor`. Example: `feat/tuner-blocks`. The number of the issue is not needed: the pull request
gives it.

## Commit messages

[Conventional Commits](https://www.conventionalcommits.org), in English, with an emoji
([gitmoji](https://gitmoji.dev)):

```text
<type>: :<emoji>: <description in lowercase, without a final period>
```

| Type | Usual emoji | Release |
| --- | --- | --- |
| `feat` | `:sparkles:` | minor |
| `fix` | `:bug:`, `:lipstick:` for the look, `:pencil2:` for a text, `:arrow_up:` for a version | patch |
| `docs` | `:memo:` | none |
| `ci` | `:construction_worker:` | none |
| `test` | `:white_check_mark:` | none |
| `refactor`, `style`, `chore` | the one that fits | none |

Examples:

```text
feat: :sparkles: write the buttons of the examples as events
fix: :pencil2: use an ellipsis in the french texts
```

- The title of the pull request follows the same format: it becomes the commit message. The check
  `PR title` reads it, and runs again when the title is corrected.
- A name keeps its capital letters (`Morse`, `STeaMi`).
- Never write `!` or `BREAKING CHANGE` without an agreement: a major version moves the projects saved
  in the browsers.
- No attribution line (`Co-Authored-By`, "Generated with").

## Releases

Each merge to `main` runs [semantic-release](https://semantic-release.gitbook.io/), which reads the commit
message; a release is then put online. Choose the type with care: `feat` and `fix` change the
site of the classes, the other types publish nothing.

The robot of [`epinglages.yml`](.github/workflows/epinglages.yml) opens and merges the pull requests that
update the upstream versions, in the branch `chore/epinglages`. Do not change these versions by hand.

## Checks

Install the git hooks once, with `make prepare` (`make setup` installs the tools they use). They check the branch
name, the commit message, conflict markers and forgotten texts, and the format of the files.

The CI builds the editor and runs the tests on each pull request. The checks `ci-ok`, `site-ok`,
`check-commit-messages` (branch name and commit messages) and `pr-title` must be green. The French texts are checked too: a new block needs its French
translation.

## Security

Do not open a public issue for a security problem: write to
[contact@steami.cc](mailto:contact@steami.cc).
