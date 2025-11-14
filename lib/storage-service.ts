// Storage service layer for data management
// Can be replaced with API calls later

export interface User {
  id: string
  name: string
  email: string
  createdAt: string
}

export interface TestResult {
  testId: string
  testTitle: string
  completedAt: string
  score: number
  totalQuestions: number
  answers: Record<string, string>
}

class StorageService {
  private sessionKey = "session_user"
  private historyPrefix = "user_history_"

  // Session Management
  getCurrentUser(): User | null {
    const session = localStorage.getItem(this.sessionKey)
    return session ? JSON.parse(session) : null
  }

  setCurrentUser(user: User): void {
    localStorage.setItem(this.sessionKey, JSON.stringify(user))
  }

  logout(): void {
    localStorage.removeItem(this.sessionKey)
  }

  // User Management
  createUser(name: string, email: string, password: string): User {
    const users = this.getAllUsers()
    const userExists = users.some((u) => u.email === email)
    if (userExists) {
      throw new Error("User already exists")
    }

    const newUser: User = {
      id: `user_${Date.now()}`,
      name,
      email,
      createdAt: new Date().toISOString(),
    }

    users.push(newUser)
    localStorage.setItem("all_users", JSON.stringify(users))
    // In real app, password would be hashed on backend
    return newUser
  }

  authenticateUser(email: string, password: string): User {
    const users = this.getAllUsers()
    const user = users.find((u) => u.email === email)
    if (!user) {
      throw new Error("User not found")
    }
    // In real app, password would be verified on backend
    return user
  }

  private getAllUsers(): User[] {
    const users = localStorage.getItem("all_users")
    return users ? JSON.parse(users) : []
  }

  // Test Results
  saveTestResult(userId: string, result: TestResult): void {
    const key = this.historyPrefix + userId
    const history = this.getUserHistory(userId)
    history.push(result)
    localStorage.setItem(key, JSON.stringify(history))
  }

  getUserHistory(userId: string): TestResult[] {
    const key = this.historyPrefix + userId
    const history = localStorage.getItem(key)
    return history ? JSON.parse(history) : []
  }

  getTestResult(userId: string, testId: string, index: number): TestResult | null {
    const history = this.getUserHistory(userId)
    return history[index] || null
  }
}

export const storageService = new StorageService()
