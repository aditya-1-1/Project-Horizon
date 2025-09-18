import { type NextRequest, NextResponse } from "next/server"

// Mock train data - in production this would come from a real railway API
const mockTrains = [
  {
    id: "12951",
    name: "Rajdhani Express",
    number: "12951",
    route: "Mumbai Central - New Delhi",
    currentLocation: {
      latitude: 19.076,
      longitude: 72.8777,
      station: "Mumbai Central",
    },
    destination: "New Delhi",
    status: "on-time",
    speed: 110,
    delay: 0,
    nextStation: "Vadodara Junction",
    estimatedArrival: "2024-01-15T14:30:00Z",
    passengers: 1200,
    coaches: 18,
  },
  {
    id: "12002",
    name: "Shatabdi Express",
    number: "12002",
    route: "New Delhi - Mumbai Central",
    currentLocation: {
      latitude: 22.3072,
      longitude: 73.1812,
      station: "Vadodara Junction",
    },
    destination: "Mumbai Central",
    status: "delayed",
    speed: 85,
    delay: 15,
    nextStation: "Surat",
    estimatedArrival: "2024-01-15T16:45:00Z",
    passengers: 950,
    coaches: 12,
  },
  {
    id: "12259",
    name: "Duronto Express",
    number: "12259",
    route: "Mumbai Central - Sealdah",
    currentLocation: {
      latitude: 25.3176,
      longitude: 82.9739,
      station: "Varanasi Junction",
    },
    destination: "Sealdah",
    status: "on-time",
    speed: 120,
    delay: 0,
    nextStation: "Patna Junction",
    estimatedArrival: "2024-01-15T22:15:00Z",
    passengers: 1400,
    coaches: 22,
  },
  {
    id: "12204",
    name: "Garib Rath",
    number: "12204",
    route: "New Delhi - Saharsa",
    currentLocation: {
      latitude: 26.4499,
      longitude: 80.3319,
      station: "Kanpur Central",
    },
    destination: "Saharsa",
    status: "critical",
    speed: 45,
    delay: 45,
    nextStation: "Lucknow",
    estimatedArrival: "2024-01-15T18:30:00Z",
    passengers: 800,
    coaches: 16,
  },
]

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const section = searchParams.get("section")
    const status = searchParams.get("status")

    let filteredTrains = [...mockTrains]

    // Filter by section if provided
    if (section) {
      filteredTrains = filteredTrains.filter((train) => train.route.toLowerCase().includes(section.toLowerCase()))
    }

    // Filter by status if provided
    if (status) {
      filteredTrains = filteredTrains.filter((train) => train.status === status)
    }

    // Simulate real-time updates by slightly modifying positions
    const updatedTrains = filteredTrains.map((train) => ({
      ...train,
      currentLocation: {
        ...train.currentLocation,
        latitude: train.currentLocation.latitude + (Math.random() - 0.5) * 0.01,
        longitude: train.currentLocation.longitude + (Math.random() - 0.5) * 0.01,
      },
      speed: train.speed + Math.floor((Math.random() - 0.5) * 10),
      lastUpdated: new Date().toISOString(),
    }))

    return NextResponse.json({
      success: true,
      data: updatedTrains,
      timestamp: new Date().toISOString(),
      total: updatedTrains.length,
    })
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        error: "Failed to fetch train data",
        message: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 },
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { trainId, action } = body

    // Simulate train control actions
    const train = mockTrains.find((t) => t.id === trainId)
    if (!train) {
      return NextResponse.json({ success: false, error: "Train not found" }, { status: 404 })
    }

    let result = {}
    switch (action) {
      case "emergency_stop":
        result = { message: `Emergency stop initiated for ${train.name}`, speed: 0 }
        break
      case "speed_adjust":
        const newSpeed = body.speed || train.speed
        result = { message: `Speed adjusted to ${newSpeed} km/h for ${train.name}`, speed: newSpeed }
        break
      case "route_change":
        result = { message: `Route change initiated for ${train.name}`, newRoute: body.newRoute }
        break
      default:
        return NextResponse.json({ success: false, error: "Invalid action" }, { status: 400 })
    }

    return NextResponse.json({
      success: true,
      trainId,
      action,
      result,
      timestamp: new Date().toISOString(),
    })
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        error: "Failed to process train control action",
        message: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 },
    )
  }
}
