// TO ADD A WORK: copy a line to the top of its list (new works go first), then change its name, line, link, picture and colour.
// Pictures go in public/shots: 960 × 660 for websites, 560 × 1200 for phone apps.
// No link yet? Leave out url.
export const applications = [
  { name: 'Xpenflo', line: 'An expense tracker for Android that works offline.', url: 'https://xpenflo.vercel.app/', shot: 'xpenflo-phone.webp', color: '#ECB22E' },
  { name: 'FunX', line: 'Party games for friends in one room, no internet needed.', url: 'https://funx-home.vercel.app/', shot: 'funx-phone.webp', color: '#36C5F0' },
  { name: 'MyUsiq', line: 'A music player for Android, still in progress.', shot: 'myusiq-phone.svg', color: '#2EB67D' },
]

export const websites = [
  { name: 'Commit Switch', line: 'Move your own commits from one GitHub account to another.', url: 'https://commit-switch.vercel.app', shot: 'commit-switch.webp', color: '#36C5F0' },
  { name: 'Hexcuse Me', line: 'A three-minute race to steal your friends’ land.', url: 'https://hexcuse-me.sonalsai.workers.dev', shot: 'hexcuse-me.webp', color: '#ECB22E' },
  { name: 'Xlernz', line: 'Learn how software really works.', url: 'https://xlernz.vercel.app', shot: 'xlernz.webp', color: '#2EB67D' },
  { name: 'GitQuest', line: 'Learn Git through guided practice.', url: 'https://gitquest-devlab.vercel.app', shot: 'gitquest.webp', color: '#36C5F0' },
  { name: 'GameHub', line: 'Five multiplayer games to play with friends.', url: 'https://gamehub-home.vercel.app', shot: 'gamehub.webp', color: '#E01E5A' },
  { name: 'DevDesk', line: 'An all-in-one workspace for developers.', url: 'https://devdesk.sonalsai.site', shot: 'devdesk.webp', color: '#2EB67D' },
  { name: 'SwiftDrop', line: 'Send files straight from one browser to another.', url: 'https://swift-drop-web.vercel.app', shot: 'swiftdrop.webp', color: '#E01E5A' },
  { name: 'Guess What', line: 'Solve the mysteries hidden in short stories.', url: 'https://sonalsai-guess-what.vercel.app', shot: 'guess-what.webp', color: '#ECB22E' },
  { name: 'EazNote', line: 'Quick notes that also work offline.', url: 'https://eaz-note.vercel.app', shot: 'eaznote.webp', color: '#2EB67D' },
  { name: 'Audio Transcription', line: 'Turns speech into text as you talk.', url: 'https://audio-transcription-nu.vercel.app', shot: 'audio-transcription.webp', color: '#36C5F0' },
  { name: 'Weather App', line: 'Check the current weather in any city.', url: 'https://check-weather-saisonal.vercel.app/', shot: 'weather.webp', color: '#E01E5A' },
  { name: 'Guess The Number', line: 'Guess a number from 1 to 15.', url: 'https://guess-the-magic-number.vercel.app/', shot: 'guess-the-number.webp', color: '#2EB67D' },
]

export const works = [...applications.map(w => ({ ...w, phone: true })), ...websites]
