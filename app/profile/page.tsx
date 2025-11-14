"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { storageService, type User, type TestResult } from "@/lib/storage-service"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import DashboardHeader from "@/components/dashboard-header"
import { Home, BookOpen } from "lucide-react"

export default function ProfilePage() {
  const router = useRouter()
  const [user, setUser] = useState<User | null>(null)
  const [history, setHistory] = useState<TestResult[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const currentUser = storageService.getCurrentUser()
    if (!currentUser) {
      router.push("/login")
      return
    }
    setUser(currentUser)

    const userHistory = storageService.getUserHistory(currentUser.id)
    setHistory(userHistory)
    setIsLoading(false)
  }, [router])

  if (isLoading || !user) {
    return (
      <main className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-muted-foreground">Yuklanmoqda...</div>
      </main>
    )
  }

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    return date.toLocaleDateString("uz-UZ", {
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    })
  }

  const getGrade = (score: number, total: number) => {
    const percentage = (score / total) * 100
    if (percentage >= 90) return "A"
    if (percentage >= 80) return "B"
    if (percentage >= 70) return "C"
    if (percentage >= 60) return "D"
    return "F"
  }

  const avgScore =
    history.length > 0
      ? Math.round(history.reduce((sum, r) => sum + (r.score / r.totalQuestions) * 100, 0) / history.length)
      : 0

  return (
    <main className="min-h-screen bg-background">
      <DashboardHeader user={user} />

      <div className="max-w-3xl mx-auto px-4 md:px-6 py-8 space-y-8 animate-fade-in">
        {/* User Stats */}
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
          <Card className="border border-border">
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold">{user.name}</div>
              <div className="text-xs text-muted-foreground mt-1">Foydalanuvchi</div>
            </CardContent>
          </Card>
          <Card className="border border-border">
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold">{history.length}</div>
              <div className="text-xs text-muted-foreground mt-1">Testlar</div>
            </CardContent>
          </Card>
          <Card className="border border-border">
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold">{avgScore}%</div>
              <div className="text-xs text-muted-foreground mt-1">O'rtacha</div>
            </CardContent>
          </Card>
        </div>

        {/* History */}
        {history.length === 0 ? (
          <Card className="border border-border">
            <CardContent className="p-12 text-center space-y-4">
              <div className="w-16 h-16 mx-auto rounded-2xl bg-primary/10 text-primary flex items-center justify-center">
                <BookOpen className="w-8 h-8" />
              </div>
              <p className="text-lg text-muted-foreground">Hali hech qanday test tamomlangan emas</p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-3">
            <h3 className="text-lg font-bold">Test tarixi</h3>
            {history.map((result, idx) => {
              const percentage = (result.score / result.totalQuestions) * 100
              const grade = getGrade(result.score, result.totalQuestions)
              const isPassed = percentage >= 60

              return (
                <Link key={idx} href={`/test-review/${result.testId}?index=${idx}`}>
                  <Card
                    className={`border cursor-pointer hover:shadow-md active:scale-[0.98] active:shadow-sm transition-all duration-200 animate-slide-up ${
                      isPassed ? "border-green-200/50 hover:border-green-200 active:border-green-300" : "border-border hover:border-primary/30 active:border-primary/40"
                    }`}
                    style={{ animationDelay: `${idx * 50}ms` }}
                  >
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between gap-4">
                        <div className="flex-1 min-w-0">
                          <p className="font-medium truncate">{result.testTitle}</p>
                          <p className="text-xs text-muted-foreground">{formatDate(result.completedAt)}</p>
                        </div>
                        <div className="flex items-center gap-3">
                          <div className="text-right">
                            <div className="text-sm font-bold">
                              {result.score}/{result.totalQuestions}
                            </div>
                            <div className="text-xs text-muted-foreground">{percentage.toFixed(0)}%</div>
                          </div>
                          <div
                            className={`w-10 h-10 rounded-lg flex items-center justify-center font-bold text-white ${
                              isPassed ? "bg-green-500" : "bg-yellow-500"
                            }`}
                          >
                            {grade}
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              )
            })}
          </div>
        )}

        {/* Back */}
        <div className="flex justify-center">
          <Link href="/dashboard">
            <Button variant="outline" className="gap-2 hover:bg-accent active:bg-accent/80 active:scale-[0.98] transition-all duration-200">
              <Home className="w-4 h-4" />
              Bosh sahifa
            </Button>
          </Link>
        </div>
      </div>
    </main>
  )
}
