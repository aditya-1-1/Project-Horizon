import { type NextRequest, NextResponse } from "next/server"

// Mock analytics data
const generateAnalytics = () => {
  const now = new Date()
  const hourlyData = []

  // Generate last 24 hours of data
  for (let i = 23; i >= 0; i--) {
    const hour = new Date(now.getTime() - i * 60 * 60 * 1000)
    hourlyData.push({
      timestamp: hour.toISOString(),
      hour: hour.getHours(),
      trainsActive: Math.floor(Math.random() * 50) + 100,
      trainsDelayed: Math.floor(Math.random() * 20) + 5,
      averageDelay: Math.floor(Math.random() * 30) + 5,
      throughput: Math.floor(Math.random() * 50) + 120,
      efficiency: Math.floor(Math.random() * 20) + 80,
      criticalAlerts: Math.floor(Math.random() * 5),
    })
  }

  return {
    summary: {
      totalTrains: 1247,
      activeTrains: 1224,
      delayedTrains: 23,
      criticalAlerts: 3,
      averageDelay: 12.5,
      networkEfficiency: 94.2,
      throughputPerHour: 156,
    },
    hourlyData,
    sectionData: [
      {
        section: "Mumbai-Delhi Corridor",
        trainsActive: 45,
        efficiency: 96.2,
        throughput: 62,
        alerts: 1,
      },
      {
        section: "Chennai-Kolkata Route",
        trainsActive: 38,
        efficiency: 92.8,
        throughput: 48,
        alerts: 2,
      },
      {
        section: "Bangalore-Hyderabad Line",
        trainsActive: 29,
        efficiency: 98.1,
        throughput: 46,
        alerts: 0,
      },
    ],
    alerts: [
      {
        id: 1,
        type: "critical",
        title: "Potential Collision Risk",
        description: "Trains 12345 and 67890 on collision course at Junction A",
        timestamp: new Date(Date.now() - 2 * 60 * 1000).toISOString(),
        status: "active",
        section: "Mumbai-Delhi Corridor",
      },
      {
        id: 2,
        type: "warning",
        title: "Schedule Delay",
        description: "Express 11111 delayed by 15 minutes due to signal failure",
        timestamp: new Date(Date.now() - 5 * 60 * 1000).toISOString(),
        status: "active",
        section: "Chennai-Kolkata Route",
      },
      {
        id: 3,
        type: "info",
        title: "AI Optimization Complete",
        description: "Route optimization applied to Section B - 12% efficiency gain",
        timestamp: new Date(Date.now() - 8 * 60 * 1000).toISOString(),
        status: "resolved",
        section: "Mumbai-Delhi Corridor",
      },
    ],
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const section = searchParams.get("section")
    const timeRange = searchParams.get("timeRange") || "24h"

    const analytics = generateAnalytics()

    // Filter by section if provided
    if (section) {
      analytics.sectionData = analytics.sectionData.filter((s) =>
        s.section.toLowerCase().includes(section.toLowerCase()),
      )
      analytics.alerts = analytics.alerts.filter((a) => a.section.toLowerCase().includes(section.toLowerCase()))
    }

    return NextResponse.json({
      success: true,
      data: analytics,
      timestamp: new Date().toISOString(),
      timeRange,
    })
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        error: "Failed to fetch analytics data",
        message: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 },
    )
  }
}
