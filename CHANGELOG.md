# Changelog

## 0.2.2 — 2026-11-26

### Added

- Expose non-scoring rubric examples on their immediately preceding scorer
  criterion as an optional `examples` array.

## 0.2.1 — 2026-08-14

### Fixed

- Pin the `qti-xml-core` Git dependency to commit
  `b3f389a2cec7cd9429b4d5dcf5efeaff3b5a9c75` for reproducible installs.

## 0.2.0 — 2026-08-14

### Breaking

- Migrate presentation content to canonical QTI 3 representation: ordinary
  HTML elements are now authored and rendered as bare HTML tags. The retired
  qti-prefixed presentation dialect is no longer accepted.
- Canonical code blocks use `<pre><code>...</code></pre>`. Rich child markup is
  preserved, and syntax highlighting is limited to text-only code blocks.

### Changed

- Preserve authored HTML attributes, including `style`, `class`, `id`, `data-*`,
  `aria-*`, and element-specific attributes, while excluding `xmlns`
  declarations from emitted fragments.
- Scorer rubric criteria are read from `qti-rubric-block > p`.
- Bare `img`, `br`, and `hr` are meaningful self-displaying content and render
  as void HTML elements.

## 0.1.3 — 2026-06-13

### Added

- `InteractionInfo` now exposes `declarationIdentifier`, `declarationValueIndex`, `cardinality`, `baseType`, `choices`, and `maxChoices` so consumers can build retry / correct / explanation UIs without re-parsing the source XML.
- Each `choice` interaction's `choices` is the interaction's own list of `qti-simple-choice` children, not the item-level flatten.
- `prepack` script that runs `npm run build` automatically.
- Tag-triggered npm publish workflow (`.github/workflows/publish.yml`) using npm Trusted Publisher (OIDC). It runs on `v*` tags only, verifies tag/`package.json`/`package-lock.json` version agreement, runs `npm ci` / `npm audit --audit-level=high` / `npm run verify`, asserts the packed file set, rejects an already-published version, publishes via OIDC with no npm token, and re-verifies the published artifact from the registry.

### Changed

- `extractInteractions` no longer falls back to a "first loose declaration wins" heuristic. Behavior:
  - Direct identifier match: the interaction gets the matching declaration's values.
  - Legacy ordered `RESPONSE` distribution is supported only when ALL of the following hold: exactly one `qti-response-declaration` exists, its identifier is exactly `RESPONSE`, `cardinality="ordered"`, `base-type="string"`; no interaction has a trusted exact-match declaration; every interaction in the item is unmatched; every interaction's published type is exactly `text-entry` (custom / non-standard interactions reported as `other` are excluded); the unmatched `response-identifier`s are exactly `RESPONSE_1..RESPONSE_N` in document order with no gaps or duplicates; and the value count equals the interaction count. Outside that exact shape, unmatched interactions get `correctResponse: []`. In particular, a literal `RESPONSE` interaction wins by direct match and suppresses the fallback for any sibling `RESPONSE_1` interaction.
  - The legacy ordered `RESPONSE` distribution gate now requires `declarationByIdentifier.size === 1` in addition to the raw `responseDeclarations.length === 1` check, and the `soleDeclaration` lookup is undefined-checked before being passed to `isLegacyOrderedResponse()`. This guards against a `Map.size` check that would otherwise pass when multiple `qti-response-declaration` elements share an identifier (they collapse to a single `Map` entry) and against the type-narrowing assumption that `[...declarationByIdentifier.values()][0]` is non-`undefined`.
  - Declarations whose `identifier` attribute is missing or empty are skipped silently: they are not added to `declarationByIdentifier`, the function does not throw, and any matching interaction is reported as unmatched (`declarationIdentifier: null`, `declarationValueIndex: null`, `cardinality: null`, `baseType: null`, `correctResponse: []`).
- `correctResponse` values are normalized per declaration `base-type`. All newline styles are normalized to `\n`. `base-type="string"` preserves surrounding whitespace, indentation, and blank lines; every other base-type (`identifier`, `boolean`, `integer`, `float`, ..., and the unspecified case) is trimmed of surrounding whitespace.
- The report path emits self-displaying `<br />` in addition to the existing `<hr />` and `<img />` cases, matching the scoring / explanation flow-content renderer.
- The meaningful-content check (`isMeaningfulNode`) is kept in sync with what the report and scoring renderers actually emit: bare `img`, `hr`, and `br` are meaningful on their own.

### Fixed

- Empty / whitespace-only / comment-only `qti-content-body` now returns `explanationHtml: null` (and `candidateExplanationHtml: null`) instead of an empty wrapper. Meaningfulness is now determined recursively: a non-whitespace text node or a self-displaying element (`img`, `hr`, `br`) anywhere in the body counts as content, while containers (`p`, `div`, lists, tables) that recurse to nothing — and elements every renderer collapses to `''` (`qti-rubric-block`) — do not.
- Duplicate `<qti-response-declaration>` handling. When two or more `qti-response-declaration` elements share the same `identifier`, the structure is ambiguous and the renderer no longer silently picks one and discards the others. The duplicate count is tracked per identifier; the affected identifier is removed from the trusted direct-match set, and the binding loop now refuses to honor a direct match on a duplicated identifier. The interaction is reported as unmatched (`declarationIdentifier: null`, `declarationValueIndex: null`, `cardinality: null`, `baseType: null`, `correctResponse: []`). The legacy ordered `RESPONSE` distribution gating also now uses `responseDeclarations.length === 1` (raw XML element count) rather than the size of the identifier-keyed `Map`, because two declarations sharing an identifier collapse to a single `Map` entry and would otherwise pass an equality test the XML does not actually satisfy.

### Security

- Bumped `@xmldom/xmldom` to `^0.9.10`.
- Added `picomatch` override at `^4.0.4`.
- Bumped `minimatch` override to `^10.2.3`.
- Added `flatted` override at `^3.4.2` to clear the recursion DoS / prototype pollution advisory pulled in by the eslint v9 chain.
- `npm audit --audit-level=high` now exits 0.

### Removed

- `ExplanationRenderOptions.domParser` (was a non-functional future option).

## 0.1.1 — 2026-02-23

### Fixes

- Resolve npm audit vulnerabilities by upgrading `ajv` and adding `minimatch` override.
- Use `--audit-level=high` for npm audit to allow moderate dev-dependency vulnerabilities in CI.

### Chores

- Add ESLint and Prettier with enforced formatting and linting rules.
- Add `lint`, `format`, `typecheck`, and `verify` scripts to `package.json`.
- Update CI to use `npm run verify` and add `npm audit` check.
- Add `engines` field (`node >= 20`) to `package.json`.
- Update README with dev commands and policy links.
- Add `.prettierignore`, `eslint.config.js`, `prettier.config.js`.
- Fix lint errors (remove unused internal helper functions).

## 0.1.0

- Initial release of shared QTI 3.0 HTML rendering utilities.
