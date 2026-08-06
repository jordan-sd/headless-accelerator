// UIKit
import UIkit from 'uikit'
import Icons from 'uikit/dist/js/uikit-icons'
import './scss/site.scss'
import Page from './templates/page'

// Suppress ResizeObserver errors in development
// This is a benign error that occurs with UI Kit components
if (process.env.NODE_ENV === 'development') {
  const resizeObserverErr = window.console.error
  window.console.error = (...args) => {
    const errorMessage = args[0]
    if (errorMessage?.includes?.('ResizeObserver loop')) {
      return
    }
    resizeObserverErr(...args)
  }
}

// loads the Icon plugin
UIkit.use(Icons)

// On DOM Load
document.addEventListener('DOMContentLoaded', async () => {
  // Service Worker Setup
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('/service-worker.js')
        .then(registration => {
          console.log('Service Worker is registered', registration)
        })
        .catch(err => {
          console.error('Registration failed:', err)
        })
    })
  }
})

// After assets and scripts load
window.addEventListener('load', () => {
  document.body.classList.add('loaded')

  return new Page()
})
