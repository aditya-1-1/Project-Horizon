"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { AlertTriangle, Clock, CheckCircle, X, RefreshCw } from "lucide-react"
import { useAnalyticsData } from "@/hooks/use-real-time-data"
import { useState } from "react"

export function AlertsPanel() {
  const { data: analytics, isLoading, error, mutate } = useAnalyticsData()
  const [dismissedAlerts, setDismissedAlerts] = useState<number[]>([])

  const dismissAlert = (alertId: number) => {
    setDismissedAlerts((prev) => [...prev, alertId])
  }

  const alerts = analytics?.alerts?.filter((alert) => !dismissedAlerts.includes(alert.id)) || []

  const getAlertIcon = (type: string) => {
    switch (type) {
      case "critical":
        return <AlertTriangle className="w-4 h-4 text-destructive" />
      case "warning":
        return <Clock className="w-4 h-4 text-secondary" />
      case "info":
        return <CheckCircle className="w-4 h-4 text-chart-5" />
      default:
        return <AlertTriangle className="w-4 h-4 text-muted-foreground" />
    }
  }

  const getAlertVariant = (type: string) => {
    switch (type) {
      case "critical":
        return "destructive"
      case "warning":
        return "secondary"
      case "info":
        return "default"
      default:
        return "outline"
    }
  }

  const formatTimeAgo = (timestamp: string) => {
    const now = new Date()
    const alertTime = new Date(timestamp)
    const diffMs = now.getTime() - alertTime.getTime()
    const diffMins = Math.floor(diffMs / (1000 * 60))

    if (diffMins < 1) return "Just now"
    if (diffMins < 60) return `${diffMins} min ago`
    const diffHours = Math.floor(diffMins / 60)
    return `${diffHours}h ${diffMins % 60}m ago`
  }

  return (
    <Card className="bg-card">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-secondary" />
            Critical Alerts
            {alerts.length > 0 && (
              <Badge variant="secondary" className="ml-2">
                {alerts.length}
              </Badge>
            )}
          </CardTitle>
          <Button variant="ghost" size="sm" onClick={() => mutate()} disabled={isLoading}>
            <RefreshCw className={`w-4 h-4 ${isLoading ? "animate-spin" : ""}`} />
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {error && (
          <div className="p-3 bg-destructive/10 border border-destructive/20 rounded-lg">
            <p className="text-sm text-destructive">Failed to load alerts: {error}</p>
          </div>
        )}

        {isLoading && alerts.length === 0 && (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="p-3 border border-border rounded-lg animate-pulse">
                <div className="h-4 bg-muted rounded w-3/4 mb-2"></div>
                <div className="h-3 bg-muted rounded w-1/2"></div>
              </div>
            ))}
          </div>
        )}

        {alerts.length === 0 && !isLoading && !error && (
          <div className="text-center py-8">
            <CheckCircle className="w-12 h-12 text-chart-5 mx-auto mb-2" />
            <p className="text-sm text-muted-foreground">No active alerts</p>
            <p className="text-xs text-muted-foreground">All systems operating normally</p>
          </div>
        )}

        {alerts.map((alert) => (
          <div
            key={alert.id}
            className="p-3 border border-border rounded-lg space-y-2 transition-all duration-200 hover:bg-muted/30"
          >
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-2">
                {getAlertIcon(alert.type)}
                <Badge variant={getAlertVariant(alert.type) as any} className="text-xs">
                  {alert.type.toUpperCase()}
                </Badge>
                <Badge variant="outline" className="text-xs">
                  {alert.section}
                </Badge>
              </div>
              {alert.status === "active" && (
                <Button variant="ghost" size="sm" className="h-6 w-6 p-0" onClick={() => dismissAlert(alert.id)}>
                  <X className="w-3 h-3" />
                </Button>
              )}
            </div>

            <div>
              <h4 className="text-sm font-medium text-foreground">{alert.title}</h4>
              <p className="text-xs text-muted-foreground mt-1">{alert.description}</p>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-xs text-muted-foreground">{formatTimeAgo(alert.timestamp)}</span>
              {alert.status === "active" && alert.type === "critical" && (
                <Button size="sm" className="h-6 text-xs">
                  Apply AI Solution
                </Button>
              )}
            </div>
          </div>
        ))}

        <Button variant="outline" className="w-full bg-transparent" disabled={isLoading}>
          View All Alerts ({analytics?.alerts?.length || 0})
        </Button>
      </CardContent>
    </Card>
  )
}
