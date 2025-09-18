"use client"

import { useDashboard } from "@/contexts/dashboard-context"
import { MapView } from "@/components/map-view"
import { ThreeDView } from "@/components/three-d-view"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

export function IntegratedDashboard() {
  const { state } = useDashboard()

  return (
    <div className="space-y-6">
      {/* System Status Overview */}
      <Card className="bg-card">
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Badge variant="default" className="bg-chart-5 text-white">
                {state.selectedSection.toUpperCase()}
              </Badge>
              <span className="text-sm text-muted-foreground">
             {state.trains?.length ?? 0} trains • {(state.alerts?.filter((a) => a.status === "active") ?? []).length} alerts
              </span>
            </div>
            <div className="flex items-center gap-2">
              <div
                className={`w-2 h-2 rounded-full ${
                  state.realTimeStatus.connected ? "bg-chart-5 animate-pulse" : "bg-destructive"
                }`}
              ></div>
              <span className="text-sm text-muted-foreground">
                {state.realTimeStatus.connected ? "Live Data" : "Disconnected"}
              </span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Integrated View Switcher */}
      <Tabs value={state.activeView} className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="2d">2D Network Map</TabsTrigger>
          <TabsTrigger value="3d">3D Digital Twin</TabsTrigger>
        </TabsList>
        <TabsContent value="2d" className="mt-6">
          <MapView />
        </TabsContent>
        <TabsContent value="3d" className="mt-6">
          <ThreeDView />
        </TabsContent>
      </Tabs>

      {/* Cross-system notifications */}
      {state.aiEngine.isActive && state.aiEngine.results.length > 0 && (
        <Card className="bg-primary/5 border-primary/20">
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <Badge variant="default" className="bg-primary">
                AI ACTIVE
              </Badge>
              <span className="text-sm">{state.aiEngine.results.length} optimization recommendations available</span>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
