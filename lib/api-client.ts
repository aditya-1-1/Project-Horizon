// API client utilities for Project Horizon

const API_BASE_URL = process.env.NODE_ENV === "production" ? "https://your-domain.com/api" : "/api"

export class ApiClient {
  private static async request<T>(
    endpoint: string,
    options: RequestInit = {},
  ): Promise<{ success: boolean; data?: T; error?: string }> {
    try {
      const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        headers: {
          "Content-Type": "application/json",
          ...options.headers,
        },
        ...options,
      })

      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.error || `HTTP ${response.status}`)
      }

      return result
    } catch (error) {
      console.error(`API request failed: ${endpoint}`, error)
      return {
        success: false,
        error: error instanceof Error ? error.message : "Unknown error",
      }
    }
  }

  // Train data methods
  static async getTrains(params?: { section?: string; status?: string }) {
    const searchParams = new URLSearchParams()
    if (params?.section) searchParams.set("section", params.section)
    if (params?.status) searchParams.set("status", params.status)

    const query = searchParams.toString()
    return this.request(`/trains${query ? `?${query}` : ""}`)
  }

  static async controlTrain(trainId: string, action: string, params?: any) {
    return this.request("/trains", {
      method: "POST",
      body: JSON.stringify({ trainId, action, ...params }),
    })
  }

  // Analytics methods
  static async getAnalytics(params?: { section?: string; timeRange?: string }) {
    const searchParams = new URLSearchParams()
    if (params?.section) searchParams.set("section", params.section)
    if (params?.timeRange) searchParams.set("timeRange", params.timeRange)

    const query = searchParams.toString()
    return this.request(`/analytics${query ? `?${query}` : ""}`)
  }

  // AI optimization methods
  static async optimizeSection(data: {
    section: string
    trains: Array<{
      id: string
      currentSpeed: number
      position: number
      destination: string
    }>
    constraints?: {
      maxDelay: number
      priorityTrains: string[]
      safetyBuffer: number
    }
  }) {
    return this.request("/ai/optimize", {
      method: "POST",
      body: JSON.stringify(data),
    })
  }

  static async getAIStatus() {
    return this.request("/ai/optimize")
  }

  // Section methods
  static async getSections() {
    return this.request("/sections")
  }

  static async getSection(id: string) {
    return this.request(`/sections?id=${id}`)
  }
}

// Real-time data hooks
export function useRealTimeData<T>(
  endpoint: string,
  interval = 30000, // 30 seconds
  params?: any,
) {
  // This would typically use SWR or React Query for real-time updates
  // For now, returning a simple structure
  return {
    data: null as T | null,
    error: null as string | null,
    isLoading: true,
    mutate: () => {},
  }
}
