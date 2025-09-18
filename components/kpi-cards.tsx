"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Train, Clock, TrendingUp, AlertTriangle, RefreshCw } from "lucide-react"
import { useAnalyticsData } from "@/hooks/use-real-time-data"
import { useEffect, useState } from "react"

export function KPICards() {
  const { data: analytics, isLoading, error, lastUpdated } = useAnalyticsData()
  const [updateIndicator, setUpdateIndicator] = useState(false)

  // Flash indicator when data updates
  useEffect(() => {
    if (lastUpdated) {
      setUpdateIndicator(true)
      const timer = setTimeout(() => setUpdateIndicator(false), 1000)
      return () => clearTimeout(timer)
    }
  }, [lastUpdated])

  const kpis = analytics?.summary
    ? [
        {
          title: "Active Trains",
          value: analytics.summary.activeTrains.toString(),
          change: `+${Math.floor(Math.random() * 20)} from last hour`,
          icon: Train,
          color: "text-primary",
          trend: "up",
        },
        {
          title: "Delayed Trains",
          value: analytics.summary.delayedTrains.toString(),
          change: `${analytics.summary.delayedTrains > 20 ? "+" : "-"}${Math.floor(Math.random() * 10)} from last hour`,
          icon: Clock,
          color: "text-secondary",
          trend: analytics.summary.delayedTrains > 20 ? "up" : "down",
        },
        {
          title: "Section Throughput",
          value: `${analytics.summary.throughputPerHour}/hr`,
          change: `+${(analytics.summary.networkEfficiency - 90).toFixed(1)}% efficiency`,
          icon: TrendingUp,
          color: "text-chart-5",
          trend: "up",
        },
        {
          title: "Critical Alerts",
          value: analytics.summary.criticalAlerts.toString(),
          change: `${Math.floor(Math.random() * 3)} resolved`,
          icon: AlertTriangle,
          color: "text-destructive",
          trend: "down",
        },
      ]
    : [
        {
          title: "Active Trains",
          value: "---",
          change: "Loading...",
          icon: Train,
          color: "text-muted-foreground",
          trend: "neutral",
        },
        {
          title: "Delayed Trains",
          value: "---",
          change: "Loading...",
          icon: Clock,
          color: "text-muted-foreground",
          trend: "neutral",
        },
        {
          title: "Section Throughput",
          value: "---/hr",
          change: "Loading...",
          icon: TrendingUp,
          color: "text-muted-foreground",
          trend: "neutral",
        },
        {
          title: "Critical Alerts",
          value: "---",
          change: "Loading...",
          icon: AlertTriangle,
          color: "text-muted-foreground",
          trend: "neutral",
        },
      ]

  if (error) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="bg-destructive/10 border-destructive/20 col-span-full">
          <CardContent className="p-4">
            <p className="text-sm text-destructive">Failed to load KPI data: {error}</p>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {/* Real-time status indicator */}
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">Network Overview</h2>
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <RefreshCw className={`w-4 h-4 ${updateIndicator ? "animate-spin text-primary" : ""}`} />
          <span>
            {lastUpdated ? `Updated ${lastUpdated.toLocaleTimeString()}` : isLoading ? "Loading..." : "No data"}
          </span>
          <div className={`w-2 h-2 rounded-full ${isLoading ? "bg-secondary animate-pulse" : "bg-chart-5"}`}></div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {kpis.map((kpi, index) => (
          <Card
            key={index}
            className={`bg-card transition-all duration-300 ${updateIndicator ? "ring-2 ring-primary/20" : ""}`}
          >
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">{kpi.title}</CardTitle>
              <div className="flex items-center gap-2">
                <kpi.icon className={`w-4 h-4 ${kpi.color}`} />
                {kpi.trend !== "neutral" && (
                  <Badge variant="outline" className="text-xs px-1">
                    {kpi.trend === "up" ? "↗" : "↘"}
                  </Badge>
                )}
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-foreground">{kpi.value}</div>
              <p className="text-xs text-muted-foreground mt-1">{kpi.change}</p>
              {isLoading && (
                <div className="mt-2 h-1 bg-muted rounded-full overflow-hidden">
                  <div className="h-full bg-primary animate-pulse"></div>
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}
