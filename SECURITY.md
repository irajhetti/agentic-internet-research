# Security policy

## Reporting a vulnerability

Please report vulnerabilities privately through GitHub private vulnerability reporting: the
**Report a vulnerability** button on the repository's *Security* tab, when it is shown. If the button
is not there, open an issue titled "Security contact request" that says nothing about the problem, and
a maintainer will arrange a private channel with you. Never put vulnerability details in a public
issue, discussion or pull request.

Include what is affected (component, file, version or commit), how to reproduce it, and the impact you
expect. We aim to acknowledge reports within seven days and to agree a disclosure date with you. Fixes
are released as a new version and credited in the advisory unless you prefer otherwise.

## Scope

In scope: the code in this repository.

- `scanner/`: the `ari-scan` command-line tool and its local web interface;
- `reference-implementation/`: the example agent-ready business;
- `scripts/` and `tests/`: build, validation and link-checking tooling;
- the generated website in `docs/` as published on GitHub Pages;
- GitHub Actions workflows in `.github/`.

Out of scope:

- third-party websites, services, protocols or companies discussed in the research (report those to
  their owners);
- GitHub, GitHub Pages and other platforms themselves;
- research findings you disagree with: please use the **Correction** issue form instead;
- denial of service through volume, social engineering, and physical attacks.

Only the reference implementation is meant to run as a server, and only on your own machine for
experiments. It is not a production shop.

## Safe harbour

We will not pursue or support legal action against anyone who, in good faith:

- tests **only the code in this repository**, running on systems they own or control (for example a
  local copy of the reference implementation);
- avoids harm to people, data and third-party systems, and does not access, change or keep data that
  is not theirs;
- reports what they find privately, as above, and gives us reasonable time to fix it before disclosure.

This safe harbour does **not** cover testing any third party, including companies named in the research,
GitHub's infrastructure, or other people's deployments of this code. We cannot authorise testing of
systems we do not own.
