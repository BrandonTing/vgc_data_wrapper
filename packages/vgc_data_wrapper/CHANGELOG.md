# vgc_data_wrapper

## 0.4.8

### Patch Changes

- c1d3502: Double physical move power with Toxic Boost in Pokémon Champions while poisoned or badly poisoned, and retain the 1.5× main-series multiplier. Facade now doubles in the applicable status conditions and stacks with Toxic Boost.
- c1170c5: Normalize ability names from Pokémon inputs and Showdown imports, accept recognized ability aliases in AI damage inputs, and report unknown ability names at the AI validation boundary. Scale Dragon Energy with remaining HP and apply the minimum damage of 1 to non-immune targets.

## 0.4.7

### Patch Changes

- 2794e3b: Fix Expanding Force to use spread damage in double battles when a grounded attacker uses it under Psychic Terrain.

## 0.4.6

### Patch Changes

- 50cb6d7: Add Unaware support to damage calculations, including stat-stage ignoring for attackers and defenders, Body Press, Foul Play, critical hits, and Sacred Sword-style interactions.
- 418f3a6: Fix skin ability STAB calculation to use the converted move type, preventing converted Normal moves from retaining Normal-type STAB while preserving STAB for matching converted types like Pixilate Fairy attacks.

## 0.4.5

### Patch Changes

- 0344902: Fix skin ability effective move type interactions with terrain, aura, type effectiveness, and defensive Filter/Solid Rock modifiers.

## 0.4.4

### Patch Changes

- 2f63c94: Fix terrain-related damage modifiers to respect grounded status, including Flying, Levitate, Iron Ball, and tera typing interactions.

## 0.4.3

### Patch Changes

- 49b6c5c: Fix the workspace release command so Changesets publishes from the repository root.

## 0.4.2

### Patch Changes

- 3621bcc: Package-only Milestone A release note: migrate repository to Bun workspaces while preserving package publish behavior and package outputs.

## 0.4.1

### Patch Changes

- 4b3a09e: Add documentation for `optimizeEVAndNature` in the README and align optimizer-focused Pokemon tests to champions ruleset scenarios.

## 0.4.0

### Minor Changes

- d4b2a18: Add reverse requirement APIs updates and CI/performance fixes from the PR thread.

## 0.3.22

### Patch Changes

- 0c86532: Fix speed-based base power calculation to avoid double-counting stat stages for Electro Ball and Gyro Ball. Add a regression test confirming Choice Scarf and +1 Speed stage match at the 1.5x Electro Ball threshold.

## 0.3.21

### Patch Changes

- 890df4d: count for multiple types for scrappy

## 0.3.20

### Patch Changes

- f854196: add scrappy

## 0.3.19

### Patch Changes

- 3826971: add move type check and apply champion randomness

## 0.3.18

### Patch Changes

- 8171dc7: patch aura checks and remove float number display

## 0.3.17

### Patch Changes

- ade7b91: - add Mega Sol ability

## 0.3.16

### Patch Changes

- c34973b: fix adaptabilituy

## 0.3.15

### Patch Changes

- a861520: fix: hydro steam should have 1.5x damage in sun

## 0.3.14

### Patch Changes

- 4b6015c: add isFinted status to check if defense Pokemon is beaten. and use specialForm to manage special status like mega, Dynamax, GMax, Tera.

## 0.3.13

### Patch Changes

- 1270713: fix: Electro Drift and Collision Course hit tera stellar

## 0.3.12

### Patch Changes

- 9d770d0: fix: not change tera blast type when pokemon teraed

## 0.3.11

### Patch Changes

- bdbd74d: sacred sword ignore minus defense

## 0.3.10

### Patch Changes

- 47e44a5: change type of weather ball

## 0.3.9

### Patch Changes

- 883b31c: support liquid voice and tera blast

## 0.3.8

### Patch Changes

- 75c3ac3: count stat changes when get stat & fix type chart

## 0.3.7

### Patch Changes

- c8109f2: fix psyshock on av mon

## 0.3.6

### Patch Changes

- 5e6cabe: fix: shoule divide weight from pokeapi by 10

## 0.3.5

### Patch Changes

- 75a28dc: fix: defensive tera not showing flag

## 0.3.4

### Patch Changes

- c0c7357: fix terapagos, revelation dance, ogerpon, weather and ruin factor

## 0.3.3

### Patch Changes

- 8493321: fix terapagos stellar check

## 0.3.2

### Patch Changes

- b2a86f1: fix terapagos stellar check & move some flags to pokemons

## 0.3.1

### Patch Changes

- 096be26: bug: check is crit incorrectly

## 0.3.0

### Minor Changes

- 291702b: getDamage now returns a new property: factors to show what's used in this battle

## 0.2.19

### Patch Changes

- bb64e6d: fix expo path for sd data

## 0.2.18

### Patch Changes

- ba2edb9: export data from sd repo

## 0.2.17

### Patch Changes

- 5456dd6: export function to get paste from pokemons

## 0.2.16

### Patch Changes

- ad76572: fix: fail to parse male pokemon like landorus therian

## 0.2.15

### Patch Changes

- ed8433d: change behavior of supreme overlord, metronomo and lightball

## 0.2.14

### Patch Changes

- acdd211: fix: freeze dry computation error

## 0.2.13

### Patch Changes

- 8538720: fix: check atk is highest doesn't need to check hp

## 0.2.12

### Patch Changes

- 6369a10: fix: don't use selected target to check move is spread

## 0.2.11

### Patch Changes

- 69757a1: fix: steel 2x against fairy & ghost 2x against ghost

## 0.2.10

### Patch Changes

- b10fd9b: change tera type notation

## 0.2.9

### Patch Changes

- 10abb22: modify ogerpon name parsing

## 0.2.8

### Patch Changes

- 6594950: fix pokeapi naming issue

## 0.2.7

### Patch Changes

- b33cf0a: patch name

## 0.2.6

### Patch Changes

- 5d905fc: add sprite

## 0.2.5

### Patch Changes

- 37ff24a: add name for pokemon class

## 0.2.4

### Patch Changes

- 6e12ae5: export types and stat props

## 0.2.3

### Patch Changes

- 734dc95: enable array for aura and ruin

## 0.2.2

### Patch Changes

- 7627ed8: save moves when parse paste

## 0.2.1

### Patch Changes

- 0623b93: forget to export url parser

## 0.2.0

### Minor Changes

- 259771c: Feature: add paste parser that can derive Pokemon instance from pokepaste url or text

## 0.1.6

### Patch Changes

- 2a27b8a: add documents

## 0.1.4

### Patch Changes

- 9432477: expose type chart

## 0.1.3

### Patch Changes

- 05e038c: add createMove funciton

## 0.1.2

### Patch Changes

- 4165b6b: fix export config to access correct path

## 0.1.1

### Patch Changes

- 5d67174: enable fetch pokemon info from pokeapi instead of manually set

## 0.1.0

### Minor Changes

- be54bef: use battle and pokemon class to generate damage calc

## 0.0.7

### Patch Changes

- 5488c56: add dist folder

## 0.0.6

### Patch Changes

- 0996c7d: fix publish script

## 0.0.3

### Patch Changes

- b406b83: fix publish script

## 0.0.5

### Patch Changes

- dfb481f: fix publish script

## 0.0.4

### Patch Changes

- 3a8e821: add publish script

## 0.0.3

### Patch Changes

- 2694493: update publish config

## 0.0.2

### Patch Changes

- f2695c4: init publish

## 0.0.1

### Patch Changes

- 7f91e25: init package with getDamage function
