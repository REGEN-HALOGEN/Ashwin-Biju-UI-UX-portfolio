import { existsSync } from 'node:fs'
import { chromium } from 'playwright-core'

export default async function open() {
  const executablePath = [
    process.env.CHROME_PATH,
    process.env.ProgramFiles + '/Google/Chrome/Application/chrome.exe',
    process.env['ProgramFiles(x86)'] + '/Microsoft/Edge/Application/msedge.exe',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/usr/bin/chromium', '/usr/bin/google-chrome'
  ].find(path => path && existsSync(path))
  if (executablePath) return chromium.launch({headless:true, executablePath})
  if (process.platform !== 'linux') return chromium.launch({headless:true})
  const {default: chrome} = await import('@sparticuz/chromium')
  return chromium.launch({headless:true, executablePath:await chrome.executablePath(), args:chrome.args})
}
