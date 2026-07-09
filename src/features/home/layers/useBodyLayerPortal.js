import { useLayoutEffect, useState } from 'react'

export function useBodyLayerPortal({ id, placement }) {
  const [container, setContainer] = useState(null)

  useLayoutEffect(() => {
    const element = document.createElement('div')
    element.id = id
    element.dataset.bodyLayer = id

    if (placement === 'first') {
      document.body.insertBefore(element, document.body.firstChild)
    } else {
      document.body.appendChild(element)
    }

    setContainer(element)

    return () => {
      element.remove()
      setContainer(null)
    }
  }, [id, placement])

  return container
}
