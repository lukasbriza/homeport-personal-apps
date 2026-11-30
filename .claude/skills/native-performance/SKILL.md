---
name: native-performance
description: React Native / Expo perf guidelines for this monorepo. Apply when writing, reviewing, refactoring Expo/RN screens, lists, animations (Reanimated/Gesture Handler), images, or anything on native runtime (JS↔native bridge, UI thread, Metro). Complements `coding-conventions` (references/react-native.md); web axis = separate `web-performance` skill.
---

# React Native / Expo performance

Rules for **native runtime**: JS↔native bridge, UI (compositor) thread, Metro.
Native perf axis. Web/Next perf in `web-performance`, correctness/conventions in `coding-conventions` (references/react-native.md). Task touches one of these areas → read specific `rules/<name>.md` for why + before/after.

## Rules

### Lists — CRITICAL
- `list-virtualize` — long/unbounded lists use `FlatList`/`FlashList`, never `.map()` inside `ScrollView`.
- `list-render-item-stable` — memoize row component, keep `renderItem` / `keyExtractor` stable (no inline).

### Animations (Reanimated) — HIGH
- `animation-gpu-props` — animate `transform` / `opacity` (compositor), not layout props (`width`/`height`/`top`).
- `animation-ui-thread` — hold animation values in `useSharedValue` / `useDerivedValue`. Never bounce through React state.
- `scroll-position-no-state` — scroll-linked UI driven by shared value, not `useState` (no per-frame re-renders).
- `animation-gestures` — interactive animations use Gesture API (`GestureDetector`), not `PanResponder`.

### Images — MEDIUM
- `image-expo-image` — remote/large images use `expo-image` (disk+memory cache, priority, downscaling).