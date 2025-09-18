import { DashboardProvider } from "@/contexts/dashboard-context"
import { DashboardHeader } from "@/components/dashboard-header"
import { KPICards } from "@/components/kpi-cards"
import { ViewControls } from "@/components/view-controls"
import { IntegratedDashboard } from "@/components/integrated-dashboard"
import { AlertsPanel } from "@/components/alerts-panel"
import { AIEnginePanel } from "@/components/ai-engine-panel"
import { LiveDataFeed } from "@/components/live-data-feed"

export default function ProjectHorizonDashboard() {
  return (
    <DashboardProvider>
      <div className="min-h-screen bg-background">
        <DashboardHeader />

        <main className="container mx-auto px-4 py-6 space-y-6">
          {/* KPI Overview */}
          <KPICards />

          {/* View Controls */}
          <ViewControls />

          {/* Main Content Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
            {/* Integrated Dashboard Views */}
            <div className="lg:col-span-3">
              <IntegratedDashboard />
            </div>

            {/* Control Panels */}
            <div className="space-y-6">
              <AlertsPanel />
              <AIEnginePanel />
              <LiveDataFeed />
            </div>
          </div>
        </main>
      </div>
    </DashboardProvider>
  )
}
