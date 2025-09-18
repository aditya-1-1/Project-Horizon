"use client"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Activity, Wifi, WifiOff, RefreshCw } from "lucide-react"
import { useTrainData, useAnalyticsData } from "@/hooks/use-real-time-data"
import { useState, useEffect } from "react"

export function RealTimeStatus() {
  const { data: trainData, isLoading: trainsLoading, error: trainsError } = useTrainData()
  const { data: analyticsData, isLoading: analyticsLoading, error: analyticsError } = useAnalyticsData()
  const [connectionStatus, setConnectionStatus] = useState<"connected" | "disconnected" | "reconnecting">("connected")
  const [lastUpdate, setLastUpdate] = useState<Date>(new Date())

  // Simulate connection status based on errors
  useEffect(() => {
    if (trainsError || analyticsError) {
      setConnectionStatus("disconnected")
    } else if (trainsLoading || analyticsLoading) {
      setConnectionStatus("reconnecting")
    } else {
      setConnectionStatus("connected")
      setLastUpdate(new Date())
    }
  }, [trainsError, analyticsError, trainsLoading, analyticsLoading])

  const getStatusIcon = () => {
    switch (connectionStatus) {
      case "connected":
        return <Wifi className="w-4 h-4 text-chart-5" />
      case "disconnected":
        return <WifiOff className="w-4 h-4 text-destructive" />
      case "reconnecting":
        return <RefreshCw className="w-4 h-4 text-secondary animate-spin" />
    }
  }

  const getStatusText = () => {
    switch (connectionStatus) {
      case "connected":
        return "Real-time Connected"
      case "disconnected":
        return "Connection Lost"
      case "reconnecting":
        return "Reconnecting..."
    }
  }

  const getStatusVariant = () => {
    switch (connectionStatus) {
      case "connected":
        return "default"
      case "disconnected":
        return "destructive"
      case "reconnecting":
        return "secondary"
    }
  }

  return (
    <div className="flex items-center gap-4 text-sm">
      <div className="flex items-center gap-2">
        <Activity className="w-4 h-4 text-chart-5" />
        <span className="text-muted-foreground">System Status:</span>
        <Badge variant="default" className="bg-chart-5 text-white">
          Operational
        </Badge>
      </div>

      <div className="flex items-center gap-2">
        {getStatusIcon()}
        <span className="text-muted-foreground">Data Feed:</span>
        <Badge variant={getStatusVariant() as any}>{getStatusText()}</Badge>
      </div>

      {connectionStatus === "connected" && (
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <span>Last update: {lastUpdate.toLocaleTimeString()}</span>
          <div className="w-2 h-2 bg-chart-5 rounded-full animate-pulse"></div>
        </div>
      )}

      {connectionStatus === "disconnected" && (
        <Button variant="outline" size="sm" className="h-6 text-xs bg-transparent">
          Retry Connection
        </Button>
      )}
    </div>
  )
}
