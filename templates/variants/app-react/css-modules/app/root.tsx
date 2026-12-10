import type { PropsWithChildren } from 'react'
import { Links, Meta, Outlet, Scripts, ScrollRestoration } from 'react-router'

import { QueryProvider } from '@/lib/query/providers'
import { UiStoreProvider } from '@/stores/ui-store-provider'

import './styles/global.css'

// Wraps every route — the document shell.
export const Layout = ({ children }: PropsWithChildren) => (
  <html lang="en">
    <head>
      <meta charSet="utf-8" />
      <meta content="width=device-width, initial-scale=1" name="viewport" />
      <Meta />
      <Links />
    </head>
    <body>
      {children}
      <ScrollRestoration />
      <Scripts />
    </body>
  </html>
)

// App-wide providers live here, once.
const App = () => (
  <QueryProvider>
    <UiStoreProvider>
      <Outlet />
    </UiStoreProvider>
  </QueryProvider>
)

export default App
