# Synthetic probe evidence — reproduction

No private account, workout, nutrition, health, credential or raw media records. The scripts are authored audit tests, using pinned OpenGym source. They are not the upstream test suite. Root working layout used in this audit:
- audit/opengym/source/ : upstream checkout at 1160bc003c7f568482331a089dcba18e6a472036 (not distributed here)
- opengym-phase2/ : these runner scripts and outputs (copy from this evidence folder)
- Node v24.24.0 and Python 3, TZ=Asia/Tehran. Run from working root:
  - TZ=Asia/Tehran node opengym-phase2/probe.mjs
  - TZ=Asia/Tehran node opengym-phase2/security-probe.mjs
  - python opengym-phase2/index-data.py
Runner writes JSON reports; check failed count explicitly. Generated catalogue JSON inputs must be present from same pinned revision. The initial probe run recorded M02 harness failure (using end when source uses start); corrected runner passed the asserted start-anchor behavior. No upstream modifications.
