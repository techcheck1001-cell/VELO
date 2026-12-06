# Install on the Fire TV Stick HD

Use the ARMv7 release and matching SHA256SUMS from the same build. On the SDK computer, open the directory that contains the package and run `sha256sum -c SHA256SUMS` on Linux or `shasum -a 256 -c SHA256SUMS` on macOS. Check the device model AFTCL001 and update to Vega OS 2.0. You need an authorized Amazon Developer account and a supported computer with the Vega CLI. Connect using USB data or [VDA over TCP/IP on your local network](https://developer.amazon.com/docs/vega/2.0/vda-over-tcpip).

1. Attach the stick to the TV over HDMI and pair the supplied remote. Join the network and register the device. For USB sideloading, attach the stick to the SDK computer with a suitable powered USB data connection.
2. Open **Settings → My Fire TV → About**. Highlight the device name, press Select seven times, then press Back. Open **Developer Options → Developer Mode → Continue**. Keep the six-character code private.
3. Run `vega devmode login` and approve Amazon’s authorization page. Run `vega devmode enable-device --code <code>`, select your developer vendor if prompted and wait for reboot. Confirm that Developer Mode reads **Enabled**.
4. Run `vega device list`. Use the serial number it returns in the commands below.

```sh
vega device -d <serial> install-app --packagePath ./velo-tv_armv7.vpkg
vega device -d <serial> launch-app --appName org.velo.tv.main
```

The app opens Stremio Web. Use its account menu to sign in or sign out. Confirm sign-out by relaunching and checking that the account is no longer present. VELO has no separate password store. At the hosted home screen press Back to open the VELO menu, then choose **Play Sintel test trailer** or **Exit**. An unavailable site shows Retry and Back to VELO. During editing, dismiss the on-screen keyboard before leaving the form.

To remove the development app, identify the intended device and run `vega device uninstall-app --device <serial> --appName org.velo.tv.main`. Confirm the icon disappears. See the [Amazon device instructions](https://developer.amazon.com/docs/vega/2.0/run-apps) and [CLI command reference](https://developer.amazon.com/docs/vega/2.0/cli-tools). Installation, sign-out and uninstallation still require physical verification.
