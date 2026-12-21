import {
  waitForEvenAppBridge,
  TextContainerProperty,
  CreateStartUpPageContainer,
  TextContainerUpgrade,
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

// The bridge only exists inside Even Realities App. The iPhone web preview
// keeps working independently when this project is opened in Safari.
async function startG2() {
  const bridge = await waitForEvenAppBridge()
  const mainText = new TextContainerProperty({
    xPosition: 0,
    yPosition: 0,
    width: 576,
    height: 288,
    borderWidth: 0,
    borderColor: 5,
    paddingLength: 4,
    containerID: 1,
    containerName: 'main',
    content: screenText(),
    isEventCapture: 1,
  })

  const created = await bridge.createStartUpPageContainer(
    new CreateStartUpPageContainer({ containerTotalNum: 1, textObject: [mainText] }),
  )
  if (created !== 0) throw new Error(`Could not create G2 page: ${created}`)

  // A single tap is protobuf value 0, so the SDK may omit eventType.
  // Resolve that default only when the matching event envelope exists.
  function eventTypeOf(envelope?: { eventType?: OsEventTypeList }): OsEventTypeList | null {
    if (!envelope) return null
    return envelope.eventType ?? OsEventTypeList.CLICK_EVENT
  }

  async function refreshDisplay() {
    await bridge.textContainerUpgrade(new TextContainerUpgrade({
      containerID: 1,
      containerName: 'main',
      content: screenText(),
    }))
  }

  bridge.onEvenHubEvent((event) => {
    const sysType = eventTypeOf(event.sysEvent)
    if (sysType === OsEventTypeList.DOUBLE_CLICK_EVENT) {
      bridge.shutDownPageContainer(1)
      return
    }
    if (sysType === OsEventTypeList.CLICK_EVENT) {
      chordIndex = (chordIndex + 1) % songs[songIndex].chords.length
      void refreshDisplay()
    }
  })
}

startG2().catch((error: unknown) => {
  console.info('Even Hub bridge is unavailable in this browser preview.', error)
})
