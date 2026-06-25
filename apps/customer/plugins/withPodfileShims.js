const { withDangerousMod } = require('@expo/config-plugins');
const path = require('path');
const fs = require('fs');

const SHIM_HOOK = `
    # ── Shims for ExpoModulesCore 56.0.17+ ──────────────────────────────────────
    # Strip existing signatures from prebuilt xcframeworks so Xcode re-signs them
    # with the developer certificate (fixes ApplicationVerificationFailed).
    Dir.glob("#{installer.sandbox.root}/**/*.xcframework/*/**.framework") do |fw|
      system("codesign --remove-signature '#{fw}' 2>/dev/null || true")
    end

    # Inject legacy ObjC headers that expo-av 16.x still imports from ExpoModulesCore
    legacy_shims = {
      "EXEventEmitter.h" => "#pragma once\\n#import <Foundation/Foundation.h>\\n@protocol EXEventEmitter <NSObject>\\n- (NSArray<NSString *> *)supportedEvents;\\n- (void)startObserving;\\n- (void)stopObserving;\\n@end\\n",
      "EXEventEmitterService.h" => "#pragma once\\n#import <Foundation/Foundation.h>\\n@protocol EXEventEmitterService <NSObject>\\n- (void)sendEventWithName:(NSString *)name body:(id)body;\\n@end\\n",
      "EXLegacyExpoViewProtocol.h" => "#pragma once\\n#import <UIKit/UIKit.h>\\n@protocol EXLegacyExpoViewProtocol <NSObject>\\n@optional\\n- (void)updateProps:(id)props withOldProps:(id)oldProps;\\n@end\\n",
    }
    Dir.glob("#{installer.sandbox.root}/ExpoModulesCore/ExpoModulesCore.xcframework/*/ExpoModulesCore.framework/Headers") do |headers_dir|
      legacy_shims.each do |filename, content|
        File.write("#{headers_dir}/#{filename}", content) unless File.exist?("#{headers_dir}/#{filename}")
      end

      exdefines = "#{headers_dir}/EXDefines.h"
      if File.exist?(exdefines)
        content = File.read(exdefines)
        File.open(exdefines, "a") do |f|
          unless content.include?("EXErrorWithMessage")
            f.write("\\n#define EXErrorWithMessage(message) [NSError errorWithDomain:@\\"EXAVDomain\\" code:-1 userInfo:@{NSLocalizedDescriptionKey: (message)}]\\n")
            f.write("#define EXFatal(error) NSLog(@\\"[Expo] Fatal: %@\\", (error))\\n")
          end
          unless content.include?("UMPromiseResolveBlock")
            f.write("\\ntypedef EXPromiseResolveBlock UMPromiseResolveBlock;\\n")
            f.write("typedef EXPromiseRejectBlock UMPromiseRejectBlock;\\n")
          end
          unless content.include?("EXLogWarn")
            f.write("\\n#define EXLogInfo(fmt, ...) NSLog((@\\"[ExpoAV] \\" fmt), ##__VA_ARGS__)\\n")
            f.write("#define EXLogWarn(fmt, ...) NSLog((@\\"[ExpoAV WARN] \\" fmt), ##__VA_ARGS__)\\n")
            f.write("#define EXLogError(fmt, ...) NSLog((@\\"[ExpoAV ERROR] \\" fmt), ##__VA_ARGS__)\\n")
          end
        end
      end
    end
    # ── End shims ────────────────────────────────────────────────────────────────`;

const withPodfileShims = (config) => {
  return withDangerousMod(config, [
    'ios',
    async (config) => {
      const podfilePath = path.join(config.modRequest.platformProjectRoot, 'Podfile');
      let podfile = fs.readFileSync(podfilePath, 'utf8');

      if (podfile.includes('EXEventEmitter.h')) {
        return config;
      }

      // Insert shim code inside the existing post_install block, before its closing end
      // The react_native_post_install call is always the first thing in post_install
      podfile = podfile.replace(
        /(\s*react_native_post_install\([^)]+\)\s*\n)/,
        `$1${SHIM_HOOK}\n`
      );

      fs.writeFileSync(podfilePath, podfile);
      return config;
    },
  ]);
};

module.exports = withPodfileShims;
