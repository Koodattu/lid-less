# Lid Less — Keep your MacBook awake with the lid closed

Lid Less is a free, open-source macOS menu bar app for Apple Silicon MacBooks. Start a timed session to keep a download, a build, or a local OpenAI Codex or Claude Code task running after you close the lid. You can use it on battery without an external monitor or `sudo`.

**[Download Lid Less for Mac](https://github.com/Koodattu/lid-less/releases/latest)** · [Website and FAQ](https://koodattu.github.io/lid-less/) · macOS 14 or later · Apache 2.0

<img src="docs/images/session.png" width="356" alt="Lid Less session controls" /> <img src="docs/images/preferences.png" width="356" alt="Lid Less preferences" />

*Native interface preview with simulated session and battery values.*

## How to keep your MacBook awake with the lid closed

1. Unzip the download and move **Lid Less.app** to Applications.
2. Open the menu-bar icon, pick **30 min**, **1 hr**, **2 hr**, or **8 hr**, then choose **Arm for Next Close**.
3. Close within 60 seconds. On Macs with a readable lid-angle sensor, you can also hold **⌥ Option** while lowering the lid. The menu bar shows **⌥** when the gesture is ready and a **clock** once the app has armed. You can then release Option and finish closing the lid.

When the lid closes and the session starts, Lid Less asks macOS to turn off the screen if the built-in display is the only one online. With an external monitor, macOS handles display sleep as usual.

Reopen to end the session. **Cancel Arming**, **End Session**, and quitting restore normal lid handling. A live countdown shows the remaining time. Sessions stop at the chosen battery floor while unplugged or at critical temperature. Screen-lock settings stay unchanged.

The popover uses native macOS controls and material, a high-contrast primary action, and respects accessibility settings. Preferences include **Launch at Login**, Option-close, a confirmation sound, and a battery cutoff from 10–50% (default 15%). Startup always leaves normal sleep enabled. The default session limit remains eight hours.

## Running local coding agents

When Codex CLI or Claude Code runs tests in a checkout on your Mac, those processes need the Mac to stay awake. Start your task, choose a session long enough for the run, then arm and close. Agent approval prompts still need your input. [Try the one-minute lid-close test](https://koodattu.github.io/lid-less/guides/keep-coding-agents-running.html) before leaving a long job on your desk.

## Field notes

- [My thumb was a critical dependency](https://koodattu.github.io/lid-less/guides/my-thumb-was-a-critical-dependency.html) — the half-open laptop walk and how Option-close works.
- [Will my MacBook finish a download if I close the lid?](https://koodattu.github.io/lid-less/guides/download-with-lid-closed.html) — a short check before leaving a large transfer running.

## Updates

Open **Updates** in the popover and choose **Check for Updates**, or enable automatic checks in Preferences. [Sparkle](https://sparkle-project.org/) downloads updates from this repository's GitHub Releases, verifies the signed feed and archive, and handles replacement and relaunch. Checks, download progress, cancellation, and Install & Restart stay inside the popover. Checks do not block arming; downloading and installation wait until your keep-awake session ends. Canceling or finishing an update makes arming available again. Automatic checks are off by default; no system profile is sent.

**Upgrading from v0.1.x:** download this release manually once. Those versions don't contain the updater; v0.2.0 and later can update in the app.

Downloads are ad-hoc signed, **not Apple-notarized**. Sparkle's update signatures are separate from Apple notarization. If macOS blocks the initial download, follow [Apple's instructions for opening an app you trust](https://support.apple.com/en-us/102445), or build from source.

## Compatibility and recovery

Closed-lid operation has been confirmed by the maintainer on one Apple Silicon Mac. It uses an undocumented IOKit control; other hardware and OS versions still need testing. A successful power request isn't proof that a particular Mac stayed awake. Manual arming works without the lid-angle sensor.

Use a ventilated surface, not a bag. Avoid running alongside other lid-sleep utilities: the override is shared system state. If recovery fails, choose **Retry Restore Sleep**, follow the [recovery instructions](docs/technical-notes.md#recovery), or restart your Mac. **About → Copy diagnostics** creates a short report you can paste into an issue.

## Build

Requires Xcode 26+ or a compatible Swift toolchain and macOS SDK. The built app supports macOS 14+. Sparkle is the only third-party runtime dependency, pinned in `Package.resolved`.

```sh
git clone https://github.com/Koodattu/lid-less.git
cd lid-less
bash scripts/build-app.sh
open ".build/Lid Less.app"
```

Run `swift test` for lifecycle, preferences, and update-gating tests. `bash scripts/package-release.sh` creates an app ZIP and SHA-256 checksum. See [release signing and update tests](docs/releasing.md) before publishing a new version.

[Technical notes and hardware checklist](docs/technical-notes.md) · [Apache 2.0 license](LICENSE)

Inspired by [Clamshell](https://clamshell.dev/). Independently implemented using Apple's IOKit APIs. Sparkle is distributed under its [MIT license](https://github.com/sparkle-project/Sparkle/blob/2.x/LICENSE), included in the app.
