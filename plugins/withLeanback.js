const { withAndroidManifest } = require("@expo/config-plugins");

module.exports = (config) =>
  withAndroidManifest(config, (c) => {
    const manifest = c.modResults.manifest;
    manifest["uses-feature"] = manifest["uses-feature"] || [];
    const addFeature = (name) => {
      if (!manifest["uses-feature"].some((f) => f.$["android:name"] === name)) {
        manifest["uses-feature"].push({
          $: { "android:name": name, "android:required": "false" },
        });
      }
    };
    addFeature("android.software.leanback");
    addFeature("android.hardware.touchscreen");

    const activity = manifest.application[0].activity.find(
      (a) => a.$["android:name"] === ".MainActivity"
    );
    const main = activity["intent-filter"].find((f) =>
      f.category?.some((x) => x.$["android:name"] === "android.intent.category.LAUNCHER")
    );
    if (
      main &&
      !main.category.some((x) => x.$["android:name"] === "android.intent.category.LEANBACK_LAUNCHER")
    ) {
      main.category.push({
        $: { "android:name": "android.intent.category.LEANBACK_LAUNCHER" },
      });
    }
    return c;
  });