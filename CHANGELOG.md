# Visin Changelog

## [3.4.1](https://github.com/visin-platform/visin/compare/v3.4.0...v3.4.1) (2026-12-22)

### Chores

* **deps:** upgrade mongoose to 9.13, jsdom to 31 and the rest to latest, fixing all open security alerts ([e39aa68](https://github.com/visin-platform/visin/commit/e39aa68ccae1e2184ec88ac98661538f6482805a))
* **release:** @visin/backend-core 2.1.2 ([a98f50b](https://github.com/visin-platform/visin/commit/a98f50b80ff8d9d11371399c731f57ce68a8586e))
* **release:** @visin/frontend-core 2.2.2 ([10e014a](https://github.com/visin-platform/visin/commit/10e014a7d4043b30cfee914b33fdaa34f0edf611))

## [3.4.0](https://github.com/visin-platform/visin/compare/v3.3.0...v3.4.0) (2026-12-19)

### Features

* **assistant:** answer "open this" with links instead of moving the page ([bd1557b](https://github.com/visin-platform/visin/commit/bd1557b72fe95da4cde0dbf70542f7422c9ef0ae))

### Bug Fixes

* **account:** focus the list after the confirm dialog has closed, not on a racing animation frame ([e809e17](https://github.com/visin-platform/visin/commit/e809e174afed9707f79fd72a3d1a1b994f3441c0))
* **fronts:** move focus only after a dialog closes, and fail lint on focus set from a timer ([6e8b162](https://github.com/visin-platform/visin/commit/6e8b16250e979e291bc68229fd0aa2e64b0a3d49))

### Chores

* **deps:** upgrade dependencies to latest, moving to TypeScript 7 and OpenTelemetry 3 ([8c38b52](https://github.com/visin-platform/visin/commit/8c38b527b66027d4901fea2872d7eebdaaba10c7))
* **release:** @visin/backend-core 2.1.1 ([ac8ce73](https://github.com/visin-platform/visin/commit/ac8ce73f5c48a5f834f2d3985f0a776785038bf8))
* **release:** @visin/frontend-core 2.2.1 ([52a74c2](https://github.com/visin-platform/visin/commit/52a74c255394f89ba81d925e0ac0528a4b8fe3f3))

## [3.3.0](https://github.com/visin-platform/visin/compare/v3.2.0...v3.3.0) (2026-12-14)

### Features

* meet the WCAG 2.2 AA component standard across the fronts ([9267852](https://github.com/visin-platform/visin/commit/926785243f827ff1f594e508464025852aa4b42c))

### Bug Fixes

* **ci:** pin e2e service URLs, wait for enabled controls in the label keyboard flow, and stop a racing epoch test ([db0d708](https://github.com/visin-platform/visin/commit/db0d70887dbad5bd1a1c366701ae90989d0e1f15))

### Chores

* **release:** @visin/frontend-core 2.2.0 ([34c6f63](https://github.com/visin-platform/visin/commit/34c6f634246eb0dafdc7991bfb7f03b978d3d12e))

## [3.2.0](https://github.com/visin-platform/visin/compare/v3.1.0...v3.2.0) (2026-12-11)

### Features

* report the running release in health, metrics and traces on every backend ([4ec1701](https://github.com/visin-platform/visin/commit/4ec170107642ee0419d207804b8f8be5a9d7bb34))

### Chores

* **release:** @visin/backend-core 2.1.0 ([fd76ebb](https://github.com/visin-platform/visin/commit/fd76ebba79954533ab0d0012c7aa583dc3f0babf))

## [3.1.0](https://github.com/visin-platform/visin/compare/v3.0.0...v3.1.0) (2026-12-10)

### Features

* show what differed between compared runs, call trainings runs, hide empty tabs and use QueryState everywhere ([f3d5ccd](https://github.com/visin-platform/visin/commit/f3d5ccd62a1febe4cd5148426acff299c8f06b36))

### Chores

* **release:** @visin/frontend-core 2.1.0 ([52a3027](https://github.com/visin-platform/visin/commit/52a3027bf79a5653150a4ac4fdcdbddaff683379))

## [3.0.0](https://github.com/visin-platform/visin/compare/v2.23.2...v3.0.0) (2026-12-09)

### ⚠ BREAKING CHANGES

* make backend layers and front structure consistent, rename service URL env vars

### refactor

* make backend layers and front structure consistent, rename service URL env vars ([15060c4](https://github.com/visin-platform/visin/commit/15060c43b06cbae23c193cc4f5d99161a96bf0dc))

### Bug Fixes

* **ci:** keep waiting while npm processes a new library version ([b72a312](https://github.com/visin-platform/visin/commit/b72a312445d028db37f3dcf0a17156af2be6ea8e))
* cover non-JSON admin writes in auth-service tests and wait for the lib tarball before building images ([3ce1d87](https://github.com/visin-platform/visin/commit/3ce1d870bdfe16d022ae5dc0e9925aa5c6820bae))
* point the chat-front call e2e at calls/callEngine and give every .env.example the same dev-only secrets ([0fc8444](https://github.com/visin-platform/visin/commit/0fc8444dafd71579209142983c733d496b4531c6))

### Chores

* add AGENTS.md with area rules, agent hooks, check planner, dev seed and area dev scripts, and lint rules for project conventions ([a85bcc6](https://github.com/visin-platform/visin/commit/a85bcc67d770ca0c5c612bab40a98c8d43ad69fa))
* **release:** @visin/backend-core 2.0.0 ([1016823](https://github.com/visin-platform/visin/commit/10168232c3adb494ed803bb35b82a1b92a677b2f))
* **release:** @visin/frontend-core 2.0.0 ([f7a0798](https://github.com/visin-platform/visin/commit/f7a07981a24441dd58ffd9a89798f6e7d39937cf))
* upgrade MongoDB to 9.0.8 in compose and tests ([f4a4516](https://github.com/visin-platform/visin/commit/f4a4516c9f271809d8dd94a71685e8644d9f0ffb))

## [2.23.2](https://github.com/visin-platform/visin/compare/v2.23.1...v2.23.2) (2026-12-06)

### Bug Fixes

* delete label jobs with purged datasets, dedupe epochs, fix other review bugs and share duplicated backend code ([d42a4e4](https://github.com/visin-platform/visin/commit/d42a4e4e2a90a349db3cfecd18315ba5961fcb31))
* export unpriced runs to CSV, lease labelling tasks per answer, check admin edits after access, and unify validation, API types and large files ([9bc03ee](https://github.com/visin-platform/visin/commit/9bc03eea22a7ba8a90b4ea5afd792dd489f5d3de))

### Chores

* **release:** @visin/backend-core 1.23.1 ([adcf472](https://github.com/visin-platform/visin/commit/adcf4729cb6d5b1c21c42504f0f2736421928346))
* **release:** @visin/frontend-core 1.27.1 ([6d44cd1](https://github.com/visin-platform/visin/commit/6d44cd1b6c9a57fd8ad2af133c14615164b86d20))

## [2.23.1](https://github.com/visin-platform/visin/compare/v2.23.0...v2.23.1) (2026-11-28)

## [2.23.0](https://github.com/visin-platform/visin/compare/v2.22.3...v2.23.0) (2026-11-24)

### Features

* add assistant service ([49428ed](https://github.com/visin-platform/visin/commit/49428ed011cbb68d6324c868ee59c68ebe7b62cc))

### Chores

* **release:** @visin/backend-core 1.23.0 ([b72c4ea](https://github.com/visin-platform/visin/commit/b72c4eac20f84c035118db65316f359992bd7e6b))

## [2.22.3](https://github.com/visin-platform/visin/compare/v2.22.2...v2.22.3) (2026-11-21)

### Bug Fixes

* **chat:** grow Vivi's thinking in place instead of redrawing it every step ([ecc7313](https://github.com/visin-platform/visin/commit/ecc7313efee726870cdf889a56ca25d97da362d8))

## [2.22.2](https://github.com/visin-platform/visin/compare/v2.22.1...v2.22.2) (2026-11-21)

### Bug Fixes

* **chat:** stop Vivi failing once a long answer has to be cut to fit ([5b6509a](https://github.com/visin-platform/visin/commit/5b6509abd9d4737cb310920d48f2a5c2e3d756fe))

## [2.22.1](https://github.com/visin-platform/visin/compare/v2.22.0...v2.22.1) (2026-11-20)

### Bug Fixes

* **chat:** run Vivi on fewer rounds when the day's allowance is part spent ([38db8d4](https://github.com/visin-platform/visin/commit/38db8d41f8b2181a14b8a0216cc96687c594fcae))

## [2.22.0](https://github.com/visin-platform/visin/compare/v2.21.0...v2.22.0) (2026-11-20)

### Features

* add a paper by uploading its PDF, without a DOI or arXiv link ([1b670c1](https://github.com/visin-platform/visin/commit/1b670c1ef4661f6d040c84145603a38348f8bfd5))

## [2.21.0](https://github.com/visin-platform/visin/compare/v2.20.0...v2.21.0) (2026-11-20)

### Features

* edit the last question, copy tables, and let guest Vivi look things up ([b8bcc43](https://github.com/visin-platform/visin/commit/b8bcc433857db267d760571834962ca703616896))
* Vivi finds anything on Visin as the person asking ([7bbff60](https://github.com/visin-platform/visin/commit/7bbff60747687e82eb3e0f4da44411e78be4ebb9))

### Chores

* **release:** @visin/frontend-core 1.27.0 ([3b774a6](https://github.com/visin-platform/visin/commit/3b774a6b8f31537f25d917b788523bdd836cdbbf))

## [2.20.0](https://github.com/visin-platform/visin/compare/v2.19.0...v2.20.0) (2026-11-18)

### Features

* audit an inference run against the annotator, and show its own progress and results ([f60d255](https://github.com/visin-platform/visin/commit/f60d255390fce1f624bfe1c5f1be89fe2a264179))

### Chores

* **release:** @visin/backend-core 1.22.0 ([d693a2e](https://github.com/visin-platform/visin/commit/d693a2ea61bf565f02876855058338712f8f624c))

## [2.19.0](https://github.com/visin-platform/visin/compare/v2.18.0...v2.19.0) (2026-11-18)

### Features

* inference projects show their samples and only the tabs they can fill ([d21aee1](https://github.com/visin-platform/visin/commit/d21aee1191af3a39a3cb363c064b8c3904c35599))

## [2.18.0](https://github.com/visin-platform/visin/compare/v2.17.0...v2.18.0) (2026-11-18)

### Features

* inference runs scored sample by sample, with judge comparison ([d97c885](https://github.com/visin-platform/visin/commit/d97c885290bb5a88b426c29aad4cce5f02c8e6d3))

## [2.17.0](https://github.com/visin-platform/visin/compare/v2.16.0...v2.17.0) (2026-11-17)

### Features

* phone navigation with chat in the middle of the tab bar ([fae8c61](https://github.com/visin-platform/visin/commit/fae8c614efb395a0545298780d74494c0caefa58))

### Chores

* **release:** @visin/frontend-core 1.26.0 ([fad1430](https://github.com/visin-platform/visin/commit/fad1430f14b7b04e10908ad27c4358debc15a7e8))

## [2.16.0](https://github.com/visin-platform/visin/compare/v2.15.0...v2.16.0) (2026-11-17)

### Features

* **chat:** one chat per assistant, with hide and delete ([b78b180](https://github.com/visin-platform/visin/commit/b78b180133824e6b3f8085f78f0d951763c272dc))

## [2.15.0](https://github.com/visin-platform/visin/compare/v2.14.1...v2.15.0) (2026-11-17)

### Features

* improve chat user experience ([b69e2e8](https://github.com/visin-platform/visin/commit/b69e2e86b24d0f0adfaeae496621b08ae196dade))

## [2.14.1](https://github.com/visin-platform/visin/compare/v2.14.0...v2.14.1) (2026-11-15)

## [2.14.0](https://github.com/visin-platform/visin/compare/v2.13.0...v2.14.0) (2026-11-15)

### Features

* add run alerts, chat search, analyst project notes and per-purpose models ([97006eb](https://github.com/visin-platform/visin/commit/97006eb334fd7f87379e030c35355ac91f7e0670))

## [2.13.0](https://github.com/visin-platform/visin/compare/v2.12.0...v2.13.0) (2026-11-14)

### Features

* improve assistant analysis to read images ([ba7fef2](https://github.com/visin-platform/visin/commit/ba7fef22cf517cb35d2a94adaa362f7a9d74a6cc))

## [2.12.0](https://github.com/visin-platform/visin/compare/v2.11.0...v2.12.0) (2026-11-13)

### Features

* add browser monitoring with Grafana Faro ([6375848](https://github.com/visin-platform/visin/commit/63758487a255c6eb043c23ba903e34758f42f9a7))

### Chores

* **release:** @visin/backend-core 1.21.0 ([d6f0fe3](https://github.com/visin-platform/visin/commit/d6f0fe381e038425de92dffb585e2a32b755af57))
* **release:** @visin/frontend-core 1.25.0 ([9f74902](https://github.com/visin-platform/visin/commit/9f74902b333c4075cd1ba7960998ef3a6952f898))

## [2.11.0](https://github.com/visin-platform/visin/compare/v2.10.0...v2.11.0) (2026-11-11)

### Features

* setup turnstile for public routes ([309b1c1](https://github.com/visin-platform/visin/commit/309b1c100352342176fdb068f74004e78ce6bc5f))

## [2.10.0](https://github.com/visin-platform/visin/compare/v2.9.0...v2.10.0) (2026-11-10)

### Features

* add admin management and public chat assistant ([a87ae24](https://github.com/visin-platform/visin/commit/a87ae241500764a99c36cf3ba0d18fb0610ab309))

### Bug Fixes

* **auth:** release admin edit lease before returning success ([a892185](https://github.com/visin-platform/visin/commit/a89218560a0408426bc12e1c3c566ff17099757c))

### Chores

* **release:** @visin/backend-core 1.20.0 ([93c4017](https://github.com/visin-platform/visin/commit/93c4017d6157975111a9d841962312506aa98b76))
* **release:** @visin/frontend-core 1.24.0 ([19e3500](https://github.com/visin-platform/visin/commit/19e35002c92ea6b5d338033457a3bd06f0231382))

## [2.9.0](https://github.com/visin-platform/visin/compare/v2.8.0...v2.9.0) (2026-11-10)

### Features

* add missing env vars ([a546377](https://github.com/visin-platform/visin/commit/a546377eee66f93b7128748e6f013f65d6744d13))

## [2.8.0](https://github.com/visin-platform/visin/compare/v2.7.0...v2.8.0) (2026-11-10)

### Features

* expand chat, calling, paper reading, and training dashboards ([9b50941](https://github.com/visin-platform/visin/commit/9b50941720ed007884367f68e03f14511025f9fb))

### Chores

* **release:** @visin/backend-core 1.19.0 ([aebbfb1](https://github.com/visin-platform/visin/commit/aebbfb10fb17cf0a0d4859f6ae1187a6e99cb1c3))
* **release:** @visin/frontend-core 1.23.0 ([14d6fdd](https://github.com/visin-platform/visin/commit/14d6fdd53a6427c6ceec3ff2736292b81cec63c7))

## [2.7.0](https://github.com/visin-platform/visin/compare/v2.6.0...v2.7.0) (2026-11-07)

### Features

* let the chat analyst change the page beside the chat ([0588b1e](https://github.com/visin-platform/visin/commit/0588b1e2220a157b10c5f35edf6f18eb916a4aeb))

## [2.6.0](https://github.com/visin-platform/visin/compare/v2.5.0...v2.6.0) (2026-11-04)

### Features

* improve bot setup ux ([c628fdc](https://github.com/visin-platform/visin/commit/c628fdc14ac6f1bfa2aebbc018eb81d32bc95303))

## [2.5.0](https://github.com/visin-platform/visin/compare/v2.4.1...v2.5.0) (2026-11-04)

### Features

* add bot creation tools ([b16211a](https://github.com/visin-platform/visin/commit/b16211ab20f2b53bfbe66ccb86eddb8da3f436ce))

### Chores

* **release:** @visin/backend-core 1.18.0 ([7e830d7](https://github.com/visin-platform/visin/commit/7e830d79d883292669a1e8f428766e397656d8d1))
* **release:** @visin/frontend-core 1.22.0 ([b82ae72](https://github.com/visin-platform/visin/commit/b82ae720df0d4c145191d88efbbb226237595f16))

## [2.4.1](https://github.com/visin-platform/visin/compare/v2.4.0...v2.4.1) (2026-11-03)

### Bug Fixes

* **tests:** prevent ownership event race and load Vitest configs as ESM ([217d6e8](https://github.com/visin-platform/visin/commit/217d6e8e06261eb1cf035badd78248f3ec9bfc04))

### Chores

* **deps:** replace vulnerable tooling and update dependencies ([b435bde](https://github.com/visin-platform/visin/commit/b435bde9fabe283f186fb1c477cf75ed3a482178))
* **release:** @visin/backend-core 1.17.1 ([5a271f5](https://github.com/visin-platform/visin/commit/5a271f51810ee8238a81b02f42a7f1f95972ad96))
* **release:** @visin/frontend-core 1.21.1 ([043866f](https://github.com/visin-platform/visin/commit/043866f05e7f7c42725d170a9d6005a365222e61))

## [2.4.0](https://github.com/visin-platform/visin/compare/v2.3.0...v2.4.0) (2026-11-03)


### Features

* add chat assistants ([f06deb5](https://github.com/visin-platform/visin/commit/f06deb58dff0b64d4f3119fb61c5138f4467c18c))


### Chores

* **release:** @visin/frontend-core 1.21.0 ([3f04184](https://github.com/visin-platform/visin/commit/3f0418452c1830475de79f7aa228ae7d721f81a1))

## [2.3.0](https://github.com/visin-platform/visin/compare/v2.2.1...v2.3.0) (2026-11-02)


### Features

* add Prometheus metrics, request tracing and query timing ([3532a98](https://github.com/visin-platform/visin/commit/3532a9826de6b2d925ff5697e87a23e388c1725e))


### Chores

* **release:** @visin/backend-core 1.17.0 ([134ee14](https://github.com/visin-platform/visin/commit/134ee146fa5884e7e7376bb44dbf596c3e9d5f12))

### [2.2.1](https://github.com/visin-platform/visin/compare/v2.2.0...v2.2.1) (2026-10-29)

## [2.2.0](https://github.com/visin-platform/visin/compare/v2.1.0...v2.2.0) (2026-10-29)


### Features

* expand dataset, evaluation, and labeling workflows ([f32573d](https://github.com/visin-platform/visin/commit/f32573d04f77d7add0a678399b1cac784e9cb6eb))


### Chores

* **release:** @visin/backend-core 1.16.0 ([bc2e8a7](https://github.com/visin-platform/visin/commit/bc2e8a7157686be598fc1f366756bd9fe233cf9d))
* **release:** @visin/frontend-core 1.20.0 ([6cf644a](https://github.com/visin-platform/visin/commit/6cf644a4dd74a9ceb5c7a5169151403daa8d7d77))

## [2.1.0](https://github.com/visin-platform/visin/compare/v2.0.0...v2.1.0) (2026-10-22)


### Features

* **vision-front:** show a run's stored models on a Models tab of its page ([68c0296](https://github.com/visin-platform/visin/commit/68c0296a0c2005aeff6ed08846cc1fed9f97b74d))

## [2.0.0](https://github.com/visin-platform/visin/compare/v1.41.1...v2.0.0) (2026-10-18)


### ⚠ BREAKING CHANGES

* replace the model outputs zip with JSON, painted frames and MCP tools

### Features

* replace the model outputs zip with JSON, painted frames and MCP tools ([f32cc5f](https://github.com/visin-platform/visin/commit/f32cc5f315501b71dd74d61aead89418ff4605d3))

### [1.41.1](https://github.com/visin-platform/visin/compare/v1.41.0...v1.41.1) (2026-10-14)


### Bug Fixes

* close archive and lifecycle races left by the recovery work ([12ed1f5](https://github.com/visin-platform/visin/commit/12ed1f5a768d09a73ff728a6c0b70531a1f70c68))
* **dataset-service:** recover lost queue jobs and bound Redis operations ([bc84592](https://github.com/visin-platform/visin/commit/bc845925a305c4ac63c756fa6f959a61ab472125))
* recover labeling job lifecycle and protect dataset holds ([5ff6999](https://github.com/visin-platform/visin/commit/5ff69998a2c1c07c07d2d1cc665b96d13224744f))
* stage task generations and serialize archive mutations ([d0f1e5d](https://github.com/visin-platform/visin/commit/d0f1e5d0708ab35adcd7820ae68bf69881644af3))

## [1.41.0](https://github.com/visin-platform/visin/compare/v1.40.0...v1.41.0) (2026-10-14)


### Features

* **vision:** project landing pages, card list and one Evaluations view ([6ee1624](https://github.com/visin-platform/visin/commit/6ee16247fd2405ce4317fa64bfc22cf1849f86be))


### Chores

* **release:** @visin/frontend-core 1.19.0 ([1b07b1c](https://github.com/visin-platform/visin/commit/1b07b1c4d3e1f7e0b0701497a0de48595b148667))

## [1.40.0](https://github.com/visin-platform/visin/compare/v1.39.0...v1.40.0) (2026-10-13)


### Features

* **label:** add configurable model class mappings ([a5394e2](https://github.com/visin-platform/visin/commit/a5394e2adb84c4366432baafdb1772b4169389ef))

## [1.39.0](https://github.com/visin-platform/visin/compare/v1.38.0...v1.39.0) (2026-10-13)


### Features

* Improve results, visualizations, model lists, and shared dialogs ([57046c5](https://github.com/visin-platform/visin/commit/57046c59e103b4b54e254c6cc532ad2812f3cd5d))


### Chores

* **release:** @visin/frontend-core 1.18.0 ([6d26f78](https://github.com/visin-platform/visin/commit/6d26f781b53dbc37e0d054e46ec41899225bb4f1))

## [1.38.0](https://github.com/visin-platform/visin/compare/v1.37.0...v1.38.0) (2026-10-12)


### Features

* store model checkpoints in Visin and offer them for download ([7e026c6](https://github.com/visin-platform/visin/commit/7e026c67c057503e9fc940538b7225fcaa6169c1))


### Chores

* **release:** @visin/backend-core 1.15.0 ([097d0b4](https://github.com/visin-platform/visin/commit/097d0b47c5991a09416e85e234f1980796fa054c))
* **release:** @visin/frontend-core 1.17.0 ([3549285](https://github.com/visin-platform/visin/commit/3549285474f09dca4723a556f08a6f68957a6a88))

## [1.37.0](https://github.com/visin-platform/visin/compare/v1.36.0...v1.37.0) (2026-10-12)


### Features

* add search users by email ([0e8ab30](https://github.com/visin-platform/visin/commit/0e8ab3065269f481be6f3619bb3edcbcd235964e))

## [1.36.0](https://github.com/visin-platform/visin/compare/v1.35.0...v1.36.0) (2026-10-12)


### Features

* add default reporter to test runner ([b2f86fd](https://github.com/visin-platform/visin/commit/b2f86fd03b19f4a4c0361c40bf628c8d957e279f))
* stream dataset archives with resumable downloads ([168bd6c](https://github.com/visin-platform/visin/commit/168bd6c9b1c4ea48dbda72da49d48d2297f65b55))

## [1.35.0](https://github.com/visin-platform/visin/compare/v1.34.0...v1.35.0) (2026-10-05)


### Features

* improve menu bars ([d206495](https://github.com/visin-platform/visin/commit/d206495d53a247eed40bb62706af5f51872bc2c8))
* update licence ([49a301a](https://github.com/visin-platform/visin/commit/49a301a3d56eb7e675173a61a167e7665edb7bd5))


### Bug Fixes

* docs generator ([44c94a3](https://github.com/visin-platform/visin/commit/44c94a30a17f82241cd224b3c43798cf08a89e99))


### Chores

* **release:** @visin/backend-core 1.14.0 ([caafbfa](https://github.com/visin-platform/visin/commit/caafbfaba367cc6249164c2737ba72c106c3ea1d))

## [1.34.0](https://github.com/visin-platform/visin/compare/v1.33.0...v1.34.0) (2026-10-05)


### Features

* add licences to data models ([a355e28](https://github.com/visin-platform/visin/commit/a355e2857afc593cb5100ff1016aced033886532))


### Chores

* **release:** @visin/backend-core 1.13.0 ([92e5d50](https://github.com/visin-platform/visin/commit/92e5d5013fae3ce28354518709698c9b7da95ed7))

## [1.33.0](https://github.com/visin-platform/visin/compare/v1.32.0...v1.33.0) (2026-10-05)


### Features

* add research paper reference sections ([71b84cb](https://github.com/visin-platform/visin/commit/71b84cbd31884f32defba0d548723bae15b9d29d))


### Bug Fixes

* documentation description ([cc81aaf](https://github.com/visin-platform/visin/commit/cc81aaf6fdfb504d3ff9c9d6379924eb68ff2764))


### Chores

* release frontend-core 1.15.0 ([114e919](https://github.com/visin-platform/visin/commit/114e9199f787e8c70f053393297bcea86235021c))

## [1.32.0](https://github.com/visin-platform/visin/compare/v1.31.0...v1.32.0) (2026-10-05)


### Features

* improve public profile options ([c5129ac](https://github.com/visin-platform/visin/commit/c5129ac65269e4a05a895200d22a75e4d949c69b))


### Chores

* **release:** @visin/backend-core 1.12.0 ([e0d56ec](https://github.com/visin-platform/visin/commit/e0d56ec479bcb7fab581c9a5afcf2056bcced81e))

## [1.31.0](https://github.com/visin-platform/visin/compare/v1.30.0...v1.31.0) (2026-10-05)


### Features

* add people discovery ([d094341](https://github.com/visin-platform/visin/commit/d094341d09a051e154b6071b40f5b4020689b19e))

## [1.30.0](https://github.com/visin-platform/visin/compare/v1.29.0...v1.30.0) (2026-10-04)


### Features

* update readme ([03ee5dd](https://github.com/visin-platform/visin/commit/03ee5dd5624f6bd959b976f5da0ce73241508d2a))
* use different landing page ([225b0dc](https://github.com/visin-platform/visin/commit/225b0dca3e80453f34cea14a5448cc37938707bf))

## [1.29.0](https://github.com/visin-platform/visin/compare/v1.28.0...v1.29.0) (2026-10-04)


### Features

* add browsable content to explore ([7d72ed5](https://github.com/visin-platform/visin/commit/7d72ed5472ce43b0f2c42ea15f368ffedc709d0d))
* add project readmes ([ccac1db](https://github.com/visin-platform/visin/commit/ccac1db1a9bb03d0ea3c20683d77b7c03703475f))
* add public group profile ([ee9ce8a](https://github.com/visin-platform/visin/commit/ee9ce8a65413a179b70dbf6a4f9d23d1a5318b17))
* add public share previews and sitemaps ([fa3e2c1](https://github.com/visin-platform/visin/commit/fa3e2c17358ac7be5261b62198607a501a170e43))
* add public user page ([2f58d00](https://github.com/visin-platform/visin/commit/2f58d000882bcd0008ca823892b7b4483fe7b35d))
* add recently visited list ([902743d](https://github.com/visin-platform/visin/commit/902743d331bb1ddd79bf14529b6a2bb9f4c27bbc))
* add user activity feed ([8bb3bcd](https://github.com/visin-platform/visin/commit/8bb3bcd5f641589b327e861368eb6e1b32c48972))
* extend search to other domains ([8171e57](https://github.com/visin-platform/visin/commit/8171e574c5be850037d8f0c763b9b1d03d51c226))
* rank projects by recent activity ([0b89723](https://github.com/visin-platform/visin/commit/0b89723d919286dfbceb97fd42fdc833b1dea021))
* rework landing page ([23564ad](https://github.com/visin-platform/visin/commit/23564adff93b5e9ff01f872aba28343702895cbf))


### Bug Fixes

* standardize MongoDB setup and prevent download races ([a5c8878](https://github.com/visin-platform/visin/commit/a5c8878061b783fe9d661778eea86be09e9cc916))


### Chores

* **release:** @visin/backend-core 1.11.0 ([7b1e2f8](https://github.com/visin-platform/visin/commit/7b1e2f8de9554f459657e9e37b41b23b7efa366e))
* **release:** @visin/frontend-core 1.14.0 ([8a146b0](https://github.com/visin-platform/visin/commit/8a146b082dd8c7b945fb16c066d8db5fcb299008))

## [1.28.0](https://github.com/visin-platform/visin/compare/v1.27.1...v1.28.0) (2026-10-04)


### Features

* add evaluation leaderboards with unified verification and simplify public config ([adf396f](https://github.com/visin-platform/visin/commit/adf396fcc32aa29ad8d032f81b184b4c56e93c11))


### Bug Fixes

* correct OpenAPI descriptions and single-provider schemas ([4bdcd7b](https://github.com/visin-platform/visin/commit/4bdcd7b566835da2c2344ea0b1be9410bd6ea040))


### Chores

* **release:** @visin/backend-core 1.10.0 ([3c72ee2](https://github.com/visin-platform/visin/commit/3c72ee2015221bb51bbfaf1f7ee8de4c5e37fdb0))

### [1.27.1](https://github.com/visin-platform/visin/compare/v1.27.0...v1.27.1) (2026-10-03)


### Bug Fixes

* resolve metric discovery, model card and Hub reference bugs ([fb0c28b](https://github.com/visin-platform/visin/commit/fb0c28b8f20923ba0c7428e7fdd6d5604e096025))

## [1.27.0](https://github.com/visin-platform/visin/compare/v1.26.1...v1.27.0) (2026-10-03)


### Features

* add Hugging Face storage, model registry, best run and comparison export ([cbdc754](https://github.com/visin-platform/visin/commit/cbdc754ce83bbfbcb0c135273b915ac4d1d336ca))

### [1.26.1](https://github.com/visin-platform/visin/compare/v1.26.0...v1.26.1) (2026-10-02)


### Bug Fixes

* resolve experiment reporting and dataset download bugs ([e7c2d73](https://github.com/visin-platform/visin/commit/e7c2d73be785c9745590711b73ff456abb67202c))


### Chores

* **release:** @visin/backend-core 1.9.1 ([a2fbdf8](https://github.com/visin-platform/visin/commit/a2fbdf8b3e2bcb6ae76d15306ae53f042ca71c16))

## [1.26.0](https://github.com/visin-platform/visin/compare/v1.25.0...v1.26.0) (2026-09-29)


### Features

* upgrade dependencies and remove vulnerabilities ([9f60fa3](https://github.com/visin-platform/visin/commit/9f60fa36d09f352c2d849602d5f56b2d877085b5))


### Bug Fixes

* set correct vitest coverage report location for sharded test results ([499fcd8](https://github.com/visin-platform/visin/commit/499fcd88e001035ba518825fd9fd8eb7ee78ff66))


### Chores

* **release:** @visin/backend-core 1.9.0 ([ef6ec71](https://github.com/visin-platform/visin/commit/ef6ec71e33e8b345d67a6577d9d23692620229d4))
* **release:** @visin/frontend-core 1.13.0 ([8391021](https://github.com/visin-platform/visin/commit/8391021346d5763a70129c42a8afd563963cca20))

## [1.25.0](https://github.com/visin-platform/visin/compare/v1.24.0...v1.25.0) (2026-09-28)


### Features

* add architecture diagrams to documentation ([f992381](https://github.com/visin-platform/visin/commit/f992381e270e38ff19123fbad676e542b6a991a0))
* sort projects and datasets in ascending order ([40c3be2](https://github.com/visin-platform/visin/commit/40c3be27e1c9fdc3b86914c7d3708d2eb52cf68c))

## [1.24.0](https://github.com/visin-platform/visin/compare/v1.23.0...v1.24.0) (2026-09-27)


### Features

* add project and dataset ownership, trash, and group activity ([da68f1a](https://github.com/visin-platform/visin/commit/da68f1a89f6b9bde98e4513cf9e1b619751139bb))


### Chores

* **release:** @visin/backend-core 1.8.0 ([b2a541f](https://github.com/visin-platform/visin/commit/b2a541f7c37e1e1e75f8a840d2f34aeb2ccd11d0))
* **release:** @visin/frontend-core 1.12.0 ([04f5be2](https://github.com/visin-platform/visin/commit/04f5be297764fc6c257b7208d0d4ffa03463a63b))

## [1.23.0](https://github.com/visin-platform/visin/compare/v1.22.1...v1.23.0) (2026-09-25)


### Features

* improve documentation ([55f25b7](https://github.com/visin-platform/visin/commit/55f25b73a1870ff40c95f600f09dc39b62bfbfd0))

### [1.22.1](https://github.com/visin-platform/visin/compare/v1.22.0...v1.22.1) (2026-09-25)


### Chores

* **release:** @visin/backend-core 1.7.1 ([90af3a7](https://github.com/visin-platform/visin/commit/90af3a773567185a0e079ae9f30b5383383de363))
* **release:** @visin/frontend-core 1.11.1 ([71807b3](https://github.com/visin-platform/visin/commit/71807b386171a5a89db0acf1db676ce02b52000b))

## [1.22.0](https://github.com/visin-platform/visin/compare/v1.21.0...v1.22.0) (2026-09-24)


### Features

* add documentation ([ef40f4a](https://github.com/visin-platform/visin/commit/ef40f4a7efc7ef438abc58fc427a3409ffad3305))


### Chores

* **release:** @visin/backend-core 1.7.0 ([96bc95f](https://github.com/visin-platform/visin/commit/96bc95f28eca929c917b90b5b918a81d23de3330))
* **release:** @visin/frontend-core 1.11.0 ([faac19b](https://github.com/visin-platform/visin/commit/faac19b2ea078b9d4a92d1e984745704e5ef4042))

## [1.21.0](https://github.com/visin-platform/visin/compare/v1.20.0...v1.21.0) (2026-09-24)


### Features

* add dark theme ([e685b53](https://github.com/visin-platform/visin/commit/e685b5323813e0e80be52fee3bea86356f0667d5))


### Chores

* **release:** @visin/frontend-core 1.10.0 ([d75d19c](https://github.com/visin-platform/visin/commit/d75d19ce569687db7345b39037a93f7518db6d19))

## [1.20.0](https://github.com/visin-platform/visin/compare/v1.19.0...v1.20.0) (2026-09-23)


### Features

* harden auth, fix list paging and sorting, share backend helpers ([acf6cb7](https://github.com/visin-platform/visin/commit/acf6cb7c476af8d87af65c25db7040b83707dbc0))


### Chores

* **release:** @visin/backend-core 1.6.0 ([659eefb](https://github.com/visin-platform/visin/commit/659eefb702c0e151cb8562eb02cbc3df77f472a2))

## [1.19.0](https://github.com/visin-platform/visin/compare/v1.18.0...v1.19.0) (2026-09-19)


### Features

* improve documentation ([2a649c8](https://github.com/visin-platform/visin/commit/2a649c80e54b407e25636dba2b4b0f0a2094168a))

## [1.18.0](https://github.com/visin-platform/visin/compare/v1.17.0...v1.18.0) (2026-09-19)


### Features

* create unified theme colors and improve mobile views ([260d3b1](https://github.com/visin-platform/visin/commit/260d3b1886af359596409c4bfa2f49caa9102c92))


### Chores

* **release:** @visin/frontend-core 1.9.0 ([3d6b197](https://github.com/visin-platform/visin/commit/3d6b1977004ca66b939bb4585a5ab234b2316654))

## [1.17.0](https://github.com/visin-platform/visin/compare/v1.16.0...v1.17.0) (2026-09-19)


### Features

* add progressive web app support ([3b845ec](https://github.com/visin-platform/visin/commit/3b845ecb5677138b68ce1b7eb340b784572f50e9))
* add session management ([c151454](https://github.com/visin-platform/visin/commit/c1514548ce0a1bcdf98ee45c5a73f081f34d56d6))


### Chores

* **release:** @visin/backend-core 1.5.0 ([4a90156](https://github.com/visin-platform/visin/commit/4a901560904907ab5d766a2730e575dc2500dfc3))
* **release:** @visin/frontend-core 1.8.0 ([374fd5b](https://github.com/visin-platform/visin/commit/374fd5b1b6e3b5f31df0fd6d3be940e7ee727be1))

## [1.16.0](https://github.com/visin-platform/visin/compare/v1.15.0...v1.16.0) (2026-09-18)


### Features

* resume upload after cancel ([4955aba](https://github.com/visin-platform/visin/commit/4955aba4113463efe59b48409378bde6b3ef0f67))


### Chores

* **release:** @visin/frontend-core 1.7.0 ([bbcfb31](https://github.com/visin-platform/visin/commit/bbcfb311dbf83eb9a55571f309a0e84558fefb45))

## [1.15.0](https://github.com/visin-platform/visin/compare/v1.14.0...v1.15.0) (2026-09-18)


### Features

* upload dataset in background ([98ec182](https://github.com/visin-platform/visin/commit/98ec182cd382871f4204d27d58ba6ac6f90a8222))

## [1.14.0](https://github.com/visin-platform/visin/compare/v1.13.0...v1.14.0) (2026-09-18)


### Features

* delete dataset images in background queue ([1e71a38](https://github.com/visin-platform/visin/commit/1e71a38a670117702c21c949137caada0b5c53f1))

## [1.13.0](https://github.com/visin-platform/visin/compare/v1.12.0...v1.13.0) (2026-09-18)


### Features

* use internal urls for internal communications ([2f007f2](https://github.com/visin-platform/visin/commit/2f007f2821bdf091544ee4a79f9967d7c4d6fbc6))

## [1.12.0](https://github.com/visin-platform/visin/compare/v1.11.0...v1.12.0) (2026-09-18)


### Features

* move file unzip into background process ([79dc366](https://github.com/visin-platform/visin/commit/79dc36664dda45729b3e5d773ba0577e08237670))

## [1.11.0](https://github.com/visin-platform/visin/compare/v1.10.0...v1.11.0) (2026-09-18)


### Features

* add dataset-service for zip bundle extractions ([6463414](https://github.com/visin-platform/visin/commit/64634149f9726bcd77d89451d990c75baebbb72d))


### Chores

* **release:** @visin/frontend-core 1.6.0 ([be61dc4](https://github.com/visin-platform/visin/commit/be61dc412dc0ad0c1adc00092f7ccd0b98c1c118))

## [1.10.0](https://github.com/visin-platform/visin/compare/v1.9.0...v1.10.0) (2026-09-16)


### Features

* improve mobile views ([e82cf17](https://github.com/visin-platform/visin/commit/e82cf1749ce924bfe202ec940b1ac9faeadbb792))


### Chores

* **release:** @visin/frontend-core 1.5.0 ([551f277](https://github.com/visin-platform/visin/commit/551f2776a2cc03f6f47ccb667a99816ccb2bb6ee))

## [1.9.0](https://github.com/visin-platform/visin/compare/v1.8.0...v1.9.0) (2026-09-14)


### Features

* add new home page ([4d7d39f](https://github.com/visin-platform/visin/commit/4d7d39f7070a7c6d5d4f0f16231404037d0dec85))


### Chores

* **release:** @visin/frontend-core 1.4.0 ([f3234fc](https://github.com/visin-platform/visin/commit/f3234fc61a3789fcc8b60804071ac2f98547c57e))

## [1.8.0](https://github.com/visin-platform/visin/compare/v1.7.0...v1.8.0) (2026-09-13)


### Features

* upgrade dependencies ([1e3e989](https://github.com/visin-platform/visin/commit/1e3e989d86dcd02e3a78057df49f2f47070acf56))


### Chores

* **release:** @visin/backend-core 1.4.0 ([e40f4fb](https://github.com/visin-platform/visin/commit/e40f4fb266108ba216da56f62913d821f94e3f4d))
* **release:** @visin/frontend-core 1.3.0 ([06bc570](https://github.com/visin-platform/visin/commit/06bc57076fc73afb5c4a7394bcfd7b86ff90d44a))

## [1.7.0](https://github.com/visin-platform/visin/compare/v1.6.0...v1.7.0) (2026-09-13)


### Features

* rework release pipeline ([7786c1d](https://github.com/visin-platform/visin/commit/7786c1d7001ccbd17aee151f82e3c106bc786eda))

## [1.6.0](https://github.com/visin-platform/visin/compare/v1.5.0...v1.6.0) (2026-09-13)


### Features

* add tsconfig for tests ([fff623f](https://github.com/visin-platform/visin/commit/fff623f84e6d4cea5f0c72ad4418a241e92aa7f0))


### Chores

* **release:** @visin/backend-core 1.3.0 ([74877ab](https://github.com/visin-platform/visin/commit/74877abbf29e40135921d52d4e1dae328f5a38fa))
* **release:** @visin/frontend-core 1.2.0 ([31c5283](https://github.com/visin-platform/visin/commit/31c52830b5d960802fe278d74e81c097c5c07882))

## [1.5.0](https://github.com/visin-platform/visin/compare/v1.4.1...v1.5.0) (2026-09-13)


### Features

* add shell app with module federation ([4382e2e](https://github.com/visin-platform/visin/commit/4382e2ef2deeda91c247b4bf6e384f48045e6aeb))
* improve menu loading ([307d09a](https://github.com/visin-platform/visin/commit/307d09afc4f79176f50f4261290502120a1aeb1b))
* restore deleted trainings ([2f7c4e2](https://github.com/visin-platform/visin/commit/2f7c4e20b2c2c6b7ce7f957afd2c5c55921dbdae))


### Chores

* **release:** @visin/backend-core 1.1.0 ([1001486](https://github.com/visin-platform/visin/commit/100148661f969971312253efe6a9878c62a3804f))
* **release:** @visin/backend-core 1.2.0 ([f071232](https://github.com/visin-platform/visin/commit/f071232b2a33c055bb4d047069fb81de7f0cf9a0))
* **release:** @visin/frontend-core 1.1.0 ([004fbb0](https://github.com/visin-platform/visin/commit/004fbb03f017fe276ce41ab752aa36981375eefa))

### [1.4.1](https://github.com/visin-platform/visin/compare/v1.4.0...v1.4.1) (2026-09-11)


### Bug Fixes

* type for newer mongoose queries ([87f50ec](https://github.com/visin-platform/visin/commit/87f50ec369b1d749f1f4c846c3c114bd4c6175e1))

## [1.4.0](https://github.com/visin-platform/visin/compare/v1.3.0...v1.4.0) (2026-09-11)


### Features

* add session revocations and Google sign-up ([#2](https://github.com/visin-platform/visin/issues/2)) ([043da15](https://github.com/visin-platform/visin/commit/043da1509b7020d26e9f2f2cb8e7538793f8acd2))
* derive library version from commits ([b217313](https://github.com/visin-platform/visin/commit/b2173131e21b0183495123482e85204f0a55e4a3))

## [1.3.0](https://github.com/visin-platform/visin/compare/v1.2.0...v1.3.0) (2026-09-10)


### Features

* add group permissions ([#1](https://github.com/visin-platform/visin/issues/1)) ([4f5df6d](https://github.com/visin-platform/visin/commit/4f5df6d7fbf962c55d6980f7825c95b3e31b6b49))

## [1.2.0](https://github.com/visin-platform/visin/compare/v1.1.0...v1.2.0) (2026-09-09)


### Features

* setup customizable taxonomy ([59e5447](https://github.com/visin-platform/visin/commit/59e5447ba651f8b31040a90f0405ad031226329a))

## [1.1.0](https://github.com/visin-platform/visin/compare/v1.0.0...v1.1.0) (2026-09-09)


### Features

* **mcp:** tell clients which tools are read-only ([8172935](https://github.com/visin-platform/visin/commit/8172935bd6c522d9eae908e9dc0133447e2e411a))


### Bug Fixes

* **ci:** commit vision-service's lockfile, and expire coverage artifacts ([f197dae](https://github.com/visin-platform/visin/commit/f197daef2ddfc3e72d037c4956343fcfccfc738b))
* derive release version from commits ([091e425](https://github.com/visin-platform/visin/commit/091e4253cc398f6b949a534a2fdb9c515a10f178))
* point the per-service compose files at the published images ([3e98bb8](https://github.com/visin-platform/visin/commit/3e98bb870b7bd4fe665e8c9014764d45937f1f83))


### Chores

* harden the repository for public visibility ([c6a5776](https://github.com/visin-platform/visin/commit/c6a57762d9db965f02e9878b41d42ba12177cea2))

## [1.0.0](https://github.com/visin-platform/visin/compare/v0.0.182...v1.0.0) (2026-09-08)


### Bug Fixes

* **ci:** only attach provenance when the repository is public ([b2a6ece](https://github.com/visin-platform/visin/commit/b2a6ece4d8242128995638de6d90ae30f537d608))
* **ci:** strip the sha256 prefix from digest filenames ([a138922](https://github.com/visin-platform/visin/commit/a138922a2a58d2b5b63485d1c427569da78eede4))


### Chores

* **release:** @visin/backend-core 1.0.0 ([963ef1d](https://github.com/visin-platform/visin/commit/963ef1d2bd06d84d436ac67edd2eb8c3c9af0ac0))
* **release:** @visin/frontend-core 1.0.0 ([fa2e2e4](https://github.com/visin-platform/visin/commit/fa2e2e4920742035535b2ce946d13a68b6755fba))

### [0.0.182](https://github.com/visin-platform/visin/compare/v0.0.181...v0.0.182) (2026-09-08)

### [0.0.181](https://github.com/visin-platform/visin/compare/v0.0.180...v0.0.181) (2026-09-08)

### [0.0.180](https://github.com/visin-platform/visin/compare/v0.0.179...v0.0.180) (2026-09-08)

### [0.0.179](https://github.com/visin-platform/visin/compare/v0.0.178...v0.0.179) (2026-09-08)


### Bug Fixes

* label front e2e test ([2ebe3a9](https://github.com/visin-platform/visin/commit/2ebe3a9d89ce9832dcbd4f5ca40291e6c38ae571))

### [0.0.178](https://github.com/visin-platform/visin/compare/v0.0.177...v0.0.178) (2026-09-07)


### Features

* rename repo ([ea508b3](https://github.com/visin-platform/visin/commit/ea508b3a5531ca1f39dcd8eea1e76d7d538aeada))

### [0.0.177](https://github.com/visin-platform/visin/compare/v0.0.176...v0.0.177) (2026-09-06)


### Features

* optimize aggregation endpoints ([fa18332](https://github.com/visin-platform/visin/commit/fa18332f4dd95cd3241f6cd1dda27e2478d7c29a))

### [0.0.176](https://github.com/visin-platform/visin/compare/v0.0.175...v0.0.176) (2026-09-06)


### Features

* add assistant info to landing page ([2b4bd59](https://github.com/visin-platform/visin/commit/2b4bd593f1836f4a8935410d43ca87e48a07cfa9))

### [0.0.175](https://github.com/visin-platform/visin/compare/v0.0.174...v0.0.175) (2026-09-06)


### Features

* add latex export of ai analysis ([7b3db97](https://github.com/visin-platform/visin/commit/7b3db973f91171a8ffeeca056225a9e6daa0876c))

### [0.0.174](https://github.com/visin-platform/visin/compare/v0.0.173...v0.0.174) (2026-09-06)


### Features

* let ai analyze data based on best epoch ([8264e8e](https://github.com/visin-platform/visin/commit/8264e8e798841458e698c94462ddc50aeb8de05d))

### [0.0.173](https://github.com/visin-platform/visin/compare/v0.0.172...v0.0.173) (2026-09-05)


### Bug Fixes

* mcp tool responses ([75027fe](https://github.com/visin-platform/visin/commit/75027fe4d755feae6eff578445ad0532c7dd8c60))

### [0.0.172](https://github.com/visin-platform/visin/compare/v0.0.171...v0.0.172) (2026-09-05)


### Bug Fixes

* mcp tool issues ([bceed3b](https://github.com/visin-platform/visin/commit/bceed3b330d9d0943f353081b1f1cc59b2645c4d))

### [0.0.171](https://github.com/visin-platform/visin/compare/v0.0.170...v0.0.171) (2026-09-05)


### Features

* add claude analysis tools ([405330e](https://github.com/visin-platform/visin/commit/405330eec7ec9ca8060dbb1f3c6bdf56088c349d))

### [0.0.170](https://github.com/visin-platform/visin/compare/v0.0.169...v0.0.170) (2026-09-05)


### Features

* add agent auditing ([7551bf3](https://github.com/visin-platform/visin/commit/7551bf3658fdd5e283078ff997ea9a727bc69ffb))

### [0.0.169](https://github.com/visin-platform/visin/compare/v0.0.168...v0.0.169) (2026-09-05)


### Bug Fixes

* add missing jwt secret to mcp service ([393065a](https://github.com/visin-platform/visin/commit/393065a21503719813ed515fb0a7b72c687256e0))

### [0.0.168](https://github.com/visin-platform/visin/compare/v0.0.167...v0.0.168) (2026-09-05)


### Bug Fixes

* add authorize endpoint to public cors paths ([8ad96d9](https://github.com/visin-platform/visin/commit/8ad96d9d16a4b5a6cd90f40c9622a1b4480b663b))

### [0.0.167](https://github.com/visin-platform/visin/compare/v0.0.166...v0.0.167) (2026-09-05)


### Features

* add public cors rules for mcp clients ([f6566db](https://github.com/visin-platform/visin/commit/f6566db9ea2fc06c1c0628cdc4df9c2bb0d1b83e))

### [0.0.166](https://github.com/visin-platform/visin/compare/v0.0.165...v0.0.166) (2026-09-05)


### Features

* add mcp service to deployment ([7df6f07](https://github.com/visin-platform/visin/commit/7df6f073e1e5ef17bcb97d8987495fd1e704d1de))

### [0.0.165](https://github.com/visin-platform/visin/compare/v0.0.164...v0.0.165) (2026-09-05)


### Features

* setup mcp service ([dfc7d67](https://github.com/visin-platform/visin/commit/dfc7d678efcd0f09c986e37b047166b59c3d0c01))

### [0.0.164](https://github.com/visin-platform/visin/compare/v0.0.163...v0.0.164) (2026-08-21)


### Bug Fixes

* deleted project not disappearing from list ([1e2e0df](https://github.com/visin-platform/visin/commit/1e2e0df84d8a843d44f15791ff703c819d965d96))

### [0.0.163](https://github.com/visin-platform/visin/compare/v0.0.162...v0.0.163) (2026-08-19)


### Features

* add status to upload ([0483f65](https://github.com/visin-platform/visin/commit/0483f65896dc31cb1787d7489a002be0054083be))

### [0.0.162](https://github.com/visin-platform/visin/compare/v0.0.161...v0.0.162) (2026-08-19)


### Features

* add progress for upload ([d442232](https://github.com/visin-platform/visin/commit/d4422325b9aa97439dd69a02ab7246c8ebb284f0))

### [0.0.161](https://github.com/visin-platform/visin/compare/v0.0.160...v0.0.161) (2026-08-19)


### Features

* add upload chunking ([78285b2](https://github.com/visin-platform/visin/commit/78285b27e2e54821a1ae7b7815a1abb3a7a11490))

### [0.0.160](https://github.com/visin-platform/visin/compare/v0.0.159...v0.0.160) (2026-08-19)


### Features

* simplify dataset upload ([d531ff4](https://github.com/visin-platform/visin/commit/d531ff4bfe75e563cacd1bb40c3134e2e9c62f38))

### [0.0.159](https://github.com/visin-platform/visin/compare/v0.0.158...v0.0.159) (2026-08-12)


### Features

* make labeling tool public ([4df3d22](https://github.com/visin-platform/visin/commit/4df3d22dc1e3dd7af401e5bd8f34cc196b32d7fa))

### [0.0.158](https://github.com/visin-platform/visin/compare/v0.0.157...v0.0.158) (2026-08-08)


### Features

* setup search engine discovery ([bd1cba2](https://github.com/visin-platform/visin/commit/bd1cba212e885e0dde54e405ea3aa474b44d2eea))

### [0.0.157](https://github.com/visin-platform/visin/compare/v0.0.156...v0.0.157) (2026-08-04)


### Bug Fixes

* failing test ([dad6eff](https://github.com/visin-platform/visin/commit/dad6eff633343693892d5275827c91ac95b1e356))

### [0.0.156](https://github.com/visin-platform/visin/compare/v0.0.155...v0.0.156) (2026-08-04)


### Bug Fixes

* db connection retries ([929192e](https://github.com/visin-platform/visin/commit/929192e2453dc88a41364187a3241ce2010d4427))

### [0.0.155](https://github.com/visin-platform/visin/compare/v0.0.154...v0.0.155) (2026-08-04)


### Bug Fixes

* db connection retries ([6bc1f90](https://github.com/visin-platform/visin/commit/6bc1f9002c0c3104ee59610d8e8ca0ffe64cc7ac))

### [0.0.154](https://github.com/visin-platform/visin/compare/v0.0.153...v0.0.154) (2026-08-04)


### Features

* improve labeling ux ([9b94c8e](https://github.com/visin-platform/visin/commit/9b94c8e816809fa5d8ad6b24e20a744485bbd26d))

### [0.0.153](https://github.com/visin-platform/visin/compare/v0.0.152...v0.0.153) (2026-08-04)


### Features

* improve export for labeling ([d166c16](https://github.com/visin-platform/visin/commit/d166c165dadcafcc34c29cddc00dc93f7caa5261))

### [0.0.152](https://github.com/visin-platform/visin/compare/v0.0.151...v0.0.152) (2026-08-04)


### Features

* release libraries ([a529713](https://github.com/visin-platform/visin/commit/a5297131429494946360ff6cbd00a9892592216f))

### [0.0.151](https://github.com/visin-platform/visin/compare/v0.0.150...v0.0.151) (2026-08-04)


### Features

* improve ux for labeling ([ca55822](https://github.com/visin-platform/visin/commit/ca5582249f25ab9be6a5ffa499f32d4b63d6f4ff))

### [0.0.150](https://github.com/visin-platform/visin/compare/v0.0.149...v0.0.150) (2026-08-03)


### Features

* add chunking to file upload ([53d6865](https://github.com/visin-platform/visin/commit/53d68659a61834d2d8a4841dd01e4b6b5060848e))

### [0.0.149](https://github.com/visin-platform/visin/compare/v0.0.148...v0.0.149) (2026-08-03)


### Bug Fixes


### [0.0.148](https://github.com/visin-platform/visin/compare/v0.0.147...v0.0.148) (2026-08-03)


### Features



### Bug Fixes


### [0.0.147](https://github.com/visin-platform/visin/compare/v0.0.146...v0.0.147) (2026-08-03)


### Features

* delete labeling jobs ([94c2eae](https://github.com/visin-platform/visin/commit/94c2eae7fa40c8fd288679ebcd7b63081388f764))

### [0.0.146](https://github.com/visin-platform/visin/compare/v0.0.145...v0.0.146) (2026-08-02)


### Features

* setup redis queue ([6d23928](https://github.com/visin-platform/visin/commit/6d23928b9e959659f63660e51af75f385d9f7bc2))

### [0.0.145](https://github.com/visin-platform/visin/compare/v0.0.144...v0.0.145) (2026-08-02)


### Features

* improve labeling tool ([5fea498](https://github.com/visin-platform/visin/commit/5fea4985526d006373b5c5f544c8683c5f5d94c2))

### [0.0.144](https://github.com/visin-platform/visin/compare/v0.0.143...v0.0.144) (2026-08-02)


### Bug Fixes

* add mandatory annotation  set ([3a6a614](https://github.com/visin-platform/visin/commit/3a6a614c3f30c137d21e019603aee8ff9418bd83))

### [0.0.143](https://github.com/visin-platform/visin/compare/v0.0.142...v0.0.143) (2026-08-02)


### Bug Fixes

* import time out ([3d5274a](https://github.com/visin-platform/visin/commit/3d5274afcce2a55248339dfb05d45f0bba88b2e7))

### [0.0.142](https://github.com/visin-platform/visin/compare/v0.0.141...v0.0.142) (2026-08-02)


### Bug Fixes

* rate limiter ([2381395](https://github.com/visin-platform/visin/commit/2381395287ebdce3594c6f003eb837fcd8ba9604))

### [0.0.141](https://github.com/visin-platform/visin/compare/v0.0.140...v0.0.141) (2026-08-02)


### Features

* release libraries ([362e1bd](https://github.com/visin-platform/visin/commit/362e1bd310dee24e2cb0c21691bfacca2c1ab648))
* split upload and mapping steps ([2bb247c](https://github.com/visin-platform/visin/commit/2bb247cb97add53fb66979702c8e5fcbb00957c3))

### [0.0.140](https://github.com/visin-platform/visin/compare/v0.0.139...v0.0.140) (2026-08-02)


### Features

* fix library versions ([01d385d](https://github.com/visin-platform/visin/commit/01d385dd9242f1e96f3bf559613102333ce83e78))

### [0.0.139](https://github.com/visin-platform/visin/compare/v0.0.138...v0.0.139) (2026-08-02)


### Features



### Bug Fixes

* file upload error ([30fd4e8](https://github.com/visin-platform/visin/commit/30fd4e859e537a11e64d086a2566c6d646623335))

### [0.0.138](https://github.com/visin-platform/visin/compare/v0.0.137...v0.0.138) (2026-08-02)


### Bug Fixes

* file upload unzip time out ([c223d50](https://github.com/visin-platform/visin/commit/c223d501ce373bdf694650547104ac30f0a486a4))

### [0.0.137](https://github.com/visin-platform/visin/compare/v0.0.136...v0.0.137) (2026-08-02)


### Features

* add edit bundle ([1e4417a](https://github.com/visin-platform/visin/commit/1e4417a8a130d7ccb9c0b50ddc1314443a0844f7))

### [0.0.136](https://github.com/visin-platform/visin/compare/v0.0.135...v0.0.136) (2026-08-02)


### Features

* add mapping step to labeling ([bfd217a](https://github.com/visin-platform/visin/commit/bfd217a2c78a8236568da85a9c95915aa5acfc6e))

### [0.0.135](https://github.com/visin-platform/visin/compare/v0.0.134...v0.0.135) (2026-08-02)


### Features

* add username and password login ([e65b5b7](https://github.com/visin-platform/visin/commit/e65b5b75fa9c43548c51c6c0b6e30bad16797536))

### [0.0.134](https://github.com/visin-platform/visin/compare/v0.0.133...v0.0.134) (2026-08-02)


### Features

* redesign landing page ([e84256f](https://github.com/visin-platform/visin/commit/e84256f033b1a871e54a9c7fcb7f2e05f9e4907c))

### [0.0.133](https://github.com/visin-platform/visin/compare/v0.0.132...v0.0.133) (2026-08-02)


### Features

* add group management and unify side menu items ([6f08666](https://github.com/visin-platform/visin/commit/6f086663c9e7a7df1084d1daf4443fbf233c4c7b))

### [0.0.132](https://github.com/visin-platform/visin/compare/v0.0.131...v0.0.132) (2026-07-30)


### Features


### [0.0.131](https://github.com/visin-platform/visin/compare/v0.0.130...v0.0.131) (2026-07-30)


### Features


### [0.0.130](https://github.com/visin-platform/visin/compare/v0.0.129...v0.0.130) (2026-07-29)


### Features

* remove references to minio ([4124513](https://github.com/visin-platform/visin/commit/41245139c7d7b57494ce5ff64ff0bdd6f9879864))

### [0.0.129](https://github.com/visin-platform/visin/compare/v0.0.128...v0.0.129) (2026-07-29)


### Features

* remove old migration ([66f4f18](https://github.com/visin-platform/visin/commit/66f4f181c8f0be0b4f887ba4686c59868490baef))

### [0.0.128](https://github.com/visin-platform/visin/compare/v0.0.127...v0.0.128) (2026-07-29)


### Features

* migrate minio fileid references to local file system ([7092eeb](https://github.com/visin-platform/visin/commit/7092eeb21d904b11d1670ed0c50bc634e8ca3b95))

### [0.0.127](https://github.com/visin-platform/visin/compare/v0.0.126...v0.0.127) (2026-07-29)


### Features

* release libraries ([a8f8f2a](https://github.com/visin-platform/visin/commit/a8f8f2a6bc3b0cd751173a03175b2e2249d9c13e))

### [0.0.126](https://github.com/visin-platform/visin/compare/v0.0.125...v0.0.126) (2026-07-29)


### Features

* reduce code duplication ([a493cb7](https://github.com/visin-platform/visin/commit/a493cb7f51ccbfffcdab77c651dbe1657d15e370))

### [0.0.125](https://github.com/visin-platform/visin/compare/v0.0.124...v0.0.125) (2026-07-26)


### Features

* shard slow vision front tests ([77a00f5](https://github.com/visin-platform/visin/commit/77a00f553707279d73fd76e4e1579671315399ba))

### [0.0.124](https://github.com/visin-platform/visin/compare/v0.0.123...v0.0.124) (2026-07-26)


### Features

* reduce test warnings ([be3a486](https://github.com/visin-platform/visin/commit/be3a486e5a42e71a9482d4e10c57f22a9c638ed9))

### [0.0.123](https://github.com/visin-platform/visin/compare/v0.0.122...v0.0.123) (2026-07-26)


### Features

* release libraries ([3c55207](https://github.com/visin-platform/visin/commit/3c552071ccdb7802852b59aa5416d24dfee2c5d0))

### [0.0.122](https://github.com/visin-platform/visin/compare/v0.0.121...v0.0.122) (2026-07-25)


### Bug Fixes

* address confirmed bugs and build gap from TODO analysis ([70d5f9c](https://github.com/visin-platform/visin/commit/70d5f9c575c828b1a863294b92a159301f912f42))

### [0.0.121](https://github.com/visin-platform/visin/compare/v0.0.120...v0.0.121) (2026-07-24)

### [0.0.120](https://github.com/visin-platform/visin/compare/v0.0.119...v0.0.120) (2026-07-17)


### Features

* reduce duplications ([9d9d903](https://github.com/visin-platform/visin/commit/9d9d903159c9b70478d34ce19d77435233848ade))

### [0.0.119](https://github.com/visin-platform/visin/compare/v0.0.118...v0.0.119) (2026-07-17)


### Features

* add more tests to libraries ([5272e22](https://github.com/visin-platform/visin/commit/5272e223b0ae0164240ec522ae463d65bce61076))

### [0.0.118](https://github.com/visin-platform/visin/compare/v0.0.117...v0.0.118) (2026-07-17)


### Features

* migrate old labels to v2 ([8174b56](https://github.com/visin-platform/visin/commit/8174b5668d4799efe8705d576e241899216b2b24))


### Bug Fixes

* cors parsing issues ([bd28e93](https://github.com/visin-platform/visin/commit/bd28e9355fdc62abae5e4de33aa4233e92d3df96))

### [0.0.117](https://github.com/visin-platform/visin/compare/v0.0.116...v0.0.117) (2026-07-17)


### Features

* setup label front v2 ([bda7e5e](https://github.com/visin-platform/visin/commit/bda7e5ea8d2f9c6f1c25bb5704303d7afc71d9ee))

### [0.0.116](https://github.com/visin-platform/visin/compare/v0.0.115...v0.0.116) (2026-07-16)


### Features

* setup label tool v2 ([0de3613](https://github.com/visin-platform/visin/commit/0de3613470e4c157c99a51d43a2396b2dfd86fa2))

### [0.0.115](https://github.com/visin-platform/visin/compare/v0.0.114...v0.0.115) (2026-07-16)


### Features

* setup label front and label service ([a6afb63](https://github.com/visin-platform/visin/commit/a6afb6369021c55bf8917f914f72ce2b02c45459))

### [0.0.114](https://github.com/visin-platform/visin/compare/v0.0.113...v0.0.114) (2026-07-14)


### Features


### [0.0.113](https://github.com/visin-platform/visin/compare/v0.0.112...v0.0.113) (2026-07-14)


### Features

* increase auth-front code coverage over 90% ([72bd0b8](https://github.com/visin-platform/visin/commit/72bd0b830b443d2a2793a90f791239a6e07a1560))

### [0.0.112](https://github.com/visin-platform/visin/compare/v0.0.111...v0.0.112) (2026-07-14)


### Features

* reduce code duplication ([4ba4b87](https://github.com/visin-platform/visin/commit/4ba4b8731361c347bb4e164cf04e29b33644e5af))

### [0.0.111](https://github.com/visin-platform/visin/compare/v0.0.110...v0.0.111) (2026-07-14)


### Bug Fixes

* tsconfig parser ([6b2792b](https://github.com/visin-platform/visin/commit/6b2792bf3bfeafa7c160256a1c45a4a772f816b3))

### [0.0.110](https://github.com/visin-platform/visin/compare/v0.0.109...v0.0.110) (2026-07-13)


### Features

* replace any with types in account-front ([828c863](https://github.com/visin-platform/visin/commit/828c8639ebcc427d3a7326690136c225779a3305))
* replace any with types in auth-front ([79cb6b8](https://github.com/visin-platform/visin/commit/79cb6b8f2de1b5f4e1ee14132e6ee8fe1083b1b6))
* replace any with types in auth-service ([e062eec](https://github.com/visin-platform/visin/commit/e062eecd73ae4a54ca2d1f6675d2d60ce2240e6c))
* replace any with types in core libraries ([940a7be](https://github.com/visin-platform/visin/commit/940a7be37864ce2cd131778961bd20b2ea7d1d68))
* replace any with types in file-service ([4878072](https://github.com/visin-platform/visin/commit/48780721367175bbafd457c144b6f1c5063082bd))
* replace any with types in group-service ([a571e29](https://github.com/visin-platform/visin/commit/a571e29973dba914374f6d1981629917ede79534))
* replace any with types in landing-front ([8a6a447](https://github.com/visin-platform/visin/commit/8a6a447ecaf80a9dc702f17ec834f07d79eca001))
* replace any with types in vision-front ([ef21040](https://github.com/visin-platform/visin/commit/ef210409bbd1f0832c051ba8ca191898b2f5c92e))
* replace any with types in vision-service ([9342a5e](https://github.com/visin-platform/visin/commit/9342a5e432efa94b9624050dcabe72e81be0e2c1))

### [0.0.109](https://github.com/visin-platform/visin/compare/v0.0.108...v0.0.109) (2026-07-13)


### Features

* setup tests with over 90% coverage ([c60807e](https://github.com/visin-platform/visin/commit/c60807ef87f297544cff0beb034c3879ea8d668f))

### [0.0.108](https://github.com/visin-platform/visin/compare/v0.0.107...v0.0.108) (2026-07-06)


### Features

* optimize ci build ([b92d1f2](https://github.com/visin-platform/visin/commit/b92d1f270aae7617879d5bdd160e3566170abe2c))


### Bug Fixes

* add missing dependencies to landing front ([b7d7a3a](https://github.com/visin-platform/visin/commit/b7d7a3a06adb5cd6ba945a7ea07e0ec9434f12b5))

### [0.0.107](https://github.com/visin-platform/visin/compare/v0.0.106...v0.0.107) (2026-07-04)


### Bug Fixes

* add frontend core library to landing page ([f890b99](https://github.com/visin-platform/visin/commit/f890b99745bcc00333892f3134fa7b64bbda3f6b))

### [0.0.106](https://github.com/visin-platform/visin/compare/v0.0.105...v0.0.106) (2026-07-04)


### Bug Fixes

* put back performance metrics ([278c672](https://github.com/visin-platform/visin/commit/278c6725bec4b5e2b3bac66f1ce8251de59da82f))

### [0.0.105](https://github.com/visin-platform/visin/compare/v0.0.104...v0.0.105) (2026-07-04)


### Bug Fixes

* buld libraries for test step in pipeline ([bb17ad8](https://github.com/visin-platform/visin/commit/bb17ad8fca462abd8ec9a0b2f27bde0969450e5c))

### [0.0.104](https://github.com/visin-platform/visin/compare/v0.0.103...v0.0.104) (2026-07-04)


### Features

* refactor code to be reusable ([406be7d](https://github.com/visin-platform/visin/commit/406be7d8bd49615a21aa8b4f0fd21727d589db3f))

### [0.0.103](https://github.com/visin-platform/visin/compare/v0.0.102...v0.0.103) (2026-07-04)


### Features

* reduce code duplication ([ee303b0](https://github.com/visin-platform/visin/commit/ee303b08e5e6dbbcef5ec168426a4655780b5619))

### [0.0.102](https://github.com/visin-platform/visin/compare/v0.0.101...v0.0.102) (2026-07-04)


### Features

* remove dotenv ([d9cfa5d](https://github.com/visin-platform/visin/commit/d9cfa5d2a119fa179bb4e074030e6d7e03680eea))

### [0.0.101](https://github.com/visin-platform/visin/compare/v0.0.100...v0.0.101) (2026-07-04)


### Features

* create libraries with reusable functionality ([fedd93f](https://github.com/visin-platform/visin/commit/fedd93fb1966ca53704326cbc130478e2b83bd69))
* create reusable code ([ad45b34](https://github.com/visin-platform/visin/commit/ad45b34739b2cb52e5eedad20a7024899c564d8e))
* setup e2e smoke tests ([f7a4f91](https://github.com/visin-platform/visin/commit/f7a4f9133daf4cdfebe736ea9e462f70a50eb0a3))
* upgrade material design dependencies ([2d16118](https://github.com/visin-platform/visin/commit/2d16118b4fe6c93bdcb2f0bb28bd61c984e4045f))

### [0.0.100](https://github.com/visin-platform/visin/compare/v0.0.89...v0.0.100) (2026-07-03)


### Features

* add contributing ([15ac9cd](https://github.com/visin-platform/visin/commit/15ac9cde9b9a308462a84f39a87948fa579a48e6))
* add documentations ([4ffa5f8](https://github.com/visin-platform/visin/commit/4ffa5f8deb5dbc4a4c0e610c4742a26528e38dc3))
* add middleware to invalidate token endpoint ([ae39d94](https://github.com/visin-platform/visin/commit/ae39d94141d3619732e00a5fc82173638056286e))
* add rate limiting ([6af714a](https://github.com/visin-platform/visin/commit/6af714a607df780166c0dc1013a70c9794146c78))
* cleanup dependencies ([052761d](https://github.com/visin-platform/visin/commit/052761ddf5516694590ce09d34b72bd2197feaf2))
* setup linter and fix issues ([61b1e94](https://github.com/visin-platform/visin/commit/61b1e94d6a1eeb8ea3e9f09fd3799ae100f9eb9f))
* update cors rules ([6b79466](https://github.com/visin-platform/visin/commit/6b79466b2b595082bd240a71255da92c482de018))
* update package lock ([0432725](https://github.com/visin-platform/visin/commit/0432725e558f37fc3002ee8da87a79289301fa64))
* upgrade depdencies ([5291342](https://github.com/visin-platform/visin/commit/52913423646dcbc3c1efbdaf3d12373129c2c223))
* upgrade to node v26, setup unit tests ([b9b8c84](https://github.com/visin-platform/visin/commit/b9b8c8493b068f48ca000e127c9c346d6ebd2120))


### Bug Fixes

* hardcoded values ([2acee68](https://github.com/visin-platform/visin/commit/2acee68000146306ed0f34a167875958ab66283f))
* remove fallback secret key ([aad25f5](https://github.com/visin-platform/visin/commit/aad25f50d7191523c75e2016a084a5ccae827ea0))
* test pipeline ([927193e](https://github.com/visin-platform/visin/commit/927193effc2db1a9c80f98926f42cf7245838267))
* validations and types ([22f04d5](https://github.com/visin-platform/visin/commit/22f04d57fcd0b1f1cf24ab654093c885196c42c1))


### Chores

* **release:** 0.0.90 ([ae338f9](https://github.com/visin-platform/visin/commit/ae338f9577ab836f46e73ac2da6a18f3c8203316))
* **release:** 0.0.91 ([57f6fd7](https://github.com/visin-platform/visin/commit/57f6fd78270605f35d280ddbeea2df82988cabd7))
* **release:** 0.0.92 ([1cd6f7c](https://github.com/visin-platform/visin/commit/1cd6f7c17772b4f4dc9c366d41c54241cb0b9ed3))
* **release:** 0.0.93 ([52185ce](https://github.com/visin-platform/visin/commit/52185ce87588e251a455229e474650da8104f8f5))
* **release:** 0.0.94 ([2165839](https://github.com/visin-platform/visin/commit/216583992a225656960f34d78b0216ef966635bf))
* **release:** 0.0.95 ([b8eb3a1](https://github.com/visin-platform/visin/commit/b8eb3a1dc049bc27dcdffe1ab6b9adce05397104))
* **release:** 0.0.96 ([b210780](https://github.com/visin-platform/visin/commit/b210780f13df6c634fa97312f5959496d13d10c1))
* **release:** 0.0.97 ([3c2a41e](https://github.com/visin-platform/visin/commit/3c2a41e08843b6f3df44c45272e9db528a2145af))
* **release:** 0.0.98 ([1b27bda](https://github.com/visin-platform/visin/commit/1b27bda542b64c363e76492a32d46ff1f125cfc2))
* **release:** 0.0.99 ([0d89da5](https://github.com/visin-platform/visin/commit/0d89da5b5e80d2f448063ac0a31a6e4459273a31))

### [0.0.99](https://github.com/visin-platform/visin/compare/v0.0.98...v0.0.99) (2026-07-02)


### Features

* add documentations ([73e4f84](https://github.com/visin-platform/visin/commit/73e4f84ebbe32ac6c6858b01308767e494eb52ef))

### [0.0.98](https://github.com/visin-platform/visin/compare/v0.0.97...v0.0.98) (2026-07-02)


### Features

* cleanup dependencies ([e6703b2](https://github.com/visin-platform/visin/commit/e6703b2b0baa4dcd41da9565267f0afa9a73428a))

### [0.0.97](https://github.com/visin-platform/visin/compare/v0.0.96...v0.0.97) (2026-07-02)


### Features

* setup linter and fix issues ([053fb89](https://github.com/visin-platform/visin/commit/053fb89b1acfe2cbf7732675c4b7a6303f6454d3))

### [0.0.96](https://github.com/visin-platform/visin/compare/v0.0.95...v0.0.96) (2026-07-02)


### Bug Fixes

* test pipeline ([53bc264](https://github.com/visin-platform/visin/commit/53bc26432fc4ce613770d914dbb9b26395355b77))

### [0.0.95](https://github.com/visin-platform/visin/compare/v0.0.94...v0.0.95) (2026-07-02)


### Features

* upgrade to node v26, setup unit tests ([3f884dd](https://github.com/visin-platform/visin/commit/3f884dde238f4ef037185f7424c6d413eb4daca0))

### [0.0.94](https://github.com/visin-platform/visin/compare/v0.0.93...v0.0.94) (2026-06-30)


### Bug Fixes

* validations and types ([7c8f122](https://github.com/visin-platform/visin/commit/7c8f122278b4e9ff274820ef2b94bc2e315ba8bf))

### [0.0.93](https://github.com/visin-platform/visin/compare/v0.0.92...v0.0.93) (2026-06-30)


### Features

* add middleware to invalidate token endpoint ([0821de7](https://github.com/visin-platform/visin/commit/0821de77efabeac8441b22574da05ed870eea8b8))
* update package lock ([069e916](https://github.com/visin-platform/visin/commit/069e9168b64b708b5d57c1e066133058e6c8d501))
* upgrade depdencies ([635502b](https://github.com/visin-platform/visin/commit/635502bbb618f359de53a1837aaf29cbaa287e71))

### [0.0.92](https://github.com/visin-platform/visin/compare/v0.0.91...v0.0.92) (2026-06-30)


### Features

* add contributing ([b2865f7](https://github.com/visin-platform/visin/commit/b2865f7e3b172731a0eb17b5b4e3c5cfc15f1efb))
* add rate limiting ([d610e77](https://github.com/visin-platform/visin/commit/d610e772393324b6f4a337ddf8d801e2f6c5b825))


### Bug Fixes

* hardcoded values ([2d00029](https://github.com/visin-platform/visin/commit/2d000292a711448650f0e25a92b45d5ddc683481))

### [0.0.91](https://github.com/visin-platform/visin/compare/v0.0.90...v0.0.91) (2026-06-30)


### Features

* update cors rules ([1e70117](https://github.com/visin-platform/visin/commit/1e7011764dc03ea3021c664b6561eec52fa2e916))

### [0.0.90](https://github.com/visin-platform/visin/compare/v0.0.89...v0.0.90) (2026-06-30)


### Bug Fixes

* remove fallback secret key ([aad25f5](https://github.com/visin-platform/visin/commit/aad25f50d7191523c75e2016a084a5ccae827ea0))

### [0.0.89](https://github.com/visin-platform/visin/compare/v0.0.88...v0.0.89) (2026-06-30)


### Bug Fixes

* auth cookie ([b40aeca](https://github.com/visin-platform/visin/commit/b40aeca7e67245ea907bbe8e7944c2e7c63027c5))

### [0.0.88](https://github.com/visin-platform/visin/compare/v0.0.87...v0.0.88) (2026-06-11)


### Bug Fixes

* frame exports too few images ([cb8efc8](https://github.com/visin-platform/visin/commit/cb8efc82f042bdc57831f480731cb653260d6624))

### [0.0.87](https://github.com/visin-platform/visin/compare/v0.0.86...v0.0.87) (2026-06-11)


### Bug Fixes

* csv frame export ([9168c75](https://github.com/visin-platform/visin/commit/9168c75f9f935db04d4f2a574be7ea5103b3900e))

### [0.0.86](https://github.com/visin-platform/visin/compare/v0.0.85...v0.0.86) (2026-05-14)


### Bug Fixes


### [0.0.85](https://github.com/visin-platform/visin/compare/v0.0.84...v0.0.85) (2026-04-27)


### Bug Fixes

* large file download ([9dd398f](https://github.com/visin-platform/visin/commit/9dd398f5568a052d41a411606fbe5d1c3a4f0233))

### [0.0.84](https://github.com/visin-platform/visin/compare/v0.0.83...v0.0.84) (2026-04-27)


### Features

* remove minio references ([ded38d8](https://github.com/visin-platform/visin/commit/ded38d8e5fa91afdc2f9c17ea7b02b8ca4f25c0f))

### [0.0.83](https://github.com/visin-platform/visin/compare/v0.0.82...v0.0.83) (2026-04-27)


### Bug Fixes

* exclude data folder from watchers ([756cf38](https://github.com/visin-platform/visin/commit/756cf38b747671560fd8c4352490e0e96ff88a30))

### [0.0.82](https://github.com/visin-platform/visin/compare/v0.0.81...v0.0.82) (2026-04-26)


### Bug Fixes

* expose port 5002 for file service ([780aa84](https://github.com/visin-platform/visin/commit/780aa843e4ec9d6069a3ba6cdc6812eb749af1d1))

### [0.0.81](https://github.com/visin-platform/visin/compare/v0.0.80...v0.0.81) (2026-04-26)


### Bug Fixes

* file folder path ([f7c159f](https://github.com/visin-platform/visin/commit/f7c159f5b4b1d1ff6e79f09d24a486582a78e1c8))

### [0.0.80](https://github.com/visin-platform/visin/compare/v0.0.79...v0.0.80) (2026-04-26)


### Features

* add file service ([2b9a967](https://github.com/visin-platform/visin/commit/2b9a96729e35256c32e50ea85167f7c827044c0e))

### [0.0.79](https://github.com/visin-platform/visin/compare/v0.0.78...v0.0.79) (2026-03-11)


### Bug Fixes


### [0.0.78](https://github.com/visin-platform/visin/compare/v0.0.77...v0.0.78) (2026-03-11)


### Bug Fixes


### [0.0.77](https://github.com/visin-platform/visin/compare/v0.0.76...v0.0.77) (2026-03-11)


### Bug Fixes


### [0.0.76](https://github.com/visin-platform/visin/compare/v0.0.75...v0.0.76) (2026-03-11)


### Bug Fixes


### [0.0.75](https://github.com/visin-platform/visin/compare/v0.0.74...v0.0.75) (2026-03-11)


### Features


### [0.0.74](https://github.com/visin-platform/visin/compare/v0.0.73...v0.0.74) (2026-03-07)


### Bug Fixes

* use latest test and benchmark results in comparison ([e888d2d](https://github.com/visin-platform/visin/commit/e888d2d03cfa0186e9947ad65831bf78d4aa0686))

### [0.0.73](https://github.com/visin-platform/visin/compare/v0.0.72...v0.0.73) (2026-03-02)


### Features

* add export all for comparison page ([c930c1f](https://github.com/visin-platform/visin/commit/c930c1fc11347a2fee24d473ee53ff03d81c1073))

### [0.0.72](https://github.com/visin-platform/visin/compare/v0.0.71...v0.0.72) (2026-02-18)


### Bug Fixes

* various fixes for front and api communication ([7a144ab](https://github.com/visin-platform/visin/commit/7a144abcf0091a16b360fe49e709a196c674aef7))

### [0.0.71](https://github.com/visin-platform/visin/compare/v0.0.70...v0.0.71) (2026-02-17)


### Features

* add download dataset urls ([0c9a66b](https://github.com/visin-platform/visin/commit/0c9a66ba5f5c1fb46a5cb269a18338e18abf2cee))

### [0.0.70](https://github.com/visin-platform/visin/compare/v0.0.69...v0.0.70) (2026-02-17)


### Features

* remove unused code ([ce3acc0](https://github.com/visin-platform/visin/commit/ce3acc03c44d61c15593c6ed2cdeac7ab9f4ddc6))

### [0.0.69](https://github.com/visin-platform/visin/compare/v0.0.68...v0.0.69) (2026-01-31)


### Features

* set confusion matrix labels dynamically ([fb8ee3d](https://github.com/visin-platform/visin/commit/fb8ee3d6aab9f77e523aa681d2d7d011b829d0cd))

### [0.0.68](https://github.com/visin-platform/visin/compare/v0.0.67...v0.0.68) (2026-01-29)


### Features

* various bug fixes ([baafe87](https://github.com/visin-platform/visin/commit/baafe87b4844fcb0298dc98a44545356180b271f))

### [0.0.67](https://github.com/visin-platform/visin/compare/v0.0.66...v0.0.67) (2026-01-28)


### Features

* add fw iou to test results ([1c86576](https://github.com/visin-platform/visin/commit/1c865760f7c5e7153f91749103c656b15951475e))

### [0.0.66](https://github.com/visin-platform/visin/compare/v0.0.65...v0.0.66) (2026-01-26)


### Features

* add more fields to testing ([2dfaacd](https://github.com/visin-platform/visin/commit/2dfaacd7947e9bd972f4891fbc0c488c945d83b1))
* update trainings plots ([b3bba4e](https://github.com/visin-platform/visin/commit/b3bba4e79896bbcf4e376804930e7b1e2bedeb66))

### [0.0.65](https://github.com/visin-platform/visin/compare/v0.0.64...v0.0.65) (2026-01-23)


### Features

* disable registration ([69aaf42](https://github.com/visin-platform/visin/commit/69aaf4286122ba33ba1f566a52c7b4097dcbf92a))

### [0.0.64](https://github.com/visin-platform/visin/compare/v0.0.63...v0.0.64) (2026-01-19)


### Features

* add more comparisons ([6cff114](https://github.com/visin-platform/visin/commit/6cff114fcf4924596d83598b34e5a2edc4bab33e))

### [0.0.63](https://github.com/visin-platform/visin/compare/v0.0.62...v0.0.63) (2026-01-18)


### Features

* ignore type errors ([2376282](https://github.com/visin-platform/visin/commit/23762820678ea94835bb638c97ace23fd3304dad))

### [0.0.62](https://github.com/visin-platform/visin/compare/v0.0.61...v0.0.62) (2026-01-18)


### Bug Fixes

* types ([0bf69b9](https://github.com/visin-platform/visin/commit/0bf69b9563e504376272f474714e66dc501e253d))

### [0.0.61](https://github.com/visin-platform/visin/compare/v0.0.60...v0.0.61) (2026-01-18)


### Bug Fixes

* types ([1295124](https://github.com/visin-platform/visin/commit/12951246a4f0283b766c6274bc2f5f1c0f06def4))

### [0.0.60](https://github.com/visin-platform/visin/compare/v0.0.59...v0.0.60) (2026-01-18)


### Bug Fixes

* type errors ([f83911f](https://github.com/visin-platform/visin/commit/f83911f4087b9cf3b001524d1cac990eb7fb1ee2))

### [0.0.59](https://github.com/visin-platform/visin/compare/v0.0.58...v0.0.59) (2026-01-18)


### Features

* add number formating ([436f26f](https://github.com/visin-platform/visin/commit/436f26fb6de6a4cfe96ecc4fd5198c88c17664af))

### [0.0.58](https://github.com/visin-platform/visin/compare/v0.0.57...v0.0.58) (2026-01-18)


### Bug Fixes

* params type ([9450be1](https://github.com/visin-platform/visin/commit/9450be1be0702a1d3d2b6f255f0fbdd7a6aaab56))

### [0.0.57](https://github.com/visin-platform/visin/compare/v0.0.56...v0.0.57) (2026-01-18)


### Features

* add edit and delete to comparison page ([a91b987](https://github.com/visin-platform/visin/commit/a91b987a9f7270f7f7cec5d7c6158325ce9c20e6))

### [0.0.56](https://github.com/visin-platform/visin/compare/v0.0.55...v0.0.56) (2026-01-18)


### Features

* various UI improvements ([193fac6](https://github.com/visin-platform/visin/commit/193fac68e794c46ed2c15efbaa6ecf51742c33ab))

### [0.0.55](https://github.com/visin-platform/visin/compare/v0.0.54...v0.0.55) (2026-01-17)


### Features

* mobile improvements ([0a7197b](https://github.com/visin-platform/visin/commit/0a7197bddc05b5e352c3835d357a77c1de59dd58))

### [0.0.54](https://github.com/visin-platform/visin/compare/v0.0.53...v0.0.54) (2026-01-17)


### Features

* add scrollable tabs for mobile ([e65e79b](https://github.com/visin-platform/visin/commit/e65e79b78403f276551431936db1be22a3cd2b48))

### [0.0.53](https://github.com/visin-platform/visin/compare/v0.0.52...v0.0.53) (2026-01-08)


### Features

* add sorting to comparison tables ([2180d20](https://github.com/visin-platform/visin/commit/2180d20de305347dd720b7aeb0bd0a2da96cc0ba))

### [0.0.52](https://github.com/visin-platform/visin/compare/v0.0.51...v0.0.52) (2026-01-08)


### Features

* delete comparison when training is deleted ([2543f0d](https://github.com/visin-platform/visin/commit/2543f0dbb6865bdb743e04a0e34b64b62ce668bb))

### [0.0.51](https://github.com/visin-platform/visin/compare/v0.0.50...v0.0.51) (2026-01-05)


### Features

* add more comparisons ([57683e8](https://github.com/visin-platform/visin/commit/57683e81ae45cd20acf0efb76c46eff296ef80f5))

### [0.0.50](https://github.com/visin-platform/visin/compare/v0.0.49...v0.0.50) (2026-01-05)


### Features

* add more test result comparisons ([e84ab7a](https://github.com/visin-platform/visin/commit/e84ab7a871064e1ccb5c1bdb885f06c61ec5d754))

### [0.0.49](https://github.com/visin-platform/visin/compare/v0.0.48...v0.0.49) (2026-01-04)


### Features

* update benchmark comparison page ([91070e2](https://github.com/visin-platform/visin/commit/91070e2fca988c595af6eb2bbf7c4600794083bd))

### [0.0.48](https://github.com/visin-platform/visin/compare/v0.0.47...v0.0.48) (2026-01-04)


### Features

* refactor components to be smaller ([c5d8395](https://github.com/visin-platform/visin/commit/c5d8395bd40860e109e2e7c194b7bb859bffd890))

### [0.0.47](https://github.com/visin-platform/visin/compare/v0.0.46...v0.0.47) (2026-01-04)


### Features

* make one training comparison ([6bfb03a](https://github.com/visin-platform/visin/commit/6bfb03a1a6267c7843ea08ce4debbab0322b1c1a))

### [0.0.46](https://github.com/visin-platform/visin/compare/v0.0.45...v0.0.46) (2026-01-04)


### Features

* add mean and std to test results ([daafda7](https://github.com/visin-platform/visin/commit/daafda7b16721153756cc51f586ca22067895db5))
* make best test result bold in latex ([24f42db](https://github.com/visin-platform/visin/commit/24f42dbac9650056fbb846c5c4e9b15a5d152bbc))

### [0.0.45](https://github.com/visin-platform/visin/compare/v0.0.44...v0.0.45) (2026-01-03)


### Features

* update latex export formats ([36f9e87](https://github.com/visin-platform/visin/commit/36f9e879ca64dcded8b01a0472b4b1c4d80e5e7b))

### [0.0.44](https://github.com/visin-platform/visin/compare/v0.0.43...v0.0.44) (2026-01-03)


### Features

* add benchmark comparison pages ([574c2ab](https://github.com/visin-platform/visin/commit/574c2abf8551fa34e3a9f231fee4a8a886b14adf))

### [0.0.43](https://github.com/visin-platform/visin/compare/v0.0.42...v0.0.43) (2026-01-03)


### Features

* reduce top padding ([62ad26a](https://github.com/visin-platform/visin/commit/62ad26a4bce8d05fcf0cb19bf007550ebabca6c2))

### [0.0.42](https://github.com/visin-platform/visin/compare/v0.0.41...v0.0.42) (2025-12-31)


### Features

* increase image view size ([cbeb548](https://github.com/visin-platform/visin/commit/cbeb548dc2fc682a7224d3cd8806d47c0c8aca99))

### [0.0.41](https://github.com/visin-platform/visin/compare/v0.0.40...v0.0.41) (2025-12-31)


### Bug Fixes

*  set correct max epoch ([a1e2eed](https://github.com/visin-platform/visin/commit/a1e2eed429213f89aa74f8a64442496c9a7554bd))

### [0.0.40](https://github.com/visin-platform/visin/compare/v0.0.39...v0.0.40) (2025-12-23)


### Features

* update landing page ([30ae118](https://github.com/visin-platform/visin/commit/30ae1188b5b2df6c50866a6c5ef78af47ab7b223))

### [0.0.39](https://github.com/visin-platform/visin/compare/v0.0.38...v0.0.39) (2025-12-23)


### Features

* major refactoring codebase into smaller components ([598123a](https://github.com/visin-platform/visin/commit/598123aad227841ab4622f046f3e8f14522cb091))

### [0.0.38](https://github.com/visin-platform/visin/compare/v0.0.37...v0.0.38) (2025-12-18)


### Bug Fixes

* configuration error ([49f6d2d](https://github.com/visin-platform/visin/commit/49f6d2d302183090bf6072b0a7ed4f6f565eaee7))

### [0.0.37](https://github.com/visin-platform/visin/compare/v0.0.36...v0.0.37) (2025-12-18)


### Bug Fixes

* add ACCOUNT_FRONT_URL to vision front build ([99a2792](https://github.com/visin-platform/visin/commit/99a279288ce84676559c2adc3cc8523ac1a92d04))

### [0.0.36](https://github.com/visin-platform/visin/compare/v0.0.35...v0.0.36) (2025-12-18)


### Features

* add account front ([c006608](https://github.com/visin-platform/visin/commit/c0066085e7f31b12c9949742fd2ae7f7a7f2a8b6))

### [0.0.35](https://github.com/visin-platform/visin/compare/v0.0.34...v0.0.35) (2025-12-15)


### Features

* remove overview from public trainings page ([0e821b4](https://github.com/visin-platform/visin/commit/0e821b42b8b12fc2962cd1a12ccef32500d42fbb))

### [0.0.34](https://github.com/visin-platform/visin/compare/v0.0.33...v0.0.34) (2025-12-15)


### Bug Fixes

* various front bugs ([96d2229](https://github.com/visin-platform/visin/commit/96d22299ee8e74904762a67b8ab0c237ad567cc0))

### [0.0.33](https://github.com/visin-platform/visin/compare/v0.0.32...v0.0.33) (2025-12-12)


### Bug Fixes

* contact form ([5b9395d](https://github.com/visin-platform/visin/commit/5b9395dd72edfe2298fd9cd6b918ceb8191287ac))

### [0.0.32](https://github.com/visin-platform/visin/compare/v0.0.31...v0.0.32) (2025-12-12)


### Features

* add licence ([5979ddd](https://github.com/visin-platform/visin/commit/5979ddd9a539d830de4e46ac04a60d70ddaefd06))

### [0.0.31](https://github.com/visin-platform/visin/compare/v0.0.30...v0.0.31) (2025-12-12)


### Features

* improve landing page ([3b16f88](https://github.com/visin-platform/visin/commit/3b16f889820a8e361ab0621590611f8083eb5180))

### 0.0.30 (2025-12-12)


### Features

* add auth to trainings ([6745a6f](https://github.com/visin-platform/visin/commit/6745a6f71d5fef8c897321a5f40d9c9c66132042))
* add contact form ([9278a01](https://github.com/visin-platform/visin/commit/9278a01abba863813cdc52c7c14cdcbbbdc9fd6b))
* add mongodb infra ([b50efb1](https://github.com/visin-platform/visin/commit/b50efb1ed97264e716ab025de1618a8069a23e4f))
* add project slug option ([a08b21c](https://github.com/visin-platform/visin/commit/a08b21cb7a5d09d8ddc56926032576e43da0919d))
* add projects ([9e70df8](https://github.com/visin-platform/visin/commit/9e70df88cde41cdec1c495a013875e9cae3fc548))
* Add public landing page ([346da9a](https://github.com/visin-platform/visin/commit/346da9abfb909813dc51397afb67a4a4ffea43d1))
* Initialize application ([37fc098](https://github.com/visin-platform/visin/commit/37fc098222915bffc66b53338ed20b1e40ba4828))
* Rename public front to landing front app ([63f32f6](https://github.com/visin-platform/visin/commit/63f32f683f26a6cd618d1b087e7895947e406341))
* Rework design for trainings and details ([911ae9c](https://github.com/visin-platform/visin/commit/911ae9c57cd5fa6655ac088a006d6df8774ec26c))
* rework design of vision front ([276f8c5](https://github.com/visin-platform/visin/commit/276f8c576523ccc50cf32bb81697161935ec8b7c))
* rework project details dashboard ([f05b22e](https://github.com/visin-platform/visin/commit/f05b22eb24ac702ee6f45fc27e8db70b8d30f782))
* Setup auth front and service ([d5bd6b2](https://github.com/visin-platform/visin/commit/d5bd6b20ef31fcf409d8b411935d32384102c7b3))
* Setup google auth for visin domain ([7ab6908](https://github.com/visin-platform/visin/commit/7ab6908391fdf1af014ac05a4fa7caffb7547dc5))
* update docs ([5938b5d](https://github.com/visin-platform/visin/commit/5938b5d54b89a8e881a1b80ececd4b0ed771bfc1))


### Bug Fixes

*  vision front build ([0406ed7](https://github.com/visin-platform/visin/commit/0406ed7518e7395e359ca36f93dae5da072eee8b))
* add missing variables to vision front ([c7379d9](https://github.com/visin-platform/visin/commit/c7379d9a4a47e1fc3233eda86fbcc2a2551f4a72))
* get projectid from api token ([e024c28](https://github.com/visin-platform/visin/commit/e024c280732fb96daa8da31f342452213a5e91a3))
* project dashboard stats ([ef158ed](https://github.com/visin-platform/visin/commit/ef158edbe87e1b1a3c8da1a3aecb3e5fe291b1e9))
* set cookie domain for auth service ([a8111c6](https://github.com/visin-platform/visin/commit/a8111c683d9b48c706b81f2521b6323d76f5ab57))
* set correct external network ([12219ba](https://github.com/visin-platform/visin/commit/12219ba9b821e7f228f77b9cd6b7e52e9b5b57a8))
* set GOOGLE_CLIENT_ID as variable ([10e4939](https://github.com/visin-platform/visin/commit/10e493904ac1fd3c037db01e68e60d12ecc813a2))
* set projectid for web users ([845a568](https://github.com/visin-platform/visin/commit/845a5686c94a81882aa16ae787717cf8a76e0c96))
* training details page ([ffd362f](https://github.com/visin-platform/visin/commit/ffd362f7df353cc31d7041fda87d158f45b32a43))


### Chores

* **release:** 0.0.10 ([b7fd4da](https://github.com/visin-platform/visin/commit/b7fd4dab1a0df9760cb6a6f47932e99019aac10d))
* **release:** 0.0.11 ([c4ff8e3](https://github.com/visin-platform/visin/commit/c4ff8e3cc4ed9bb672b791fef2fdb64cf3855e70))
* **release:** 0.0.12 ([4fe1aa5](https://github.com/visin-platform/visin/commit/4fe1aa55221b4b3e6bfe5c7e5104450a1cbc6144))
* **release:** 0.0.13 ([c6dd202](https://github.com/visin-platform/visin/commit/c6dd2023575a0adee061ec508470f096328c57b5))
* **release:** 0.0.14 ([c89bd15](https://github.com/visin-platform/visin/commit/c89bd152400bf2c5ab78102f47bfddfa643e0e29))
* **release:** 0.0.15 ([69295fa](https://github.com/visin-platform/visin/commit/69295fa88c14b8e3435153f6197417021b9344b7))
* **release:** 0.0.16 ([80b1601](https://github.com/visin-platform/visin/commit/80b16011d0f986cc27974095c0c5dc1306cb4775))
* **release:** 0.0.17 ([d1f4807](https://github.com/visin-platform/visin/commit/d1f4807a006cd3487c3effc94d7a17b815d4295d))
* **release:** 0.0.18 ([9f19316](https://github.com/visin-platform/visin/commit/9f1931633413883519c3822458f48277dd154b6b))
* **release:** 0.0.19 ([28b0576](https://github.com/visin-platform/visin/commit/28b05762358067c83ab4e8a67106df32b5983ddb))
* **release:** 0.0.2 ([d11def3](https://github.com/visin-platform/visin/commit/d11def34d61ba1f2b77d94522c2efe3530ee3d04))
* **release:** 0.0.20 ([910b725](https://github.com/visin-platform/visin/commit/910b725e71c73b0906683d7950b0c98196ddac3f))
* **release:** 0.0.21 ([a940886](https://github.com/visin-platform/visin/commit/a9408861de7bf1a7b85027b002eb61ee16066fcb))
* **release:** 0.0.22 ([ce5501a](https://github.com/visin-platform/visin/commit/ce5501ae7f61b397ad2b3d493184f138582ad946))
* **release:** 0.0.23 ([6d2b9b5](https://github.com/visin-platform/visin/commit/6d2b9b5c94e2f10139b60965f4291d6f13668741))
* **release:** 0.0.24 ([88b2cc5](https://github.com/visin-platform/visin/commit/88b2cc5ec83530e793f852959af6273e785ca51f))
* **release:** 0.0.25 ([552e571](https://github.com/visin-platform/visin/commit/552e57177f9a9de75eb195b72a6e8bdf84db8388))
* **release:** 0.0.26 ([a6c9b40](https://github.com/visin-platform/visin/commit/a6c9b40beca9ac31998b5f8313b59f9a06432d88))
* **release:** 0.0.27 ([48316ae](https://github.com/visin-platform/visin/commit/48316aed856700b561982c4ed15ffc939aecbf8c))
* **release:** 0.0.28 ([b0f7916](https://github.com/visin-platform/visin/commit/b0f7916f311f482ebf73ab210b8a5560dd09d7a1))
* **release:** 0.0.29 ([bbfef13](https://github.com/visin-platform/visin/commit/bbfef134089ced11cd991072a504fe3196d2bbe9))
* **release:** 0.0.3 ([dd12ef0](https://github.com/visin-platform/visin/commit/dd12ef0f1a1b94f21c55aa869ed3115c50817007))
* **release:** 0.0.4 ([dfdf2b2](https://github.com/visin-platform/visin/commit/dfdf2b2da55188696d4467c1d9b3844f700b0587))
* **release:** 0.0.5 ([ac63bc3](https://github.com/visin-platform/visin/commit/ac63bc3f685f22840861c2cbe4559e3893fd30a2))
* **release:** 0.0.6 ([94238d0](https://github.com/visin-platform/visin/commit/94238d0744cb1baedfb6e9ad499c4f46b19ae750))
* **release:** 0.0.7 ([8c4474f](https://github.com/visin-platform/visin/commit/8c4474f5a1453cdcd2bc285e69895b646d462fd6))
* **release:** 0.0.8 ([c3d0d39](https://github.com/visin-platform/visin/commit/c3d0d3926dd82be253a2997e897aa69f98cb0a39))
* **release:** 0.0.9 ([2d5c8f7](https://github.com/visin-platform/visin/commit/2d5c8f7fab1ff44e81cd3788454a8713808a4c0d))

### [0.0.29](https://github.com/av-research/visin/compare/v0.0.28...v0.0.29) (2025-12-12)


### Bug Fixes

* project dashboard stats ([ef158ed](https://github.com/av-research/visin/commit/ef158edbe87e1b1a3c8da1a3aecb3e5fe291b1e9))

### [0.0.28](https://github.com/av-research/visin/compare/v0.0.27...v0.0.28) (2025-12-12)


### Features

* add project slug option ([a08b21c](https://github.com/av-research/visin/commit/a08b21cb7a5d09d8ddc56926032576e43da0919d))

### [0.0.27](https://github.com/av-research/visin/compare/v0.0.26...v0.0.27) (2025-12-11)


### Features

* rework project details dashboard ([f05b22e](https://github.com/av-research/visin/commit/f05b22eb24ac702ee6f45fc27e8db70b8d30f782))

### [0.0.26](https://github.com/av-research/visin/compare/v0.0.25...v0.0.26) (2025-12-10)


### Bug Fixes

* set projectid for web users ([845a568](https://github.com/av-research/visin/commit/845a5686c94a81882aa16ae787717cf8a76e0c96))

### [0.0.25](https://github.com/av-research/visin/compare/v0.0.24...v0.0.25) (2025-12-10)


### Bug Fixes

* get projectid from api token ([e024c28](https://github.com/av-research/visin/commit/e024c280732fb96daa8da31f342452213a5e91a3))

### [0.0.24](https://github.com/av-research/visin/compare/v0.0.23...v0.0.24) (2025-12-10)


### Features

* update docs ([5938b5d](https://github.com/av-research/visin/commit/5938b5d54b89a8e881a1b80ececd4b0ed771bfc1))

### [0.0.23](https://github.com/av-research/visin/compare/v0.0.22...v0.0.23) (2025-12-08)


### Features

* rework design of vision front ([276f8c5](https://github.com/av-research/visin/commit/276f8c576523ccc50cf32bb81697161935ec8b7c))

### [0.0.22](https://github.com/av-research/visin/compare/v0.0.21...v0.0.22) (2025-12-04)


### Bug Fixes

*  vision front build ([0406ed7](https://github.com/av-research/visin/commit/0406ed7518e7395e359ca36f93dae5da072eee8b))

### [0.0.21](https://github.com/av-research/visin/compare/v0.0.20...v0.0.21) (2025-12-04)


### Features

* add auth to trainings ([6745a6f](https://github.com/av-research/visin/commit/6745a6f71d5fef8c897321a5f40d9c9c66132042))

### [0.0.20](https://github.com/av-research/visin/compare/v0.0.19...v0.0.20) (2025-12-04)


### Bug Fixes

* training details page ([ffd362f](https://github.com/av-research/visin/commit/ffd362f7df353cc31d7041fda87d158f45b32a43))

### [0.0.19](https://github.com/av-research/visin/compare/v0.0.18...v0.0.19) (2025-12-04)


### Features

* add projects ([9e70df8](https://github.com/av-research/visin/commit/9e70df88cde41cdec1c495a013875e9cae3fc548))

### [0.0.18](https://github.com/av-research/visin/compare/v0.0.17...v0.0.18) (2025-12-01)


### Bug Fixes


### [0.0.17](https://github.com/av-research/visin/compare/v0.0.16...v0.0.17) (2025-12-01)


### Features

* add mongodb infra ([b50efb1](https://github.com/av-research/visin/commit/b50efb1ed97264e716ab025de1618a8069a23e4f))

### [0.0.16](https://github.com/av-research/visin/compare/v0.0.15...v0.0.16) (2025-12-01)


### Bug Fixes

* set cookie domain for auth service ([a8111c6](https://github.com/av-research/visin/commit/a8111c683d9b48c706b81f2521b6323d76f5ab57))

### [0.0.15](https://github.com/av-research/visin/compare/v0.0.14...v0.0.15) (2025-12-01)


### Bug Fixes

* set GOOGLE_CLIENT_ID as variable ([10e4939](https://github.com/av-research/visin/commit/10e493904ac1fd3c037db01e68e60d12ecc813a2))

### [0.0.14](https://github.com/av-research/visin/compare/v0.0.13...v0.0.14) (2025-12-01)


### Bug Fixes

* add missing variables to vision front ([c7379d9](https://github.com/av-research/visin/commit/c7379d9a4a47e1fc3233eda86fbcc2a2551f4a72))

### [0.0.13](https://github.com/av-research/visin/compare/v0.0.12...v0.0.13) (2025-12-01)


### Bug Fixes

* set correct external network ([12219ba](https://github.com/av-research/visin/commit/12219ba9b821e7f228f77b9cd6b7e52e9b5b57a8))

### [0.0.12](https://github.com/av-research/visin/compare/v0.0.11...v0.0.12) (2025-12-01)


### Features

* Setup google auth for visin domain ([7ab6908](https://github.com/av-research/visin/commit/7ab6908391fdf1af014ac05a4fa7caffb7547dc5))

### [0.0.11](https://github.com/av-research/visin/compare/v0.0.10...v0.0.11) (2025-11-30)


### Features

* Setup auth front and service ([d5bd6b2](https://github.com/av-research/visin/commit/d5bd6b20ef31fcf409d8b411935d32384102c7b3))

### [0.0.10](https://github.com/av-research/visin/compare/v0.0.9...v0.0.10) (2025-11-29)

### [0.0.9](https://github.com/av-research/visin/compare/v0.0.8...v0.0.9) (2025-11-29)


### Features

* Rework design for trainings and details ([911ae9c](https://github.com/av-research/visin/commit/911ae9c57cd5fa6655ac088a006d6df8774ec26c))

### [0.0.8](https://github.com/av-research/visin/compare/v0.0.7...v0.0.8) (2025-11-29)


### Features

* Rename public front to landing front app ([63f32f6](https://github.com/av-research/visin/commit/63f32f683f26a6cd618d1b087e7895947e406341))

### [0.0.7](https://github.com/av-research/visin/compare/v0.0.6...v0.0.7) (2025-11-29)


### Features


### [0.0.6](https://github.com/av-research/visin/compare/v0.0.5...v0.0.6) (2025-11-29)


### Features

* Add public landing page ([346da9a](https://github.com/av-research/visin/commit/346da9abfb909813dc51397afb67a4a4ffea43d1))

### [0.0.5](https://github.com/av-research/visin/compare/v0.0.4...v0.0.5) (2025-11-29)


### Features


### [0.0.4](https://github.com/av-research/visin/compare/v0.0.3...v0.0.4) (2025-11-29)


### Bug Fixes


### [0.0.3](https://github.com/av-research/visin/compare/v0.0.2...v0.0.3) (2025-11-29)


### Bug Fixes


### 0.0.2 (2025-11-29)


### Features

* Initialize application ([37fc098](https://github.com/av-research/visin/commit/37fc098222915bffc66b53338ed20b1e40ba4828))
