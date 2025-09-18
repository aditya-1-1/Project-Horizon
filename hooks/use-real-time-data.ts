"use client"

import { useState, useEffect, useCallback } from "react"
import { ApiClient } from "@/lib/api-client"

interface UseRealTimeDataOptions {
  interval?: number
  enabled?: boolean
  params?: Record<string, any>
}

export function useRealTimeData<T>(endpoint: string, options: UseRealTimeDataOptions = {}) {
  const { interval = 30000, enabled = true, params } = options

  const [data, setData] = useState<T | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null)

  const fetchData = useCallback(async () => {
    try {
      let response

      switch (endpoint) {
        case "trains":
          response = await ApiClient.getTrains(params)
          break
        case "analytics":
          response = await ApiClient.getAnalytics(params)
          break
        case "sections":
          response = await ApiClient.getSections()
          break
        default:
          throw new Error(`Unknown endpoint: ${endpoint}`)
      }

      if (response.success) {
        setData(response.data as T)
        setError(null)
        setLastUpdated(new Date())
      } else {
        throw new Error(response.error || "Failed to fetch data")
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unknown error")
    } finally {
      setIsLoading(false)
    }
  }, [endpoint, params])

  const mutate = useCallback(() => {
    setIsLoading(true)
    fetchData()
  }, [fetchData])

  useEffect(() => {
    if (!enabled) return

    // Initial fetch
    fetchData()

    // Set up interval for real-time updates
    const intervalId = setInterval(fetchData, interval)

    return () => clearInterval(intervalId)
  }, [fetchData, interval, enabled])

  return {
    data,
    error,
    isLoading,
    lastUpdated,
    mutate,
  }
}

// Specialized hooks for different data types
export function useTrainData(params?: { section?: string; status?: string }) {
  return useRealTimeData("trains", { params, interval: 15000 })
}

export function useAnalyticsData(params?: { section?: string; timeRange?: string }) {
  return useRealTimeData("analytics", { params, interval: 60000 })
}

export function useSectionData() {
  return useRealTimeData("sections", { interval: 120000 })
}
