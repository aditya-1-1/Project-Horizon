"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Activity, Train, Clock, MapPin } from "lucide-react"
import { useTrainData } from "@/hooks/use-real-time-data"
import { useState, useEffect } from "react"

interface LiveEvent {
  id: string
  timestamp: Date
  type: "train_update" | "delay" | "arrival" | "departure" | "alert"
  message: string
  trainId?: string
  severity: "info" | "warning" | "critical"
}

export function LiveDataFeed() {
  const { data: trainData, lastUpdated } = useTrainData()
  const [events, setEvents] = useState<LiveEvent[]>([])

  // Generate live events based on train data changes
  useEffect(() => {
    if (trainData && lastUpdated) {
  const trains = Array.isArray((trainData as any)?.data) ? (trainData as any).data : [];
  const newEvents: LiveEvent[] = trains.slice(0, 3).map((train: any, index: number) => ({
        id: `${train.id}-${Date.now()}-${index}`,
        timestamp: new Date(),
        type: train.status === "delayed" ? "delay" : train.speed > 100 ? "departure" : "train_update",
        message:
          train.status === "delayed"
            ? `${train.name} delayed by ${train.delay} minutes`
            : train.speed > 100
              ? `${train.name} departed from ${train.currentLocation.station}`
              : `${train.name} position updated - ${train.speed} km/h`,
        trainId: train.id,
        severity: train.status === "critical" ? "critical" : train.status === "delayed" ? "warning" : "info",
      }))

      setEvents((prev) => [...newEvents, ...prev].slice(0, 20)) // Keep last 20 events
    }
  }, [trainData, lastUpdated])

  const getEventIcon = (type: string) => {
    switch (type) {
      case "train_update":
        return <Train className="w-3 h-3" />
      case "delay":
        return <Clock className="w-3 h-3" />
      case "arrival":
      case "departure":
        return <MapPin className="w-3 h-3" />
      default:
        return <Activity className="w-3 h-3" />
    }
  }

  const getEventColor = (severity: string) => {
    switch (severity) {
      case "critical":
        return "text-destructive"
      case "warning":
        return "text-secondary"
      default:
        return "text-muted-foreground"
    }
  }

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" })
  }

  return (
    <Card className="bg-card">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Activity className="w-5 h-5 text-primary" />
          Live Data Feed
          <Badge variant="outline" className="ml-auto">
            Real-time
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-64">
          <div className="space-y-2">
            {events.length === 0 && (
              <div className="text-center py-8">
                <Activity className="w-8 h-8 text-muted-foreground mx-auto mb-2" />
                <p className="text-sm text-muted-foreground">Waiting for live updates...</p>
              </div>
            )}

            {events.map((event) => (
              <div key={event.id} className="flex items-start gap-3 p-2 rounded-lg hover:bg-muted/30 transition-colors">
                <div className={`mt-1 ${getEventColor(event.severity)}`}>{getEventIcon(event.type)}</div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-foreground">{event.message}</p>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-xs text-muted-foreground">{formatTime(event.timestamp)}</span>
                    {event.trainId && (
                      <Badge variant="outline" className="text-xs">
                        #{event.trainId}
                      </Badge>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  )
}
