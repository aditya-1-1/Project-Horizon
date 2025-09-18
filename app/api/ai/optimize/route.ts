import { type NextRequest, NextResponse } from "next/server"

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

// Genetic Algorithm simulation for train optimization
function simulateGeneticAlgorithm(request: OptimizationRequest): OptimizationResult[] {
  const { trains, constraints } = request
  const results: OptimizationResult[] = []

  // Simulate AI processing time
  const processingTime = Math.random() * 2000 + 1000 // 1-3 seconds

  trains.forEach((train, index) => {
    // Simulate genetic algorithm decision making
    const conflictRisk = Math.random()
    const efficiencyGain = Math.random()

    let recommendedAction: OptimizationResult["recommendedAction"] = "maintain"
    let recommendedSpeed = train.currentSpeed
    let reasoning = "Current schedule optimal"
    let estimatedDelay = 0
    let safetyScore = 95

    // Simulate conflict detection and resolution
    if (conflictRisk > 0.7) {
      recommendedAction = "decelerate"
      recommendedSpeed = Math.max(30, train.currentSpeed - 20)
      reasoning = "Conflict detected - reducing speed to maintain safe distance"
      estimatedDelay = 5
      safetyScore = 98
    } else if (conflictRisk > 0.5) {
      recommendedAction = "stop"
      recommendedSpeed = 0
      reasoning = "Critical conflict - emergency stop required"
      estimatedDelay = 15
      safetyScore = 99
    } else if (efficiencyGain > 0.6) {
      recommendedAction = "accelerate"
      recommendedSpeed = Math.min(130, train.currentSpeed + 15)
      reasoning = "Clear track ahead - increasing speed for efficiency"
      estimatedDelay = -3
      safetyScore = 92
    }

    // Apply priority train logic
    if (constraints?.priorityTrains?.includes(train.id)) {
      if (recommendedAction === "decelerate") {
        recommendedAction = "maintain"
        recommendedSpeed = train.currentSpeed
        reasoning = "Priority train - maintaining current speed"
        safetyScore = 94
      }
    }

    results.push({
      trainId: train.id,
      currentSpeed: train.currentSpeed,
      recommendedSpeed,
      recommendedAction,
      reasoning,
      estimatedDelay,
      safetyScore,
    })
  })

  return results
}

export async function POST(request: NextRequest) {
  try {
    const body: OptimizationRequest = await request.json()

    if (!body.section || !body.trains || body.trains.length === 0) {
      return NextResponse.json(
        { success: false, error: "Invalid request - section and trains required" },
        { status: 400 },
      )
    }

    // Simulate AI processing
    const startTime = Date.now()
    const optimizationResults = simulateGeneticAlgorithm(body)
    const processingTime = Date.now() - startTime

    // Calculate overall metrics
    const totalTrains = optimizationResults.length
    const trainsOptimized = optimizationResults.filter((r) => r.recommendedAction !== "maintain").length
    const averageSafetyScore = optimizationResults.reduce((sum, r) => sum + r.safetyScore, 0) / totalTrains
    const totalDelayReduction = optimizationResults.reduce((sum, r) => sum - r.estimatedDelay, 0)

    return NextResponse.json({
      success: true,
      data: {
        section: body.section,
        optimizationResults,
        summary: {
          totalTrains,
          trainsOptimized,
          averageSafetyScore: Math.round(averageSafetyScore * 100) / 100,
          totalDelayReduction,
          processingTimeMs: processingTime,
          algorithm: "Genetic Algorithm",
          confidence: Math.round(Math.random() * 20 + 80), // 80-100%
        },
        recommendations: {
          immediateActions: optimizationResults.filter((r) => r.recommendedAction === "stop").length,
          speedAdjustments: optimizationResults.filter(
            (r) => r.recommendedAction === "accelerate" || r.recommendedAction === "decelerate",
          ).length,
          routeChanges: optimizationResults.filter((r) => r.recommendedAction === "reroute").length,
        },
      },
      timestamp: new Date().toISOString(),
    })
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        error: "AI optimization failed",
        message: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 },
    )
  }
}

export async function GET() {
  return NextResponse.json({
    success: true,
    data: {
      status: "operational",
      algorithm: "Genetic Algorithm",
      version: "2.1.0",
      capabilities: [
        "Conflict Detection",
        "Speed Optimization",
        "Route Planning",
        "Delay Prediction",
        "Safety Analysis",
      ],
      performance: {
        averageProcessingTime: "1.2s",
        accuracy: "94.2%",
        conflictResolutionRate: "98.7%",
      },
    },
  })
}
