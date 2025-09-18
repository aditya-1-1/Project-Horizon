"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Separator } from "@/components/ui/separator"
import { Zap, Brain, CheckCircle, AlertTriangle, Clock, TrendingUp } from "lucide-react"
import { useState } from "react"
import { ApiClient } from "@/lib/api-client"

interface AIOptimizationResult {
  trainId: string
  currentSpeed: number
  recommendedSpeed: number
  recommendedAction: "maintain" | "accelerate" | "decelerate" | "stop" | "reroute"
  reasoning: string
  estimatedDelay: number
  safetyScore: number
}

interface AIEngineState {
  status: "idle" | "analyzing" | "optimizing" | "complete"
  progress: number
  results: AIOptimizationResult[]
  summary: {
    totalTrains: number
    trainsOptimized: number
    averageSafetyScore: number
    totalDelayReduction: number
    processingTimeMs: number
    confidence: number
  } | null
  error: string | null
}

export function AIEnginePanel() {
  const [aiState, setAIState] = useState<AIEngineState>({
    status: "idle",
    progress: 0,
    results: [],
    summary: null,
    error: null,
  })

  const [selectedSection, setSelectedSection] = useState("mumbai-delhi")

  const runAIOptimization = async () => {
    setAIState((prev) => ({ ...prev, status: "analyzing", progress: 0, error: null }))

    try {
      // Simulate progressive analysis
      const progressSteps = [
        { progress: 20, message: "Analyzing current train positions..." },
        { progress: 40, message: "Detecting potential conflicts..." },
        { progress: 60, message: "Running genetic algorithm..." },
        { progress: 80, message: "Calculating optimal solutions..." },
        { progress: 100, message: "Optimization complete" },
      ]

      for (const step of progressSteps) {
        await new Promise((resolve) => setTimeout(resolve, 800))
        setAIState((prev) => ({ ...prev, progress: step.progress }))
      }

      setAIState((prev) => ({ ...prev, status: "optimizing" }))

      // Mock train data for optimization
      const mockTrainData = {
        section: selectedSection,
        trains: [
          { id: "12951", currentSpeed: 110, position: 0.3, destination: "New Delhi" },
          { id: "12002", currentSpeed: 85, position: 0.7, destination: "Mumbai Central" },
          { id: "12259", currentSpeed: 120, position: 0.5, destination: "Sealdah" },
          { id: "12204", currentSpeed: 45, position: 0.8, destination: "Saharsa" },
        ],
        constraints: {
          maxDelay: 30,
          priorityTrains: ["12951"],
          safetyBuffer: 5,
        },
      }

      const response = await ApiClient.optimizeSection(mockTrainData)

      if (response.success && response.data) {
        setAIState((prev) => ({
          ...prev,
          status: "complete",
          results: response.data.optimizationResults,
          summary: response.data.summary,
        }))
      } else {
        throw new Error(response.error || "Optimization failed")
      }
    } catch (error) {
      setAIState((prev) => ({
        ...prev,
        status: "idle",
        error: error instanceof Error ? error.message : "Unknown error",
      }))
    }
  }

  const resetAI = () => {
    setAIState({
      status: "idle",
      progress: 0,
      results: [],
      summary: null,
      error: null,
    })
  }

  const getActionIcon = (action: string) => {
    switch (action) {
      case "stop":
        return <AlertTriangle className="w-4 h-4 text-destructive" />
      case "accelerate":
        return <TrendingUp className="w-4 h-4 text-chart-5" />
      case "decelerate":
        return <Clock className="w-4 h-4 text-secondary" />
      default:
        return <CheckCircle className="w-4 h-4 text-muted-foreground" />
    }
  }

  const getActionColor = (action: string) => {
    switch (action) {
      case "stop":
        return "destructive"
      case "accelerate":
        return "default"
      case "decelerate":
        return "secondary"
      default:
        return "outline"
    }
  }

  return (
    <Card className="bg-card">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Brain className="w-5 h-5 text-primary" />
          AI Optimization Engine
          <Badge variant={aiState.status === "complete" ? "default" : "secondary"} className="ml-auto">
            {aiState.status.toUpperCase()}
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Control Panel */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="space-y-1">
              <p className="text-sm font-medium">Current Section</p>
              <p className="text-xs text-muted-foreground">Mumbai - Delhi Corridor</p>
            </div>
            <div className="flex gap-2">
              {aiState.status === "idle" && (
                <Button onClick={runAIOptimization} className="gap-2">
                  <Zap className="w-4 h-4" />
                  Run Optimization
                </Button>
              )}
              {aiState.status !== "idle" && aiState.status !== "complete" && (
                <Button disabled className="gap-2">
                  <Brain className="w-4 h-4 animate-pulse" />
                  Processing...
                </Button>
              )}
              {aiState.status === "complete" && (
                <Button onClick={resetAI} variant="outline">
                  Reset
                </Button>
              )}
            </div>
          </div>

          {/* Progress Bar */}
          {(aiState.status === "analyzing" || aiState.status === "optimizing") && (
            <div className="space-y-2">
              <Progress value={aiState.progress} className="h-2" />
              <p className="text-xs text-muted-foreground text-center">
                {aiState.progress < 100 ? "Analyzing train network..." : "Optimization complete"}
              </p>
            </div>
          )}

          {/* Error Display */}
          {aiState.error && (
            <div className="p-3 bg-destructive/10 border border-destructive/20 rounded-lg">
              <p className="text-sm text-destructive">{aiState.error}</p>
            </div>
          )}
        </div>

        {/* Results Summary */}
        {aiState.summary && (
          <div className="space-y-4">
            <Separator />
            <div>
              <h4 className="text-sm font-medium mb-3">Optimization Summary</h4>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Trains Analyzed:</span>
                    <span className="font-medium">{aiState.summary.totalTrains}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Optimized:</span>
                    <span className="font-medium text-primary">{aiState.summary.trainsOptimized}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Safety Score:</span>
                    <span className="font-medium text-chart-5">{aiState.summary.averageSafetyScore}%</span>
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Delay Reduction:</span>
                    <span className="font-medium text-chart-5">+{aiState.summary.totalDelayReduction}min</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Processing Time:</span>
                    <span className="font-medium">{aiState.summary.processingTimeMs}ms</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Confidence:</span>
                    <span className="font-medium">{aiState.summary.confidence}%</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Optimization Results */}
        {aiState.results.length > 0 && (
          <div className="space-y-4">
            <Separator />
            <div>
              <h4 className="text-sm font-medium mb-3">Recommended Actions</h4>
              <div className="space-y-3">
                {aiState.results.map((result) => (
                  <div key={result.trainId} className="p-3 border border-border rounded-lg space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        {getActionIcon(result.recommendedAction)}
                        <span className="text-sm font-medium">Train #{result.trainId}</span>
                      </div>
                      <Badge variant={getActionColor(result.recommendedAction) as any} className="text-xs">
                        {result.recommendedAction.toUpperCase()}
                      </Badge>
                    </div>

                    <div className="grid grid-cols-2 gap-4 text-xs">
                      <div>
                        <span className="text-muted-foreground">Current Speed:</span>
                        <span className="ml-2 font-medium">{result.currentSpeed} km/h</span>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Recommended:</span>
                        <span className="ml-2 font-medium">{result.recommendedSpeed} km/h</span>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Safety Score:</span>
                        <span className="ml-2 font-medium text-chart-5">{result.safetyScore}%</span>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Delay Impact:</span>
                        <span
                          className={`ml-2 font-medium ${
                            result.estimatedDelay > 0 ? "text-secondary" : "text-chart-5"
                          }`}
                        >
                          {result.estimatedDelay > 0 ? "+" : ""}
                          {result.estimatedDelay}min
                        </span>
                      </div>
                    </div>

                    <p className="text-xs text-muted-foreground">{result.reasoning}</p>

                    {result.recommendedAction !== "maintain" && (
                      <div className="flex gap-2 pt-2">
                        <Button size="sm" className="text-xs h-7">
                          Apply
                        </Button>
                        <Button size="sm" variant="outline" className="text-xs h-7 bg-transparent">
                          Review
                        </Button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* AI Engine Status */}
        <div className="space-y-2">
          <Separator />
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>Algorithm: Genetic Algorithm v2.1.0</span>
            <span>Last run: {aiState.status === "complete" ? "Just now" : "Never"}</span>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
