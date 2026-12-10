import { $api } from '@/lib/api'

import styles from './breeds.module.css'

// Typed query hook — reads from the cache hydrated by the route loader.
export const Breeds = () => {
  const { data, isPending, error } = $api.useQuery('get', '/breeds', { params: { query: { limit: 5 } } })

  if (isPending) {
    return <p>Loading breeds…</p>
  }

  if (error) {
    return <p>Failed to load breeds.</p>
  }

  return (
    <ul className={styles.list}>
      {data.map((breed, index) => (
        <li key={breed.breed ?? index} className={styles.item}>
          {breed.breed}
        </li>
      ))}
    </ul>
  )
}
