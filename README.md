<p align="center">
    <br/><br/>
    Bored with repetitive playlists or missing pitch versions? Try <a href="https:/github.com/Hankung7183/ToneYTM">ToneYTM</a> &mdash;
    <br/>
    the new way to change the speed, pitch, bass, and more in YouTube Music.
    <br/><br/>
</p>

## Installation

Visit [Releases](https://github.com/Hankung7183/ToneYTM/releases). You can either download `toneytmlite.user.js` from assets, or build the project and manually add the script to your userscript extension.

Currently, there are two builds of ToneYTM: default and lite. This difference exists because YouTube Music has a very strict Content Security Policy (CSP) that blocks inline scripting. ToneYTM requires the `Worker` and `AudioWorklet` APIs to allow some features to work. That’s why the lite version exists. I decided to strip some features off to make it compatible with YouTube's CSP.

To use the default version, you have to find an extension that removes/modifies CSP protection. (Make sure it is active only for `https://music.youtube.com/*`). The script will then be runnable.

Disabling CSP also comes with a trade-off. It removes protection against Cross-site Scripting (XSS) and other attacks. This means that when you install scripts or extensions other than ToneYTM, you must be more aware of whether those scripts/extensions are safe. Btw, disabling CSP for YouTube Music should generally be safe, as it is unlikely to be a target for malicious attacks. I cannot guarantee it.

I did not say this problem cannot be resolved. There is still a way like porting the whole project to a Chrome extension and extracting inline scripts to separate files. This would work without modifying a header, or by just extracting the inline script and using Google Drive to store the file, which would bypass the CSP rule unless conflicted by CORS. However, this definitely adds too much work, and creating two distinct builds is much easier, so I ended up with this workaround.

## Recommended Setup

I have used this setup for years without any issues. (The only update was that ToneYTM was completely rewritten)

### Youtube Music

-   **Installation**: Install Youtube Music as a Progressive Web App (PWA) for a smoother, app-like feel.
-   **Browser Choice**: Use your OS default browser (such as Safari or Microsoft Edge), as these typically offer superior PWA integration. If you are running Linux, the choice is flexible.
-   **Userscript Extensions**: I highly recommend ViolentMonkey. ScriptCat is also a viable alternative if you require additional features.

### Extensions
-   [ThemeSong](https://github.com/KristofferTroncoso/ThemeSong): Dynamic themes, visualizers, and utilities.
-   [SponsorBlock](https://sponsor.ajay.app/): (Optional) Allows you to skip sponsor segments in videos.

### Userscripts
-   [BetterYTM](https://github.com/Sv443/BetterYTM): Enhancements for YouTube Music.
    <!--
    -   [qYTM](https://github.com/Hankung7183/qYTM): Additional Enhancements for YouTube Music.
    -->
-   YouTube CPU Tamer: (Choose based on hardware)
    * For PCs without a graphics card, use [DOMMutation](https://greasyfork.org/en/scripts/494219-youtube-cpu-tamer-by-dommutation)
    *  For other setups, use [AnimationFrame](https://greasyfork.org/en/scripts/431573-youtube-cpu-tamer-by-animationframe)
        <!--
        -   [Unhold YouTube Resource Locks](https://greasyfork.org/en/scripts/457205-unhold-youtube-resource-locks): Make background tabs able to sleep.
        -->
- [YouTube JS Engine Tamer](https://greasyfork.org/en/scripts/473972-youtube-js-engine-tamer): (Experimental) If you like playing with things and don't mind a little instability, give it a try. When using it with YouTube Music, remember to edit the `@match` property in the script file (e.g., change `https://www.youtube.com/*` to `https://music.youtube.com/*`).
