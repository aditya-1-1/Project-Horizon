"use client"

import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Switch } from "@/components/ui/switch"
import { Map, Box, Zap, Filter, Brain } from "lucide-react"
import { useDashboard } from "@/contexts/dashboard-context"

export function ViewControls() {
  const { state, actions } = useDashboard()

  return (
    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-4 bg-card rounded-lg border">
      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
        <div className="flex items-center gap-2">
          <label className="text-sm font-medium text-foreground">Section:</label>
          <Select value={state.selectedSection} onValueChange={actions.setSection}>
            <SelectTrigger className="w-48">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="mumbai-delhi">Mumbai - Delhi Corridor</SelectItem>
              <SelectItem value="chennai-kolkata">Chennai - Kolkata Route</SelectItem>
              <SelectItem value="bangalore-hyderabad">Bangalore - Hyderabad Line</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-muted-foreground" />
            <label className="text-sm">Critical Only:</label>
            <Switch
              checked={state.filters.showCriticalOnly}
              onCheckedChange={(checked) => actions.setFilters({ showCriticalOnly: checked })}
            />
          </div>

          <Badge
            variant={state.realTimeStatus.connected ? "default" : "destructive"}
            className="text-xs bg-chart-5 text-white"
          >
            {state.realTimeStatus.connected ? "LIVE" : "OFFLINE"}
          </Badge>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <Button
          variant={state.activeView === "2d" ? "default" : "outline"}
          size="sm"
          className="gap-2"
          onClick={() => actions.setView("2d")}
        >
          <Map className="w-4 h-4" />
          2D Map
        </Button>
        <Button
          variant={state.activeView === "3d" ? "default" : "outline"}
          size="sm"
          className="gap-2"
          onClick={() => actions.setView("3d")}
        >
          <Box className="w-4 h-4" />
          3D View
        </Button>
        <Button
          variant={state.aiEngine.isActive ? "default" : "outline"}
          size="sm"
          className="gap-2"
          onClick={actions.toggleAI}
        >
          {state.aiEngine.isActive ? <Brain className="w-4 h-4" /> : <Zap className="w-4 h-4" />}
          {state.aiEngine.isActive ? "AI Active" : "Activate AI"}
        </Button>
      </div>
    </div>
  )
}
