import { useEffect } from 'react'

/** Sets the tab title while a page is open, then puts the previous title back. */
export function usePageTitle(title: string) {
  useEffect(() => {
    const previous = document.title
    document.title = title
    return () => {
      document.title = previous
    }
  }, [title])
}
