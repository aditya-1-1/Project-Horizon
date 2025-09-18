"use client"

import { useState, useCallback } from "react"
import { ApiClient } from "@/lib/api-client"

interface OptimizationRequest {
  section: string
  trains: Array<{
    id: string
    currentSpeed: number
    position: number
    destination: string
  }>
  constraints?: {
    maxDelay: number
    priorityTrains: string[]
    safetyBuffer: number
  }
}

interface OptimizationResult {
  trainId: string
  currentSpeed: number
  recommendedSpeed: number
  recommendedAction: "maintain" | "accelerate" | "decelerate" | "stop" | "reroute"
  reasoning: string
  estimatedDelay: number
  safetyScore: number
}

interface OptimizationSummary {
  totalTrains: number
  trainsOptimized: number
  averageSafetyScore: number
  totalDelayReduction: number
  processingTimeMs: number
  confidence: number
}

export function useAIOptimization() {
  const [isOptimizing, setIsOptimizing] = useState(false)
  const [results, setResults] = useState<OptimizationResult[]>([])
  const [summary, setSummary] = useState<OptimizationSummary | null>(null)
  const [error, setError] = useState<string | null>(null)

  const optimize = useCallback(async (request: OptimizationRequest) => {
    setIsOptimizing(true)
    setError(null)
    setResults([])
    setSummary(null)

    try {
      const response = await ApiClient.optimizeSection(request)

      if (response.success && response.data) {
        setResults(response.data.optimizationResults)
        setSummary(response.data.summary)
      } else {
        throw new Error(response.error || "Optimization failed")
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unknown error")
    } finally {
      setIsOptimizing(false)
    }
  }, [])

  const reset = useCallback(() => {
    setResults([])
    setSummary(null)
    setError(null)
  }, [])

  return {
    optimize,
    reset,
    isOptimizing,
    results,
    summary,
    error,
    hasResults: results.length > 0,
  }
}
