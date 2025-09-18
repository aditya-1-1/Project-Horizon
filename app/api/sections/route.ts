import { type NextRequest, NextResponse } from "next/server"

const railwaySections = [
  {
    id: "mumbai-delhi",
    name: "Mumbai - Delhi Corridor",
    description: "Primary high-speed corridor connecting Mumbai and Delhi",
    length: 1384, // km
    stations: [
      { name: "Mumbai Central", code: "MMCT", latitude: 19.076, longitude: 72.8777 },
      { name: "Vadodara Junction", code: "BRC", latitude: 22.3072, longitude: 73.1812 },
      { name: "Ratlam Junction", code: "RTM", latitude: 23.3315, longitude: 75.0367 },
      { name: "Kota Junction", code: "KOTA", latitude: 25.2138, longitude: 75.8648 },
      { name: "New Delhi", code: "NDLS", latitude: 28.6431, longitude: 77.2197 },
    ],
    currentTrains: 45,
    maxCapacity: 60,
    efficiency: 96.2,
    throughput: 62,
    alerts: 1,
    status: "operational",
  },
  {
    id: "chennai-kolkata",
    name: "Chennai - Kolkata Route",
    description: "Eastern coastal railway connecting Chennai and Kolkata",
    length: 1662, // km
    stations: [
      { name: "Chennai Central", code: "MAS", latitude: 13.0827, longitude: 80.2707 },
      { name: "Vijayawada Junction", code: "BZA", latitude: 16.5062, longitude: 80.648 },
      { name: "Visakhapatnam", code: "VSKP", latitude: 17.7231, longitude: 83.3012 },
      { name: "Bhubaneswar", code: "BBS", latitude: 20.2961, longitude: 85.8245 },
      { name: "Howrah Junction", code: "HWH", latitude: 22.5726, longitude: 88.3639 },
    ],
    currentTrains: 38,
    maxCapacity: 50,
    efficiency: 92.8,
    throughput: 48,
    alerts: 2,
    status: "operational",
  },
  {
    id: "bangalore-hyderabad",
    name: "Bangalore - Hyderabad Line",
    description: "Southern India tech corridor railway line",
    length: 625, // km
    stations: [
      { name: "Bangalore City", code: "SBC", latitude: 12.9716, longitude: 77.5946 },
      { name: "Kolar Gold Fields", code: "KGF", latitude: 12.9519, longitude: 78.1278 },
      { name: "Anantapur", code: "ATP", latitude: 14.6819, longitude: 77.6006 },
      { name: "Kurnool City", code: "KRNT", latitude: 15.8281, longitude: 78.0373 },
      { name: "Hyderabad Deccan", code: "HYB", latitude: 17.385, longitude: 78.4867 },
    ],
    currentTrains: 29,
    maxCapacity: 40,
    efficiency: 98.1,
    throughput: 46,
    alerts: 0,
    status: "optimal",
  },
]

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const sectionId = searchParams.get("id")

    if (sectionId) {
      const section = railwaySections.find((s) => s.id === sectionId)
      if (!section) {
        return NextResponse.json({ success: false, error: "Section not found" }, { status: 404 })
      }
      return NextResponse.json({
        success: true,
        data: section,
        timestamp: new Date().toISOString(),
      })
    }

    return NextResponse.json({
      success: true,
      data: railwaySections,
      timestamp: new Date().toISOString(),
      total: railwaySections.length,
    })
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        error: "Failed to fetch section data",
        message: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 },
    )
  }
}
