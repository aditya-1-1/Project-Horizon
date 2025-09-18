"use client"

import type React from "react"
import { createContext, useContext, useReducer, useEffect } from "react"
import { ApiClient } from "@/lib/api-client"

interface Train {
  id: string
  name: string
  number: string
  currentLocation: {
    latitude: number
    longitude: number
    station: string
  }
  destination: string
  status: "on-time" | "delayed" | "critical"
  speed: number
  delay: number
}

interface Alert {
  id: number
  type: "critical" | "warning" | "info"
  title: string
  description: string
  timestamp: string
  status: "active" | "resolved"
  section: string
}

interface DashboardState {
  selectedSection: string
  activeView: "2d" | "3d"
  trains: Train[]
  alerts: Alert[]
  analytics: any
  aiEngine: {
    status: "idle" | "analyzing" | "optimizing" | "complete"
    results: any[]
    isActive: boolean
  }
  realTimeStatus: {
    connected: boolean
    lastUpdate: Date | null
    updateCount: number
  }
  filters: {
    showCriticalOnly: boolean
    trainStatus: string | null
  }
}

type DashboardAction =
  | { type: "SET_SECTION"; payload: string }
  | { type: "SET_VIEW"; payload: "2d" | "3d" }
  | { type: "UPDATE_TRAINS"; payload: Train[] }
  | { type: "UPDATE_ALERTS"; payload: Alert[] }
  | { type: "UPDATE_ANALYTICS"; payload: any }
  | { type: "SET_AI_STATUS"; payload: Partial<DashboardState["aiEngine"]> }
  | { type: "UPDATE_REAL_TIME_STATUS"; payload: Partial<DashboardState["realTimeStatus"]> }
  | { type: "SET_FILTERS"; payload: Partial<DashboardState["filters"]> }
  | { type: "DISMISS_ALERT"; payload: number }
  | { type: "APPLY_AI_RECOMMENDATION"; payload: { trainId: string; action: string } }

const initialState: DashboardState = {
  selectedSection: "mumbai-delhi",
  activeView: "2d",
  trains: [],
  alerts: [],
  analytics: null,
  aiEngine: {
    status: "idle",
    results: [],
    isActive: false,
  },
  realTimeStatus: {
    connected: false,
    lastUpdate: null,
    updateCount: 0,
  },
  filters: {
    showCriticalOnly: false,
    trainStatus: null,
  },
}

function dashboardReducer(state: DashboardState, action: DashboardAction): DashboardState {
  switch (action.type) {
    case "SET_SECTION":
      return { ...state, selectedSection: action.payload }
    case "SET_VIEW":
      return { ...state, activeView: action.payload }
    case "UPDATE_TRAINS":
      return {
        ...state,
        trains: action.payload,
        realTimeStatus: {
          ...state.realTimeStatus,
          connected: true,
          lastUpdate: new Date(),
          updateCount: state.realTimeStatus.updateCount + 1,
        },
      }
    case "UPDATE_ALERTS":
      return { ...state, alerts: action.payload }
    case "UPDATE_ANALYTICS":
      return { ...state, analytics: action.payload }
    case "SET_AI_STATUS":
      return {
        ...state,
        aiEngine: { ...state.aiEngine, ...action.payload },
      }
    case "UPDATE_REAL_TIME_STATUS":
      return {
        ...state,
        realTimeStatus: { ...state.realTimeStatus, ...action.payload },
      }
    case "SET_FILTERS":
      return {
        ...state,
        filters: { ...state.filters, ...action.payload },
      }
    case "DISMISS_ALERT":
      return {
        ...state,
        alerts: state.alerts.filter((alert) => alert.id !== action.payload),
      }
    case "APPLY_AI_RECOMMENDATION":
      // Handle AI recommendation application
      return state
    default:
      return state
  }
}

const DashboardContext = createContext<{
  state: DashboardState
  dispatch: React.Dispatch<DashboardAction>
  actions: {
    setSection: (section: string) => void
    setView: (view: "2d" | "3d") => void
    toggleAI: () => void
    applyAIRecommendation: (trainId: string, action: string) => void
    dismissAlert: (alertId: number) => void
    setFilters: (filters: Partial<DashboardState["filters"]>) => void
    refreshData: () => void
  }
} | null>(null)

export function DashboardProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(dashboardReducer, initialState)

  // Real-time data fetching
  useEffect(() => {
    const fetchData = async () => {
      try {
        // Fetch trains data
        const trainsResponse = await ApiClient.getTrains({
          section: state.selectedSection,
          status: state.filters.trainStatus || undefined,
        })
        if (trainsResponse.success && trainsResponse.data) {
          dispatch({ type: "UPDATE_TRAINS", payload: trainsResponse.data.data })
        }

        // Fetch analytics data
        const analyticsResponse = await ApiClient.getAnalytics({
          section: state.selectedSection,
        })
        if (analyticsResponse.success && analyticsResponse.data) {
          dispatch({ type: "UPDATE_ANALYTICS", payload: analyticsResponse.data.data })
          dispatch({ type: "UPDATE_ALERTS", payload: analyticsResponse.data.data.alerts })
        }
      } catch (error) {
        dispatch({
          type: "UPDATE_REAL_TIME_STATUS",
          payload: { connected: false },
        })
      }
    }

    // Initial fetch
    fetchData()

    // Set up real-time updates
    const interval = setInterval(fetchData, 15000) // 15 seconds

    return () => clearInterval(interval)
  }, [state.selectedSection, state.filters.trainStatus])

  // Actions
  const actions = {
    setSection: (section: string) => {
      dispatch({ type: "SET_SECTION", payload: section })
    },
    setView: (view: "2d" | "3d") => {
      dispatch({ type: "SET_VIEW", payload: view })
    },
    toggleAI: () => {
      const newStatus = state.aiEngine.isActive ? "idle" : "analyzing"
      dispatch({
        type: "SET_AI_STATUS",
        payload: { isActive: !state.aiEngine.isActive, status: newStatus },
      })
    },
    applyAIRecommendation: async (trainId: string, action: string) => {
      try {
        const response = await ApiClient.controlTrain(trainId, action)
        if (response.success) {
          dispatch({ type: "APPLY_AI_RECOMMENDATION", payload: { trainId, action } })
        }
      } catch (error) {
        console.error("Failed to apply AI recommendation:", error)
      }
    },
    dismissAlert: (alertId: number) => {
      dispatch({ type: "DISMISS_ALERT", payload: alertId })
    },
    setFilters: (filters: Partial<DashboardState["filters"]>) => {
      dispatch({ type: "SET_FILTERS", payload: filters })
    },
    refreshData: () => {
      // Trigger immediate data refresh
      dispatch({
        type: "UPDATE_REAL_TIME_STATUS",
        payload: { updateCount: state.realTimeStatus.updateCount + 1 },
      })
    },
  }

  return <DashboardContext.Provider value={{ state, dispatch, actions }}>{children}</DashboardContext.Provider>
}

export function useDashboard() {
  const context = useContext(DashboardContext)
  if (!context) {
    throw new Error("useDashboard must be used within a DashboardProvider")
  }
  return context
}
