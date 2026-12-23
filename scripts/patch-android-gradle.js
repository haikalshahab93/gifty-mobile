#!/usr/bin/env node
/**
 * Dijalankan setelah `npx expo prebuild --platform android`.
 *
 * Template Android bawaan memakai `require.resolve('@react-native/codegen/package.json')`,
 * yang gagal ketika paket tersebut terpasang bersarang (npm menaruhnya di
 * node_modules/react-native/node_modules) atau karena field "exports" di package.json-nya.
 * Skrip ini mengganti baris `codegenDir` dan `cliFile` dengan pencarian path portabel,
 * sehingga build tetap jalan di mesin mana pun tanpa path absolut.
 */
const fs = require('fs');
const path = require('path');

const gradlePath = path.join(__dirname, '..', 'android', 'app', 'build.gradle');
if (!fs.existsSync(gradlePath)) {
  console.error('[patch-android] android/app/build.gradle belum ada. Jalankan `npx expo prebuild --platform android` dulu.');
  process.exit(1);
}

const helper = `def pickExisting = { String... candidates ->
    def found = candidates.collect { new File(rootDir.getParentFile(), it) }.find { it.exists() }
    if (found == null) {
        throw new GradleException("Tidak menemukan salah satu dari: \${candidates.join(', ')}")
    }
    return found
}`;

let source = fs.readFileSync(gradlePath, 'utf8');
const before = source;

if (!source.includes('def pickExisting')) {
  source = source.replace(/^react \{/m, `${helper}\n\nreact {`);
}

source = source.replace(
  /^[ \t]*codegenDir = .*$/m,
  "    codegenDir = pickExisting('node_modules/@react-native/codegen', 'node_modules/react-native/node_modules/@react-native/codegen')"
);
source = source.replace(
  /^[ \t]*cliFile = .*$/m,
  "    cliFile = pickExisting('node_modules/@expo/cli/build/bin/cli', 'node_modules/expo/node_modules/@expo/cli/build/bin/cli')"
);

if (source === before) {
  console.log('[patch-android] build.gradle sudah dipatch, tidak ada perubahan.');
  process.exit(0);
}

fs.writeFileSync(gradlePath, source);
console.log('[patch-android] codegenDir & cliFile di android/app/build.gradle sudah dipatch.');
