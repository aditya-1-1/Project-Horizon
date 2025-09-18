import { Train } from "lucide-react"
import { RealTimeStatus } from "@/components/real-time-status"

export function DashboardHeader() {
  return (
    <header className="bg-card border-b border-border">
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex items-center justify-center w-10 h-10 bg-primary rounded-lg">
              <Train className="w-6 h-6 text-primary-foreground" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-foreground">Project Horizon</h1>
              <p className="text-sm text-muted-foreground">AI-Powered Rail Network Digital Twin</p>
            </div>
          </div>

          <RealTimeStatus />
        </div>
      </div>
    </header>
  )
}
