import type { TouyubeAPI } from '../preload/index'

declare global {
  interface Window {
    api: TouyubeAPI
  }
}