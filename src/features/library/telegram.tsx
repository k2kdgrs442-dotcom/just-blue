import { useEffect } from 'react'
import { useRouter, useRouterState } from '@tanstack/react-router'

interface TelegramWebApp {
  initData?: string
  platform?: string
  ready: () => void
  expand: () => void
  BackButton?: {
    show: () => void
    hide: () => void
    onClick: (callback: () => void) => void
    offClick: (callback: () => void) => void
  }
  openTelegramLink: (url: string) => void
  downloadFile?: (options: { url: string; file_name: string }) => void
  isVersionAtLeast?: (version: string) => boolean
}

export function telegramApp() {
  if (typeof window === 'undefined') return undefined
  const app = (window as Window & { Telegram?: { WebApp?: TelegramWebApp } }).Telegram?.WebApp
  return app && (app.initData || (app.platform && app.platform !== 'unknown')) ? app : undefined
}

export function TelegramIntegration() {
  const router = useRouter()
  const pathname = useRouterState({ select: (state) => state.location.pathname })
  useEffect(() => {
    const app = telegramApp()
    app?.ready()
    app?.expand()
    if (app) document.documentElement.classList.add('in-telegram')

    const hash = new URLSearchParams(window.location.hash.slice(1))
    if (pathname !== '/admin' && (hash.has('invite_token') || hash.has('recovery_token'))) {
      window.location.replace('/admin' + window.location.hash)
    }
  }, [pathname])

  useEffect(() => {
    const back = telegramApp()?.BackButton
    if (!back || pathname === '/') return
    const handleBack = () => {
      if (router.history.canGoBack()) router.history.back()
      else if (pathname.startsWith('/materials/')) void router.navigate({ to: '/categories' })
      else void router.navigate({ to: '/' })
    }
    back.onClick(handleBack)
    back.show()
    return () => {
      back.offClick(handleBack)
      back.hide()
    }
  }, [router, pathname])

  return null
}
