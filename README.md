# gorca-helpers

Standalone build and release repository for **Orca Web Shell** (`orcad-mobile-web.tar.gz`) and future auxiliary assets consumed by [GOrca](https://github.com/dacsang97/gorca).

Decoupled from the full `stablyai/orca` Electron/Rust monorepo so builds, verification, and releases stay fast, reproducible, and independent.

## Upstream Baseline

Locked in [`UPSTREAM_ORCA.json`](./UPSTREAM_ORCA.json):
- Upstream `stablyai/orca`: `45e55ca8a`
- Fork `dacsang97/orca`: `c7efa526e` (`orcad-v1.4.302-gorca.2`)

## Local Development

```bash
# Install root + mobile dependencies
pnpm install
pnpm --dir mobile install --frozen-lockfile

# Build and verify reproducible Web Shell bundle (out/mobile-web/)
pnpm run build

# Package dist/orcad-mobile-web.tar.gz + dist/SHA256SUMS.txt
pnpm run package:web-shell
```

## Releases

Push a tag matching `web-shell-v*` (e.g. `web-shell-v1.0.0`) or trigger the **Release Web Shell** workflow manually via `workflow_dispatch`.
The workflow builds, verifies reproducibility and asset budgets, packages `orcad-mobile-web.tar.gz` + `SHA256SUMS.txt`, and publishes a GitHub Release that GOrca consumes directly.
