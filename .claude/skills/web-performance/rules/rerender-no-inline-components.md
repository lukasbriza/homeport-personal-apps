---
title: Don't define components inside components
impact: HIGH
tags: [rerender, components, remount]
---

## Define components at module scope, pass props

Component defined inside another = new component type every render. React remounts it: state + DOM destroyed, effects re-run. (Symptoms: input lose focus each keystroke, animations restart, scroll reset.)

**Incorrect — `Avatar` remounts on every render:**

```tsx
const UserProfile = ({ user, theme }: { user: User; theme: string }) => {
  const Avatar = () => <img src={user.avatarUrl} className={theme === 'dark' ? 'avatar-dark' : 'avatar-light'} />
  return (
    <div>
      <Avatar />
    </div>
  )
}
```

**Correct — hoist and pass props:**

```tsx
const Avatar = ({ src, theme }: { src: string; theme: string }) => (
  <img src={src} className={theme === 'dark' ? 'avatar-dark' : 'avatar-light'} />
)

const UserProfile = ({ user, theme }: { user: User; theme: string }) => (
  <div>
    <Avatar src={user.avatarUrl} theme={theme} />
  </div>
)
```