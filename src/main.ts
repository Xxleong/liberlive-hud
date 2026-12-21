import {
  waitForEvenAppBridge,
  TextContainerProperty,
  TextContainerUpgrade,
  CreateStartUpPageContainer,
  OsEventTypeList,
} from '@evenrealities/even_hub_sdk'

const songs = [
  { title: '月亮代表我的心', key: 'C', bpm: 78, chords: [['1', 'C'], ['6m', 'Am'], ['4', 'F'], ['5', 'G'], ['1', 'C']] },
  { title: 'Practice song', key: 'G', bpm: 96, chords: [['1', 'G'], ['5', 'D'], ['6m', 'Em'], ['4', 'C'], ['1', 'G']] },
]

let songIndex = 0
let chordIndex = 0

function screenText() {
  const song = songs[songIndex]
  const chord = song.chords[chordIndex]
  const next = song.chords[(chordIndex + 1) % song.chords.length]
  return [
    'LIBERLIVE HUD',
    song.title,
    `KEY ${song.key}   BPM ${song.bpm}`,
    '',
    `NOW   ${chord[0]}  ${chord[1]}`,
    `NEXT  ${next[0]}  ${next[1]}`,
    '',
    `CHORD ${chordIndex + 1}/${song.chords.length}`,
    'Tap: next chord',
    'Double-tap: exit',
  ].join('\n')
}

async function startG2() {
  const bridge = await waitForEvenAppBridge()
  const container = new TextContainerProperty({
    xPosition: 0,
    yPosition: 0,
    width: 576,
    height: 288,
    borderWidth: 0,
    borderColor: 5,
    paddingLength: 8,
    containerID: 1,
    containerName: 'liberlive-hud-main',
    content: screenText(),
    isEventCapture: 1,
  })

  const result = await bridge.createStartUpPageContainer(
    new CreateStartUpPageContainer({
      containerTotalNum: 1,
      textObject: [container],
    }),
  )

  if (result !== 0) {
    console.error('Could not create G2 page:', result)
    return
  }

  bridge.onEvenHubEvent((event) => {
    const sysEvent = event.sysEvent
    if (!sysEvent) return

    switch (sysEvent.eventType ?? OsEventTypeList.CLICK_EVENT) {
      case OsEventTypeList.CLICK_EVENT: {
        const song = songs[songIndex]
        chordIndex = (chordIndex + 1) % song.chords.length
        bridge.textContainerUpgrade(new TextContainerUpgrade({
          containerID: 1,
          containerName: 'liberlive-hud-main',
          content: screenText(),
        }))
        break
      }
      case OsEventTypeList.DOUBLE_CLICK_EVENT:
        bridge.shutDownPageContainer(1)
        break
    }
  })
}

startG2().catch((error: unknown) => {
  // Normal Safari preview has no Even Hub bridge; the iPhone prototype remains usable.
  console.info('Even Hub bridge is not available in this browser preview.', error)
})
