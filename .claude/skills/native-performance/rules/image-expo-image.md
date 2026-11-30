---
title: Use expo-image for remote/large images
impact: MEDIUM
tags: [images, memory, caching]
---

## expo-image over RN Image

RN core `Image`: weak caching, decodes full resolution. Heavy memory in lists/galleries. `expo-image` adds disk+memory caching, `priority`, `contentFit`, `transition`, blurhash/placeholder. Downscales to layout size.

**Avoid:**

```tsx
import { Image } from 'react-native'
<Image source={{ uri }} style={styles.thumb} />
```

**Prefer:**

```tsx
import { Image } from 'expo-image'
<Image
  source={{ uri }}
  style={styles.thumb}
  contentFit="cover"
  cachePolicy="memory-disk"
  placeholder={blurhash}
  transition={150}
/>
```

In lists: size images to rendered box, set stable `cachePolicy`. Full-res decode per row = common cause of scroll jank and OOM.