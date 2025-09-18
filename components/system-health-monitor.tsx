"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Activity, Database, Wifi, Brain, Map, Box } from "lucide-react"
import { useDashboard } from "@/contexts/dashboard-context"

export function SystemHealthMonitor() {
  const { state } = useDashboard()

  const systemComponents = [
    {
      name: "Real-time Data Feed",
      status: state.realTimeStatus.connected ? "operational" : "error",
      uptime: state.realTimeStatus.connected ? 99.8 : 0,
      icon: Wifi,
      lastUpdate: state.realTimeStatus.lastUpdate,
    },
    {
      name: "AI Optimization Engine",
      status: state.aiEngine.isActive ? "active" : "standby",
      uptime: 98.5,
      icon: Brain,
      lastUpdate: new Date(),
    },
    {
      name: "2D Map System",
      status: "operational",
      uptime: 99.9,
      icon: Map,
      lastUpdate: new Date(),
    },
    {
      name: "3D Digital Twin",
      status: "operational",
      uptime: 97.2,
      icon: Box,
      lastUpdate: new Date(),
    },
    {
      name: "Database Connection",
      status: state.trains.length > 0 ? "operational" : "warning",
      uptime: 99.1,
      icon: Database,
      lastUpdate: new Date(),
    },
  ]

  const getStatusColor = (status: string) => {
    switch (status) {
      case "operational":
      case "active":
        return "bg-chart-5"
      case "warning":
      case "standby":
        return "bg-secondary"
      case "error":
        return "bg-destructive"
      default:
        return "bg-muted-foreground"
    }
  }

  const getStatusText = (status: string) => {
    switch (status) {
      case "operational":
        return "OPERATIONAL"
      case "active":
        return "ACTIVE"
      case "standby":
        return "STANDBY"
      case "warning":
        return "WARNING"
      case "error":
        return "ERROR"
      default:
        return "UNKNOWN"
    }
  }

  return (
    <Card className="bg-card">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Activity className="w-5 h-5 text-primary" />
          System Health Monitor
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {systemComponents.map((component) => (
          <div key={component.name} className="space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <component.icon className="w-4 h-4 text-muted-foreground" />
                <span className="text-sm font-medium">{component.name}</span>
              </div>
              <Badge variant="outline" className={`text-xs ${getStatusColor(component.status)} text-white`}>
                {getStatusText(component.status)}
              </Badge>
            </div>
            <div className="space-y-1">
              <div className="flex justify-between text-xs text-muted-foreground">
                <span>Uptime</span>
                <span>{component.uptime}%</span>
              </div>
              <Progress value={component.uptime} className="h-1" />
            </div>
          </div>
        ))}

        <div className="pt-4 border-t border-border">
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Overall System Health</span>
            <Badge variant="default" className="bg-chart-5 text-white">
              HEALTHY
            </Badge>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
