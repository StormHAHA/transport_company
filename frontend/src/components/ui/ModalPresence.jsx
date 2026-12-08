import { createContext, useContext, useEffect, useState } from 'react'

const OpenContext = createContext(true)
export const useModalOpen = () => useContext(OpenContext)

const EXIT_MS = 200

// держит закрытое окно на экране, пока не закончится анимация ухода
export default function ModalPresence({ children }) {
  const [state, setState] = useState({ node: null, open: false, key: 0 })

  if (children && state.node !== children) {
    // новый key: повторно открытая форма начинается с чистого состояния
    setState({ node: children, open: true, key: state.open ? state.key : state.key + 1 })
  } else if (!children && state.open) {
    setState({ ...state, open: false })
  }

  useEffect(() => {
    if (state.open || !state.node) return
    const timer = setTimeout(() => setState((s) => (s.open ? s : { ...s, node: null })), EXIT_MS)
    return () => clearTimeout(timer)
  }, [state.open, state.node])

  if (!state.node) return null
  return (
    <OpenContext.Provider key={state.key} value={state.open}>
      {state.node}
    </OpenContext.Provider>
  )
}
