#### 0.11.2 (2026-12-25)

- **Fixes:**
  * Fixes a denial of service (ReDoS, CWE-1333, [GHSA-pp5g-pcfx-qrrj](https://github.com/WhichBrowser/Parser-JavaScript/security/advisories/GHSA-pp5g-pcfx-qrrj)): a crafted useragent string of less than 1,024 characters could block the parser, and the Node.js process with it, for more than 30 seconds. The expressions for DoCoMo FOMA devices, Windows Phone desktop mode, Tizen, HbbTV, SmartTV, Hybridcast and DTVNetBrowser no longer backtrack excessively. The detection results do not change. The FOMA expression was reported by F1Security Team HLML (@HLMLSAMDO)

#### 0.11.1 (2026-12-17)

- **Fixes:**
  * A browser that Client Hints rename, such as Brave, keeps the Chrome `browser.family` the useragent string gives, like Edge, Opera and Vivaldi. With it the frozen macOS 10.15.7 of Chromium is hidden for these browsers too when `Sec-CH-UA-Platform-Version` is not sent: Brave on a Mac is reported as `macOS`, not `macOS Catalina 10.15`

#### 0.11.0 (2026-12-17)

- **Features:**
  * Reads the User-Agent Client Hints headers that Chromium based browsers send (`Sec-CH-UA`, `Sec-CH-UA-Full-Version-List`, `Sec-CH-UA-Platform` and `Sec-CH-UA-Platform-Version`, and the deprecated `Sec-CH-UA-Full-Version` when the full version list is missing), mirroring WhichBrowser/Parser-PHP#709. A brand in `Sec-CH-UA` names Brave, Opera, Opera GX, Vivaldi, Yandex Browser, Whale Browser, Samsung Internet and DuckDuckGo when their useragent string looks like Chrome or Edge, and `Microsoft Edge WebView2` and `Android WebView` report the embedded runtime. The hints only refine a result the useragent string already identifies as Chromium, and never override a value it states, except the ones Chromium freezes: the full browser version, Windows 10 or 11, the macOS version and the Android version
  * `Sec-CH-UA-Model` gives the Android device model that the reduced useragent string replaces with `K`, mirroring WhichBrowser/Parser-PHP#710. The model goes through the device database like a model in the useragent string, and a model the useragent string names wins. `Sec-CH-UA-Form-Factors` maps to the existing device types (`XR` to `headset`, `EInk` to `ereader`, `Watch`, `Automotive` to `car`, `Tablet`, `Mobile`, `Desktop`) and replaces only a desktop or missing type. It changes the type and keeps the manufacturer and model, except the Samsung DeX that Samsung Internet guesses from its desktop-class useragent string, so Galaxy XR is a headset and not a Samsung DeX
  * `os.architecture` (`x86`, `x86_64`, `arm` or `arm64`) comes from `Sec-CH-UA-Arch`, `Sec-CH-UA-Bitness` and `Sec-CH-UA-WoW64`, mirroring WhichBrowser/Parser-PHP#712. It is set only from the hints, since Chromium reports `Win64; x64` on every Windows computer, and only when `Sec-CH-UA-Platform` names the same operating system as the useragent string (every value MDN documents, with `Chromium OS` as Chrome OS, except `Unknown`). `Sec-CH-UA-WoW64: ?1` with `x86` is a 32-bit browser on 64-bit Windows and gives `x86_64`, with or without `Sec-CH-UA-Bitness`. `Sec-CH-UA-Arch` is read in any case, and a list of Android ABIs such as `[arm64-v8a, armeabi-v7a, armeabi]` gives the architecture of its first entry. `toObject()` includes it only when it is set, and the readable string does not

- **Changes in output:**
  * Windows NT 10.0 is reported as Windows 10/11 (`os.version.alias` `10/11`) for Chromium 94 and later and Gecko 93 and later, the versions current when Windows 11 came out in October 2021, with or without Client Hints. Code that checks for the alias `10` or the text `Windows 10` no longer matches these browsers; `os.version.value` stays `10.0`. Older versions stay Windows 10: they also run on Windows 11 when never updated, but most of them run on Windows 10. `Sec-CH-UA-Platform-Version` gives `10` or `11`, and keeps `10` when it reports Windows 7, 8 or 8.1

- **Fixes:**
  * A Dalvik user agent with `Android;` and no version number takes its Android version from the build ID, as in PHP

- **Database:**
  * Adds 18,307 Android models from Google Play's [supported devices list](https://storage.googleapis.com/play_public/supported_devices.csv), mirroring WhichBrowser/Parser-PHP#713: `SM-S931U` is a Samsung Galaxy S25 and `Pixel 9` a Google Pixel 9, with tablets, televisions, TV boxes and watches typed as such. Models that `Sec-CH-UA-Model` sends resolve through the same list
  * Adds the 375 build IDs of Android 9 to Android 17 from the [AOSP build numbers](https://source.android.com/docs/setup/reference/build-numbers), mirroring WhichBrowser/Parser-PHP#714
  * Adds 57 iPhone, iPad and iPod touch identifiers from [AppleDB](https://appledb.dev), up to the iPhone 18 line, mirroring WhichBrowser/Parser-PHP#715

#### 0.10.0 (2026-12-11)

- **Features:**
  * Bots run by AI services carry a `device.subtype` that says what they do: `ai-crawler` (collects training data: GPTBot, ClaudeBot, Meta-ExternalAgent, MistralAI-Training, Amazonbot), `ai-search` (indexes for AI search and answers: OAI-SearchBot, Claude-SearchBot, PerplexityBot, MistralAI-Index, Meta-WebIndexer, Amzn-SearchBot, DuckAssistBot, Google-CloudVertexBot) or `ai-assistant` (fetches a page on a user's request: ChatGPT-User, Claude-User, Perplexity-User, MistralAI-User, Meta-ExternalFetcher, Amzn-User, Google-Agent, Google-NotebookLM, Google-GeminiNotebook). `device.type` stays `bot`, and `isType('bot:ai-crawler')` matches one kind
  * Names more bots: Cron-job.org, Google Cloud Monitoring uptime checks, Uptime.com, ZoomInfo, FullStory, DomainTools SurveyBot, Researchscan, Grapeshot, OpenLinkProfiler, Komodia, Bugsnag, Masscan, aiHit and Nagios `check_http`
  * `update-applications` converts the `DeviceSubType` constants of the PHP bot list

- **Fixes:**
  * Android devices whose model name contains `iPad`, such as the Chuwi HiPad tablets, are no longer reported as Apple devices: the iOS check only matches `iPhone`, `iPad` and `iPod` when they aren't preceded by a letter, digit or underscore
  * The iOS 26+ version is taken only from Safari's `Version/x Mobile/y Safari/` sequence, so a `Version/` token elsewhere in the user agent no longer sets the iOS version
  * Apple Watch user agents are reported as `watchOS` on an Apple Watch (`device.type` `watch`). Their WebKit form says `like Mac OS X` and was reported as a Mac
  * Internet Explorer 11 is detected when a toolbar adds a token in parentheses before `rv:` (GMX, Web.de) or tokens after it (`BR-Safe-Browsing`)

- **Database:**
  * Adds the Chuwi HiPad Max, HiPad X and HiPad Plus tablets
  * Adds the TikTok and TikTok Lite in-app browsers (`musical_ly_`, `trill_` and `AppName/ultralite` tokens). TikTok is also detected, without a version, when an Android user agent carries only its build number token
  * Adds the Gmail image proxy (`GoogleImageProxy`) as a bot
  * Adds the Snapchat in-app browser and the Microsoft Outlook app for iOS, reported on an Apple iPhone or iPad running iOS

#### 0.9.0 (2026-12-11)

- **Rewritten in TypeScript.** `src/` is now real, compiled TypeScript instead of plain JavaScript. `require('which-browser')`/`import` keep working identically for JS and TS consumers alike, and `engines` (`>=6.0.0`) is unchanged.
  * `main`/`types` now point at `dist/Parser.js`/`dist/Parser.d.ts`, generated from the real source at publish time, replacing the hand-maintained `which-browser.d.ts` (which had drifted out of sync: missing `toObject()`, `analyse()`, `isDevice()`, the static `Parser.SIMPLE_CACHE`, and `cached`).
  * The published package now uses a `"files"` allowlist (`dist`, `CHANGELOG.md`) instead of `.npmignore`'s denylist. `src/`, `test/`, and `bin/` no longer ship.
  * The sources compile with every strict-family compiler flag except `strictPropertyInitialization`, `strictNullChecks` included, so the generated `.d.ts` types state where a value can be `null` or `undefined`.
  * No behavior changes are intended by the rewrite itself; every fix the type checker surfaced along the way (a couple of dead/tautological conditions, a value assigned with the wrong type, a couple of missing model fields, missing null guards) was verified against the existing test suite and, where relevant, cross-checked against the PHP reference implementation this project stays in sync with.

- **Features:**
  * iPads on version 13 and later are reported with the OS alias `iPadOS`, so the readable output says `running iPadOS 26.0`. `os.name` stays `iOS`, so code checking it is unaffected, the same way the existing `iPhone OS` and `macOS` aliases behave. iPads sending Safari's default desktop Mac user agent are identical to a Mac and are still reported as macOS

- **Fixes:**
  * Parsing with `cache: Parser.SIMPLE_CACHE` no longer keeps the Node.js process alive: the cache cleaner's interval timer is now `unref()`'d, so scripts exit once their work is done
  * `Version.is()`, and with it `isBrowser()`, `isOs()` and `isEngine()`, compares every part both versions have, like the PHP version. It used to stop at major.minor, so `10.7.4` was not `> 10.7.3`

- **Database:**
  * Added Chrome stable versions 154 to 160 (desktop) and 153 to 160 (mobile)
  * Adds Darwin-to-macOS/iOS version mapping for Darwin 27 (macOS 27 / iOS 27). Apple skipped Darwin 26
  * Adds macOS nickname `Golden Gate` (27)

- **Operations:**
  * `npm audit` reports no vulnerabilities, devDependencies included (the published package has zero runtime dependencies, so none of this affects consumers): picks up the Dependabot bumps of `handlebars`, `cross-spawn` and `brace-expansion`, takes the non-breaking updates of `eslint` and `typescript-eslint`, replaces the unmaintained `yamljs` test dependency with `yaml`, and overrides `glob`/`minimatch` inside `nyc`'s subtree, since no `nyc` release depends on fixed versions yet

#### 0.8.0 (2026-08-27)

- Sync WhichBrowser/Parser-JavaScript to [WhichBrowser/Parser-PHP@581d614](https://github.com/WhichBrowser/Parser-PHP/commit/581d614d686bfbec3529ad60562a5213ac5d8d72) [[diff](https://github.com/WhichBrowser/Parser-PHP/compare/1044880bc792dbce5948fbff22ae731c43c280d9...581d614d686bfbec3529ad60562a5213ac5d8d72)]

- **Fixes:**
  * Hide the macOS version when it is reported as the fingerprinting-mitigation frozen value (`10.15.7` for Chrome/Safari, `10.15` for Firefox)
  * Recognize macOS versions starting with `2x` (e.g. macOS 26 Tahoe) — the OS X version regex previously only matched `1x` (10 to 19)
  * Recover the real iOS version from Safari's `Version/` token when iOS 26+ freezes the reported OS version at `18.x`/`19.x`
  * `update-chrome` pulled its data from `omahaproxy.appspot.com`, which has been shut down for years and returned 404, so it silently updated nothing. Chrome versions released after 118 (Nov 2023) had no matching entry in the stable-channel database and were consequently misidentified as `Chrome Dev`. Switched to the Chromium Dash release API

- **Database:**
  * Adds macOS nicknames `Ventura` (13), `Sonoma` (14), `Sequoia` (15) and `Tahoe` (26)
  * Adds Darwin-to-macOS/iOS version mapping up to Darwin 25 (macOS 26 Tahoe / iOS 26)
  * Added Chrome stable versions 119 to 153 (desktop) and 119 to 152 (mobile). Firefox and Edge were checked too — both parse the browser version directly from the UA string with no version lookup table, so current releases (Firefox 141, Edge 140) were already detected correctly
  * Routine refresh of the applications, models, indices, profiles and regexes databases

- **Operations:**
  * Removed the deprecated `request` package (unmaintained, several vulnerabilities with no fix available) from the `bin/update-*` scripts in favor of the native `fetch`. This also resolved every other outstanding Dependabot alert (`js-yaml`, `handlebars`, `minimatch`, `picomatch`, `path-to-regexp`, `uuid`) by bumping `nyc`, and picking up newer transitive dependencies for `eslint`, `lint-staged` and `sinon` — none of this affects the published package, which has zero runtime dependencies
  * The `bin/update-*` scripts used to swallow fetch failures silently (this is exactly how the dead `omahaproxy` endpoint above went unnoticed for years); they now log the error and exit with a non-zero status code
  * Every devDependency bumped to latest: `eslint` 8→10, `husky` 8→9, `lint-staged` 15→17, `sinon` 17→22, `@hapi/lab` 25→26, `prettier`, `eslint-plugin-prettier`, `eslint-config-prettier`
  * Migrated `.eslintrc.json` to flat config (`eslint.config.js`), required by ESLint 9+. Replaced `eslint-config-google` — archived by Google in 2025, last released in 2019, and no longer loadable at all under ESLint 10 since it still references core rules (`valid-jsdoc`, `require-jsdoc`) that were removed — with the ~20 rules it contributed that weren't already superseded by Prettier, declared directly so the project no longer depends on an abandoned package
  * `husky` 9 dropped the `.husky/_/husky.sh` boilerplate hooks used to source; updated `.husky/pre-commit` accordingly
  * `nyc` 18 and `lint-staged` 17 require Node 20+/22+ to run; updated the CI matrix from Node 16-20 (all EOL except the tail of 20.x) to the currently maintained LTS lines (20.x, 22.x, 24.x), and bumped `actions/checkout`/`actions/setup-node` to v4
  * `update-all` now runs `prettier`/`eslint --fix` on `data/` right after regenerating it (new `format-data` script), so the generated files are committed in their final formatted form instead of relying on the pre-commit hook to reformat them after the fact

#### 0.7.1 (2023-11-01)

- **Database:** Added Chrome 101 to 118.

#### 0.7.0 (2022-04-21)

- Sync WhichBrowser/Parser-JavaScript to [WhichBrowser/Parser-PHP@1044880](https://github.com/WhichBrowser/Parser-PHP/commit/1044880bc792dbce5948fbff22ae731c43c280d9)

- Supports [Chrome UA reduction](https://developer.chrome.com/docs/privacy-sandbox/user-agent/)

- **BREAKING:** `Plasystation` has been reworded to `PlayStation` across the whole codebase. 

- **Database:** 
  * Adds support for `Huawei Browser`
  * Adds support for `Xbox Series X`
  * Adds support for `PlayStation 5`
  * Adds support for `HarmonyOS`



#### 0.6.1 (2022-04-07)

- **Database:** Added Chrome 99 and 100 ([a770c30](https://github.com/WhichBrowser/Parser-JavaScript/commit/a770c30d29045893797b79f6c623b9ab8ebb8cc0))
- **Fixes:** Chrome 100+ was being detected as a browser in Camouflage mode. Fixes [#61](https://github.com/WhichBrowser/Parser-JavaScript/issues/61)

#### 0.6.0 (2022-02-16)

- **Database:** Synced the JavaScript version of WhichBrowser with the latest changes happened in WhichBrowser-PHP until [WhichBrowser-PHP@d082883](https://github.com/WhichBrowser/Parser-PHP/commit/d0828833c1e2e05654b72e78d6944732adeb606b) [[diff](https://github.com/WhichBrowser/Parser-PHP/compare/0ef1a43950f14c65a760fe8123b4401e2b315bc3...d082883)].
- **Operations:** Migrate from TravisCI to GitHub Actuibs

#### 0.5.1 (2019-11-30)

- **Database:** Added Chrome 77 and 78.

#### 0.5.0 (2019-08-25)

- **Database:** Added support for Chromium based Edge. Updated Android and iOS models. Added Chrome 75 and 76. Added Samsung Galaxy Fold and Galaxy A models.
- **Fixes:** False positive for Obigo browser.

#### 0.4.2 (2019-06-01)

Now _TypeScript Types_ are available thanks to @[AnandChowdhary](https://github.com/AnandChowdhary) and his PR [#36](https://github.com/WhichBrowser/Parser-JavaScript/pull/36)

- **Database:** Added Chrome 73 and 74 ([d2ea800](https://github.com/WhichBrowser/Parser-JavaScript/commit/d2ea8009277426ea874559e8e426f29510816ae0))

#### 0.4.0 (2019-02-07)

- **Fix:** [Issue 96 of WhichBrowser/Parser-PHP](https://github.com/WhichBrowser/Parser-PHP/issues/96), `profiles.js` and `models-*.js` files had some occourrences of spaces replaced by Unicode Character 'EN SPACE' (U+2002). The scripts that download these files are now stripping away that character and replacing it with a normal space. Thanks @[koconder](https://github.com/koconder) for [#29](https://github.com/WhichBrowser/Parser-JavaScript/pull/29) and @[Taiwaninja](https://github.com/Taiwaninja) for reporting it.
- **Tools:** WhichBrowser/Parser-Javascript is now tested on all the node versions between 6 and 11 included. Thanks again to @[koconder](https://github.com/koconder) for [#30](https://github.com/WhichBrowser/Parser-JavaScript/pull/30).
- **Database:** Added Chrome 70, 71 and 72 ([34735c2](https://github.com/WhichBrowser/Parser-JavaScript/commit/34735c27191e6b4c70b850aeea6f90bc51c65299))

#### 0.3.5 (2018-10-01)

- **Database:** Added new iPhones XS, XS Max, XR ([911ae7a](https://github.com/WhichBrowser/Parser-JavaScript/commit/911ae7a7847acc2be01a809db95bbfaeb930ae73))

#### 0.3.4 (2018-09-13)

- **Database:** Added Chrome 69 ([5b8a4fa](https://github.com/WhichBrowser/Parser-JavaScript/commit/5b8a4fa5e81740336cf29c88982af152f70e81c9))

#### 0.3.3 (2018-08-22)

- **Fixes:** Now is possible to _really_ disable the bot detection with the option `detectBots: false` ([5e02e9a](https://github.com/WhichBrowser/Parser-JavaScript/commit/5e02e9a01fdee83b7bb0b6e91372b1870b157d52))

#### 0.3.2 (2018-07-27)

- **Database:** Added Chrome 68 ([0d04c8d](https://github.com/WhichBrowser/Parser-JavaScript/commit/0d04c8def9971c7a6bf16e1b1398bb475e69a310) & [cd5ec81](https://github.com/WhichBrowser/Parser-JavaScript/commit/cd5ec8183a6145dd901e3433c78846e1f9af5976))
- **Database:** Fixed name of Oculus Browser and added Oculus Go detection, thanks @frankolivier (#23) ([b38377c](https://github.com/WhichBrowser/Parser-JavaScript/commit/b38377c8d1856a316c6f74fea15ee3228aa050d6))

#### 0.3.1 (2018-07-13)

- **Database:** Updated Models, Indices and Profiles ([fa4dd85](https://github.com/WhichBrowser/Parser-JavaScript/commit/fa4dd8514991578da4102027269071db860194f3))

#### 0.3.0 (2018-06-19)

- **Database:** Added Chrome 66 & 67 ([a9bce87](https://github.com/WhichBrowser/Parser-JavaScript/commit/a9bce872a9a17491539aca760d2627f1af2a6beb))

#### 0.2.9 (2018-03-16)

- **Database:** Added Chrome 65 ([c1c9148](https://github.com/WhichBrowser/Parser-JavaScript/commit/c1c9148397b179d0655ec0f5b181d8e65511df38))

#### 0.2.8 (2018-03-06)

- **Fixes:** Update dependencies due to [vulnerable moment.js version](https://nvd.nist.gov/vuln/detail/CVE-2017-18214) ([4ed2fc2](https://github.com/WhichBrowser/Parser-JavaScript/commit/4ed2fc296e1949b0cb8c5563a65b8cf97649241a))
- **Database:** Added Czech service, thanks to @pixietrixibell for [#90 on Parser-PHP](https://github.com/WhichBrowser/Parser-PHP/pull/90) ([8a96017](https://github.com/WhichBrowser/Parser-JavaScript/commit/8a96017408ac35b37e73d31b7746ad84723dcfc0))

#### 0.2.7 (2018-01-31)

- **Fixes:** Windows IoT 10 being detected as Android ([695751b](https://github.com/WhichBrowser/Parser-JavaScript/commit/695751b00a28b6ca28208c944e8bbf13a230c798))
- **Database:** Added Chrome 64 ([ec0e117](https://github.com/WhichBrowser/Parser-JavaScript/commit/ec0e117b7e1f56a68d53cc2e8d0982b23827994a))

#### 0.2.6 (2018-01-21)

**This update is too big to list all the improvements**
Just to list some of these:

- Improved XIAOMI and MIUI browser detection
- Added Zen, Ziox, Yuanda and many others
- Added a lot of new models
- Added new browsers

#### 0.2.5 (2017-12-07)

- **Fixes:**
  - Issue [#10](https://github.com/WhichBrowser/Parser-JavaScript/issues/10) - Thanks [@stouf](https://github.com/stouf) for reporting ([a3285e1](https://github.com/WhichBrowser/Parser-JavaScript/commit/a3285e1f1f439bccbbe2c1bb93abfdcd3a93f7de))
- **Database:** Added Chrome 63, new iPhones, MANY new models of various manufacturers and Os ([6e6715e](https://github.com/WhichBrowser/Parser-JavaScript/commit/6e6715e022bb26e2a4bd5a7f24a6fc2a9a023ebb))
- **Analysis:** Better management of Edge, added management of KaiOS ([22a2752](https://github.com/WhichBrowser/Parser-JavaScript/commit/22a27520ce38dd5f50954387b5e0499c88bef1e0))

#### 0.2.4 (2017-11-17)

- **Database:** Added Chrome 62 ([3d4a74c](https://github.com/WhichBrowser/Parser-JavaScript/commit/3d4a74c1cf995a41bde6a6136bfd076d9e877286))

#### 0.2.3 (2017-09-25)

- **Database:** Added Chrome 61 ([6d86594](https://github.com/WhichBrowser/Parser-JavaScript/commit/6d86594e82e795fb1720dfc162c002e73889be4b))
- **Database:** Added macOS High Sierra ([5b8584a](https://github.com/WhichBrowser/Parser-JavaScript/commit/5b8584adf81f449b75d851c34d2d6ab39d138579))

#### 0.2.2 (2017-08-08)

##### New Features

- **Database:** Added Chrome 60 ([0043804](https://github.com/WhichBrowser/Parser-JavaScript/commit/00438049ff3f30fb2810a980c88146b2112eff0b))

#### 0.2.1 (2017-07-14)

##### News

- **This project:** 🎊 is now the official JavaScript version of WhichBrowser 🍾

##### Documentation Changes

- **readme:** updated with new badge due to change of GitHub url ([11b18b7](https://github.com/WhichBrowser/Parser-JavaScript/commit/11b18b76409edeece95a8fd32fdb13b466ab1e8f))
- **changelog:** added this changelog

##### New Features

- **database:** updated with new devices ([0e9f5ff](https://github.com/WhichBrowser/Parser-JavaScript/commit/0e9f5ffe6c8c571edec13d9590c67348247a8bc1))
  ([a9ed8a0](https://github.com/WhichBrowser/Parser-JavaScript/commit/a9ed8a0a45206eae7a64f8f86f861688b4ed3cca))
  ([cd4e0cd](https://github.com/WhichBrowser/Parser-JavaScript/commit/cd4e0cd158a897a917593e41cddd992b9325b53e))
  ([3fbe24d](https://github.com/WhichBrowser/Parser-JavaScript/commit/3fbe24d223eb45d3fd14e97e91f55ef5f98be065))

##### Bug Fixes

- **coverage:** removed unused line of code that lowered the coverage, now is 100% 🎉 ([36fed88](https://github.com/WhichBrowser/Parser-JavaScript/commit/36fed88210cbfd38f65911a03d1d90be6e3553c4))

## 0.2.0 (2017-07-10)

##### Documentation Changes

- **readme:** added instructions 📖 on how to use cache ([0e2c83e](https://github.com/WhichBrowser/Parser-JavaScript/commit/0e2c83e5cd53bcaa5c59047ea8665a9e48174ff8))

##### New Features

- **cache:** adding a simple cache mechanism ([0e2c83e](https://github.com/WhichBrowser/Parser-JavaScript/commit/0e2c83e5cd53bcaa5c59047ea8665a9e48174ff8))

## 0.1.0 (2017-07-06)

##### New Features

- **npm:** First version of JavaScript porting on npm 🎇
