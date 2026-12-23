import { join } from 'node:path';

// Keep Playwright's default feature switches when adding Windows-only options.
// The browser uses a single --disable-features list. Match playwright-core 1.65
// exactly so ignoreDefaultArgs removes only that switch, not other defaults.
const defaults = [
  'AvoidUnnecessaryBeforeUnloadCheckSync', 'DestroyProfileOnBrowserClose',
  'HttpsUpgrades', 'HttpsFirstBalancedModeAutoEnable', 'LensOverlay',
  'MediaRouter', 'PaintHolding', 'ThirdPartyStoragePartitioning',
  'AvoidCorsURLLoaderRestartOnRedirect', 'TcpPortRandomizationWin',
  'OptimizationHints', 'NetworkTimeServiceQuerying', 'AimEnabled',
  'PreconnectToSearch', 'msForceBrowserSignIn', 'msEdgeUpdateLaunchServicesPreferredVersion'
];
const prefix = '--disable-features=';
const defaultSwitch = prefix + defaults.join(',');

// Chromium issue 541310282. Fresh test profiles can trigger a Windows password
// check at startup. Skip the autofill features that request it in test runs.
export function chromiumOptions(options = {}) {
  if (process.platform !== 'win32') return options;

  // Playwright manages a separate test profile. Never use a personal profile.
  const executablePath = process.env.BRAVE_EXECUTABLE_PATH || join(
    process.env.ProgramFiles || 'C:\\Program Files', 'BraveSoftware', 'Brave-Browser', 'Application', 'brave.exe'
  );
  const result = { executablePath, ...options };

  const args = options.args ?? [];
  const ignored = options.ignoreDefaultArgs || [];
  const disabled = new Set(ignored === true || ignored.includes(defaultSwitch) ? [] : defaults);
  for (const arg of args) {
    if (arg.startsWith(prefix)) {
      for (const feature of arg.slice(prefix.length).split(',')) {
        if (feature) disabled.add(feature);
      }
    }
  }
  disabled.add('AutofillAiWalletPrivatePasses');
  disabled.add('AutofillAmbientAutofill');
  result.ignoreDefaultArgs = ignored === true ? true : [...new Set([...ignored, defaultSwitch])];
  result.args = [...args.filter(arg => !arg.startsWith(prefix)), prefix + [...disabled].join(',')];
  return result;
}
