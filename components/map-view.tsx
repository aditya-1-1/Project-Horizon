"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { MapPin, Navigation, Maximize2, RefreshCw } from "lucide-react"
import { useState, useEffect } from "react"

interface Train {
  id: string
  name: string
  number: string
  position: { x: number; y: number }
  status: "on-time" | "delayed" | "critical"
  speed: number
  destination: string
  delay?: number
}

export function MapView() {
  const [selectedTrain, setSelectedTrain] = useState<Train | null>(null)
  const [trains, setTrains] = useState<Train[]>([
    {
      id: "1",
      name: "Rajdhani Express",
      number: "12951",
      position: { x: 25, y: 30 },
      status: "on-time",
      speed: 110,
      destination: "New Delhi",
    },
    {
      id: "2",
      name: "Shatabdi Express",
      number: "12002",
      position: { x: 50, y: 45 },
      status: "delayed",
      speed: 85,
      destination: "Mumbai Central",
      delay: 15,
    },
    {
      id: "3",
      name: "Duronto Express",
      number: "12259",
      position: { x: 70, y: 65 },
      status: "on-time",
      speed: 120,
      destination: "Sealdah",
    },
    {
      id: "4",
      name: "Garib Rath",
      number: "12204",
      position: { x: 35, y: 75 },
      status: "critical",
      speed: 45,
      destination: "Saharsa",
      delay: 45,
    },
    {
      id: "5",
      name: "Jan Shatabdi",
      number: "12023",
      position: { x: 80, y: 25 },
      status: "on-time",
      speed: 95,
      destination: "Chandigarh",
    },
  ])

  // Simulate train movement
  useEffect(() => {
    const interval = setInterval(() => {
      setTrains((prevTrains) =>
        prevTrains.map((train) => ({
          ...train,
          position: {
            x: (train.position.x + Math.random() * 2 - 1) % 100,
            y: (train.position.y + Math.random() * 2 - 1) % 100,
          },
        })),
      )
    }, 3000)

    return () => clearInterval(interval)
  }, [])

  const getStatusColor = (status: Train["status"]) => {
    switch (status) {
      case "on-time":
        return "bg-chart-5"
      case "delayed":
        return "bg-secondary"
      case "critical":
        return "bg-destructive"
      default:
        return "bg-muted-foreground"
    }
  }

  const getStatusText = (status: Train["status"]) => {
    switch (status) {
      case "on-time":
        return "On Time"
      case "delayed":
        return "Delayed"
      case "critical":
        return "Critical"
      default:
        return "Unknown"
    }
  }

  return (
    <Card className="bg-card">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <MapPin className="w-5 h-5 text-primary" />
            2D Network Map - Mumbai-Delhi Corridor
          </CardTitle>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm">
              <RefreshCw className="w-4 h-4" />
            </Button>
            <Button variant="outline" size="sm">
              <Maximize2 className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="relative h-96 bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-800 dark:to-slate-900 rounded-lg overflow-hidden border">
          {/* Railway lines */}
          <svg className="absolute inset-0 w-full h-full">
            <defs>
              <pattern id="railway" patternUnits="userSpaceOnUse" width="10" height="4">
                <rect width="10" height="2" fill="currentColor" className="text-muted-foreground/30" />
                <rect y="3" width="6" height="1" fill="currentColor" className="text-muted-foreground/50" />
              </pattern>
            </defs>
            {/* Main railway line */}
            <path d="M 50 20 Q 200 100 350 180 Q 500 260 650 340" stroke="url(#railway)" strokeWidth="8" fill="none" />
            {/* Branch lines */}
            <path d="M 150 80 Q 250 120 350 160" stroke="url(#railway)" strokeWidth="6" fill="none" />
            <path d="M 400 200 Q 500 240 600 280" stroke="url(#railway)" strokeWidth="6" fill="none" />
          </svg>

          {/* Stations */}
          <div className="absolute top-4 left-12 flex items-center gap-2">
            <div className="w-3 h-3 bg-foreground rounded-full"></div>
            <span className="text-xs font-medium">Mumbai Central</span>
          </div>
          <div className="absolute top-1/3 left-1/3 flex items-center gap-2">
            <div className="w-3 h-3 bg-foreground rounded-full"></div>
            <span className="text-xs font-medium">Vadodara</span>
          </div>
          <div className="absolute top-2/3 right-1/3 flex items-center gap-2">
            <div className="w-3 h-3 bg-foreground rounded-full"></div>
            <span className="text-xs font-medium">Kota</span>
          </div>
          <div className="absolute bottom-4 right-12 flex items-center gap-2">
            <div className="w-3 h-3 bg-foreground rounded-full"></div>
            <span className="text-xs font-medium">New Delhi</span>
          </div>

          {/* Train markers */}
          {trains.map((train) => (
            <div
              key={train.id}
              className="absolute transform -translate-x-1/2 -translate-y-1/2 cursor-pointer group"
              style={{
                left: `${Math.max(5, Math.min(95, train.position.x))}%`,
                top: `${Math.max(5, Math.min(95, train.position.y))}%`,
              }}
              onClick={() => setSelectedTrain(train)}
            >
              <div
                className={`w-4 h-4 ${getStatusColor(train.status)} rounded-full border-2 border-white shadow-lg transition-all duration-200 group-hover:scale-125`}
              >
                <div className="absolute inset-0 rounded-full animate-ping opacity-75 bg-current"></div>
              </div>

              {/* Train tooltip on hover */}
              <div className="absolute bottom-6 left-1/2 transform -translate-x-1/2 bg-popover border border-border rounded-lg p-2 shadow-lg opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none z-10 min-w-48">
                <div className="text-xs space-y-1">
                  <div className="font-medium">{train.name}</div>
                  <div className="text-muted-foreground">#{train.number}</div>
                  <div className="flex justify-between">
                    <span>Speed:</span>
                    <span>{train.speed} km/h</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Status:</span>
                    <Badge variant={train.status === "critical" ? "destructive" : "secondary"} className="text-xs">
                      {getStatusText(train.status)}
                    </Badge>
                  </div>
                  {train.delay && (
                    <div className="flex justify-between">
                      <span>Delay:</span>
                      <span className="text-secondary">{train.delay} min</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}

          {/* Map overlay info */}
          <div className="absolute top-4 right-4 bg-card/90 backdrop-blur-sm border border-border rounded-lg p-3 space-y-2">
            <div className="text-xs font-medium">Live Tracking</div>
            <div className="text-xs text-muted-foreground">{trains.length} trains active</div>
            <div className="text-xs text-muted-foreground">Updated: {new Date().toLocaleTimeString()}</div>
          </div>
        </div>

        {/* Legend and controls */}
        <div className="mt-4 flex items-center justify-between">
          <div className="flex items-center gap-6 text-sm">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-chart-5 rounded-full"></div>
              <span className="text-muted-foreground">
                On Time ({trains.filter((t) => t.status === "on-time").length})
              </span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-secondary rounded-full"></div>
              <span className="text-muted-foreground">
                Delayed ({trains.filter((t) => t.status === "delayed").length})
              </span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-destructive rounded-full"></div>
              <span className="text-muted-foreground">
                Critical ({trains.filter((t) => t.status === "critical").length})
              </span>
            </div>
          </div>
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <Navigation className="w-3 h-3" />
            <span>Real-time positioning</span>
          </div>
        </div>

        {/* Selected train details */}
        {selectedTrain && (
          <div className="mt-4 p-4 bg-muted/50 rounded-lg border">
            <div className="flex items-center justify-between mb-2">
              <h4 className="font-medium">{selectedTrain.name}</h4>
              <Button variant="ghost" size="sm" onClick={() => setSelectedTrain(null)} className="h-6 w-6 p-0">
                ×
              </Button>
            </div>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <span className="text-muted-foreground">Train Number:</span>
                <div className="font-medium">#{selectedTrain.number}</div>
              </div>
              <div>
                <span className="text-muted-foreground">Destination:</span>
                <div className="font-medium">{selectedTrain.destination}</div>
              </div>
              <div>
                <span className="text-muted-foreground">Current Speed:</span>
                <div className="font-medium">{selectedTrain.speed} km/h</div>
              </div>
              <div>
                <span className="text-muted-foreground">Status:</span>
                <Badge variant={selectedTrain.status === "critical" ? "destructive" : "secondary"} className="text-xs">
                  {getStatusText(selectedTrain.status)}
                  {selectedTrain.delay && ` (+${selectedTrain.delay}m)`}
                </Badge>
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
