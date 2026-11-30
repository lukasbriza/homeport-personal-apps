---
title: Use the Gesture API for interactive animations
impact: MEDIUM
tags: [animation, gestures, reanimated]
---

## GestureDetector + Reanimated, not PanResponder

`react-native-gesture-handler` Gesture API run on UI thread, compose with Reanimated shared values. Drags/pinches stay smooth, no bridge round-trips. `PanResponder` (and animating from its JS callbacks) run on JS thread, stutter under load.

**Avoid:**

```tsx
const responder = PanResponder.create({
  onPanResponderMove: (_, g) => setPos({ x: g.dx, y: g.dy }), // JS thread + re-render
})
```

**Prefer:**

```tsx
const x = useSharedValue(0)
const pan = Gesture.Pan().onChange((e) => {
  x.value += e.changeX // worklet, UI thread
})

<GestureDetector gesture={pan}>
  <Animated.View style={useAnimatedStyle(() => ({ transform: [{ translateX: x.value }] }))} />
</GestureDetector>
```

`GestureHandlerRootView` must wrap app (root `_layout`) or gestures not register.