"use client"

import { useSyncExternalStore } from "react"
import { isStill, subscribe } from "./motion"

// for components: re-renders when motion is switched. The server renders "motion on"; the head script has already set the real value on the client.
export const useStill = (): boolean => useSyncExternalStore(subscribe, isStill, () => false)
