"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Box, Play, Pause, RotateCcw, Maximize2, Zap } from "lucide-react"
import { useEffect, useRef, useState } from "react"

interface SimulationState {
  isPlaying: boolean
  showConflict: boolean
  aiResolutionActive: boolean
  trains: {
    id: string
    name: string
    position: number
    speed: number
    status: "normal" | "conflict" | "resolved"
  }[]
}

export function ThreeDView() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const animationRef = useRef<number>()
  const [simulation, setSimulation] = useState<SimulationState>({
    isPlaying: true,
    showConflict: false,
    aiResolutionActive: false,
    trains: [
      { id: "train1", name: "Express 12345", position: 0.2, speed: 0.005, status: "normal" },
      { id: "train2", name: "Local 67890", position: 0.8, speed: -0.003, status: "normal" },
    ],
  })

  // 3D Canvas rendering with conflict simulation
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext("2d")
    if (!ctx) return

    const render = () => {
      // Clear canvas
      ctx.clearRect(0, 0, canvas.width, canvas.height)

      // Set canvas size
      canvas.width = canvas.offsetWidth
      canvas.height = canvas.offsetHeight

      // Draw railway track (3D perspective simulation)
      const trackY = canvas.height * 0.7
      const trackWidth = canvas.width * 0.8
      const trackStart = canvas.width * 0.1

      // Draw track base
      ctx.fillStyle = "#64748b"
      ctx.fillRect(trackStart, trackY, trackWidth, 8)

      // Draw railway ties
      for (let i = 0; i < 20; i++) {
        const x = trackStart + (trackWidth / 20) * i
        ctx.fillStyle = "#475569"
        ctx.fillRect(x - 2, trackY - 4, 4, 16)
      }

      // Draw rails
      ctx.fillStyle = "#374151"
      ctx.fillRect(trackStart, trackY + 1, trackWidth, 2)
      ctx.fillRect(trackStart, trackY + 5, trackWidth, 2)

      // Draw signals
      const signalPositions = [0.3, 0.7]
      signalPositions.forEach((pos) => {
        const x = trackStart + trackWidth * pos
        // Signal post
        ctx.fillStyle = "#374151"
        ctx.fillRect(x - 2, trackY - 40, 4, 40)
        // Signal light
        const signalColor = simulation.showConflict && !simulation.aiResolutionActive ? "#ef4444" : "#22c55e"
        ctx.fillStyle = signalColor
        ctx.beginPath()
        ctx.arc(x, trackY - 35, 6, 0, Math.PI * 2)
        ctx.fill()
      })

      // Draw trains
      simulation.trains.forEach((train) => {
        const x = trackStart + trackWidth * train.position
        const trainWidth = 60
        const trainHeight = 20

        // Train body
        let trainColor = "#3b82f6" // Blue for normal
        if (train.status === "conflict") trainColor = "#ef4444" // Red for conflict
        if (train.status === "resolved") trainColor = "#22c55e" // Green for resolved

        ctx.fillStyle = trainColor
        ctx.fillRect(x - trainWidth / 2, trackY - trainHeight - 8, trainWidth, trainHeight)

        // Train windows
        ctx.fillStyle = "#e5e7eb"
        for (let i = 0; i < 4; i++) {
          const windowX = x - trainWidth / 2 + 8 + i * 12
          ctx.fillRect(windowX, trackY - trainHeight - 4, 8, 8)
        }

        // Train label
        ctx.fillStyle = "#1f2937"
        ctx.font = "12px sans-serif"
        ctx.textAlign = "center"
        ctx.fillText(train.name, x, trackY - trainHeight - 15)

        // Speed indicator
        ctx.fillStyle = "#6b7280"
        ctx.font = "10px sans-serif"
        ctx.fillText(`${Math.abs(train.speed * 1000).toFixed(0)} km/h`, x, trackY + 25)
      })

      // Draw conflict warning if active
      if (simulation.showConflict && !simulation.aiResolutionActive) {
        ctx.fillStyle = "rgba(239, 68, 68, 0.2)"
        ctx.fillRect(trackStart + trackWidth * 0.4, trackY - 50, trackWidth * 0.2, 80)

        ctx.fillStyle = "#ef4444"
        ctx.font = "14px sans-serif"
        ctx.textAlign = "center"
        ctx.fillText("COLLISION RISK", canvas.width / 2, trackY - 60)
      }

      // Draw AI resolution indicator
      if (simulation.aiResolutionActive) {
        ctx.fillStyle = "rgba(34, 197, 94, 0.2)"
        ctx.fillRect(0, 0, canvas.width, canvas.height)

        ctx.fillStyle = "#22c55e"
        ctx.font = "16px sans-serif"
        ctx.textAlign = "center"
        ctx.fillText("AI OPTIMIZATION ACTIVE", canvas.width / 2, 30)
      }

      // Draw 3D perspective lines
      ctx.strokeStyle = "#9ca3af"
      ctx.lineWidth = 1
      ctx.setLineDash([5, 5])
      ctx.beginPath()
      ctx.moveTo(trackStart, trackY)
      ctx.lineTo(trackStart - 20, trackY + 40)
      ctx.moveTo(trackStart + trackWidth, trackY)
      ctx.lineTo(trackStart + trackWidth + 20, trackY + 40)
      ctx.stroke()
      ctx.setLineDash([])
    }

    const animate = () => {
      if (simulation.isPlaying) {
        setSimulation((prev) => {
          const newTrains = prev.trains.map((train) => {
            let newPosition = train.position + train.speed
            let newStatus = train.status

            // Boundary checks
            if (newPosition <= 0 || newPosition >= 1) {
              newPosition = Math.max(0, Math.min(1, newPosition))
            }

            // Conflict detection
            const otherTrain = prev.trains.find((t) => t.id !== train.id)
            if (otherTrain && Math.abs(newPosition - otherTrain.position) < 0.15 && !prev.aiResolutionActive) {
              newStatus = "conflict"
            } else if (prev.aiResolutionActive) {
              newStatus = "resolved"
            } else {
              newStatus = "normal"
            }

            return { ...train, position: newPosition, status: newStatus }
          })

          const hasConflict = newTrains.some((train) => train.status === "conflict")

          return {
            ...prev,
            trains: newTrains,
            showConflict: hasConflict,
          }
        })
      }

      render()
      animationRef.current = requestAnimationFrame(animate)
    }

    animate()

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current)
      }
    }
  }, [simulation.isPlaying, simulation.aiResolutionActive])

  const togglePlayPause = () => {
    setSimulation((prev) => ({ ...prev, isPlaying: !prev.isPlaying }))
  }

  const resetSimulation = () => {
    setSimulation({
      isPlaying: false,
      showConflict: false,
      aiResolutionActive: false,
      trains: [
        { id: "train1", name: "Express 12345", position: 0.2, speed: 0.005, status: "normal" },
        { id: "train2", name: "Local 67890", position: 0.8, speed: -0.003, status: "normal" },
      ],
    })
  }

  const activateAI = () => {
    setSimulation((prev) => ({
      ...prev,
      aiResolutionActive: true,
      trains: prev.trains.map((train) => ({
        ...train,
        speed: train.id === "train2" ? -0.001 : train.speed, // Slow down conflicting train
        status: "resolved",
      })),
    }))

    // Auto-deactivate AI after demonstration
    setTimeout(() => {
      setSimulation((prev) => ({ ...prev, aiResolutionActive: false }))
    }, 5000)
  }

  return (
    <Card className="bg-card">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <Box className="w-5 h-5 text-primary" />
            3D Digital Twin Simulation
          </CardTitle>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={resetSimulation}>
              <RotateCcw className="w-4 h-4" />
            </Button>
            <Button variant="outline" size="sm" onClick={togglePlayPause}>
              {simulation.isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            </Button>
            <Button variant="outline" size="sm">
              <Maximize2 className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="relative">
          <canvas
            ref={canvasRef}
            className="w-full h-96 bg-gradient-to-b from-sky-100 to-green-100 dark:from-slate-800 dark:to-slate-900 rounded-lg border"
            style={{ width: "100%", height: "384px" }}
          />

          {/* Simulation controls overlay */}
          <div className="absolute top-4 right-4 space-y-2">
            <Badge variant={simulation.showConflict ? "destructive" : "secondary"} className="text-xs">
              {simulation.showConflict ? "CONFLICT DETECTED" : "NORMAL OPERATION"}
            </Badge>
            {simulation.aiResolutionActive && (
              <Badge variant="default" className="text-xs bg-chart-5">
                AI RESOLVING
              </Badge>
            )}
          </div>

          {/* AI activation button */}
          {simulation.showConflict && !simulation.aiResolutionActive && (
            <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2">
              <Button onClick={activateAI} className="gap-2 bg-primary hover:bg-primary/90 animate-pulse">
                <Zap className="w-4 h-4" />
                Apply AI Resolution
              </Button>
            </div>
          )}
        </div>

        {/* Simulation stats */}
        <div className="mt-4 grid grid-cols-3 gap-4 text-sm">
          <div className="text-center">
            <div className="text-lg font-bold text-primary">{simulation.trains.length}</div>
            <div className="text-muted-foreground">Active Trains</div>
          </div>
          <div className="text-center">
            <div
              className={`text-lg font-bold ${
                simulation.showConflict
                  ? "text-destructive"
                  : simulation.aiResolutionActive
                    ? "text-chart-5"
                    : "text-primary"
              }`}
            >
              {simulation.showConflict ? "RISK" : simulation.aiResolutionActive ? "RESOLVED" : "SAFE"}
            </div>
            <div className="text-muted-foreground">Track Status</div>
          </div>
          <div className="text-center">
            <div className="text-lg font-bold text-chart-5">{simulation.aiResolutionActive ? "ACTIVE" : "STANDBY"}</div>
            <div className="text-muted-foreground">AI Engine</div>
          </div>
        </div>

        {/* Train details */}
        <div className="mt-4 space-y-2">
          <h4 className="text-sm font-medium">Train Status</h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
            {simulation.trains.map((train) => (
              <div key={train.id} className="flex items-center justify-between p-2 bg-muted/50 rounded text-sm">
                <div>
                  <div className="font-medium">{train.name}</div>
                  <div className="text-muted-foreground">Position: {(train.position * 100).toFixed(1)}%</div>
                </div>
                <Badge
                  variant={
                    train.status === "conflict" ? "destructive" : train.status === "resolved" ? "default" : "secondary"
                  }
                  className="text-xs"
                >
                  {train.status.toUpperCase()}
                </Badge>
              </div>
            ))}
          </div>
        </div>

        {/* Simulation description */}
        <div className="mt-4 p-3 bg-muted/30 rounded-lg text-sm">
          <p className="text-muted-foreground">
            <strong>3D Digital Twin Demo:</strong> This simulation shows two trains approaching each other on the same
            track. When a collision risk is detected, the AI engine can be activated to resolve the conflict by
            adjusting train speeds and schedules in real-time.
          </p>
        </div>
      </CardContent>
    </Card>
  )
}
