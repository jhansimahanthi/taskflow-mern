import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { CircleCheck, CircleX, X } from 'lucide-react'
import { ToastContext } from './toastContext.js'

export function ToastProvider({ children }) {
  const [toast, setToast] = useState(null)
  const timer = useRef(null)
  const notify = useCallback((message, type = 'success') => {
    const id = Date.now()
    window.clearTimeout(timer.current)
    setToast({ message, type, id })
    timer.current = window.setTimeout(() => {
      setToast((current) => current?.id === id ? null : current)
    }, 4200)
  }, [])
  useEffect(() => () => window.clearTimeout(timer.current), [])
  const value = useMemo(() => ({ notify }), [notify])

  return (
    <ToastContext.Provider value={value}>
      {children}
      {toast && (
        <div className={`toast toast-${toast.type}`} role="status">
          {toast.type === 'error' ? <CircleX size={19} /> : <CircleCheck size={19} />}
          <span>{toast.message}</span>
          <button type="button" className="icon-button toast-close" aria-label="Dismiss notification" onClick={() => setToast(null)}>
            <X size={16} />
          </button>
        </div>
      )}
    </ToastContext.Provider>
  )
}
