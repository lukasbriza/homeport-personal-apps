---
title: Load large modules/data only when the feature is used
impact: HIGH
tags: [bundle, conditional-loading, lazy-loading]
---

## Import heavy modules on activation, not upfront

Load big data/modules only when feature enabled, via dynamic `import()`.

```tsx
const AnimationPlayer = ({ enabled }: { enabled: boolean }) => {
  const [frames, setFrames] = useState<Frame[] | null>(null)

  useEffect(() => {
    if (!enabled || frames || typeof window === 'undefined') return
    void import('./animation-frames').then((mod) => setFrames(mod.frames))
  }, [enabled, frames])

  if (!frames) return <Skeleton />
  return <Canvas frames={frames} />
}
```

`typeof window === 'undefined'` guard keeps heavy module out of SSR/server bundle.
One of few legit `useEffect` uses: real side effect (load external module) triggered by flag, not state sync.