import { copyFileSync, existsSync, readFileSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';

const capacitor = 'node_modules/@capacitor/cli/bin/capacitor';
if (!existsSync('dist/index.html')) {
  throw new Error('Execute npm run build antes de preparar o Android.');
}
if (!existsSync('android/gradlew')) {
  execFileSync(process.execPath, [capacitor, 'add', 'android'], { stdio: 'inherit' });
}
execFileSync(process.execPath, [capacitor, 'sync', 'android'], { stdio: 'inherit' });

const appSource = 'android/app/src/main/java/app/forjadefichas/rpg';
for (const source of ['MainActivity.java', 'SheetFilesPlugin.java']) {
  copyFileSync(`native/android/${source}`, `${appSource}/${source}`);
}
const wrapper = 'android/gradle/wrapper/gradle-wrapper.properties';
const properties = readFileSync(wrapper, 'utf8');
if (!properties.includes('distributionSha256Sum=')) {
  writeFileSync(wrapper, properties + '\ndistributionSha256Sum=89d4e70e4e84e2d2dfbb63e4daa53e21b25017cc70c37e4eea31ee51fb15098a\n');
}
