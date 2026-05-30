# audio-engine

A TypeScript React context that drives all audio playback in the app.

## Files

| File | Role |
|---|---|
| `types.ts` | All shared interfaces and enums |
| `audioUtils.ts` | Pure helper functions (shuffle, format time, clamp, reorder) |
| `useAudioEngine.ts` | Wraps a single `HTMLAudioElement` — play/pause/seek/volume |
| `useQueue.ts` | Queue state via `useReducer` — order, shuffle, repeat, history |
| `AudioEngineContext.tsx` | Wires the two hooks together, exposes one unified context |
| `index.ts` | Barrel re-exports — import everything from here |

---

## Setup

Wrap your app (or the subtree that needs audio) once:

```tsx
import { AudioEngineProvider } from "./audio-engine";

function App() {
  return (
    <AudioEngineProvider>
      <YourApp />
    </AudioEngineProvider>
  );
}
```

---

## Usage

### Full context
```tsx
import { useAudioEngineContext } from "./audio-engine";

const { player, queue, play, pause, next, previous, toggleShuffle } =
  useAudioEngineContext();
```

### Focused slices (avoids unnecessary re-renders)
```tsx
import { usePlayer, useAudioQueue } from "./audio-engine";

const { isPlaying, currentTrack, currentTime, duration } = usePlayer();
const { order, index, repeat, shuffle } = useAudioQueue();
```

---

## Common recipes

### Load an album and start playing
```tsx
const { loadQueue } = useAudioEngineContext();

loadQueue(albumTracks, 0); // loads track 0, does NOT autoplay
// call play() when the user hits the play button
```

### Play a specific track immediately
```tsx
const { play } = useAudioEngineContext();
play(track); // loads + autoplays; jumps to it in the queue if present
```

### Next / Previous
```tsx
const { next, previous } = useAudioEngineContext();
// previous() restarts the track if > 3 s in, otherwise goes back
```

### Shuffle & Repeat
```tsx
const { toggleShuffle, cycleRepeatMode, queue } = useAudioEngineContext();

toggleShuffle();       // Off ↔ On — preserves current track at index 0
cycleRepeatMode();     // None → All → One → None
```

### Add a track to the live queue
```tsx
const { addToQueue } = useAudioEngineContext();
addToQueue(track);
```

### Drag-and-drop reorder
```tsx
const { moveInQueue } = useAudioEngineContext();
moveInQueue(fromIndex, toIndex);
```

---

## Repeat modes

| Mode | Behaviour |
|---|---|
| `RepeatMode.None` | Stops after the last track |
| `RepeatMode.All` | Loops the whole queue indefinitely |
| `RepeatMode.One` | Repeats the current track forever |

## Shuffle modes

| Mode | Behaviour |
|---|---|
| `ShuffleMode.Off` | Plays in `source` order |
| `ShuffleMode.On` | Fisher-Yates shuffle; current track pinned to index 0 |

---

## Previous-track history

`queue.history` is an array of track IDs in the order they were played.  
`previous()` walks this list backwards so you always return to the track you
actually heard, not just the one before in the queue order.