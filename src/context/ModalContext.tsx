'use client'
/**
 * ModalContext — global modal trigger system.
 * Lets the CommandPalette open modals on any page without prop-drilling.
 * Pages register their open-handlers on mount; the palette calls them.
 */
import { createContext, useContext, useRef, useCallback, ReactNode } from 'react'

type ModalType = 'guest' | 'task' | 'event' | 'expense' | 'shagun' | 'accommodation' | 'member'

interface ModalContextValue {
  register: (type: ModalType, handler: () => void) => () => void
  open: (type: ModalType) => void
}

const ModalContext = createContext<ModalContextValue>({
  register: () => () => {},
  open: () => {},
})

export function ModalProvider({ children }: { children: ReactNode }) {
  const handlers = useRef<Partial<Record<ModalType, () => void>>>({})

  const register = useCallback((type: ModalType, handler: () => void) => {
    handlers.current[type] = handler
    return () => { delete handlers.current[type] }
  }, [])

  const open = useCallback((type: ModalType) => {
    handlers.current[type]?.()
  }, [])

  return (
    <ModalContext.Provider value={{ register, open }}>
      {children}
    </ModalContext.Provider>
  )
}

export const useModalContext = () => useContext(ModalContext)
