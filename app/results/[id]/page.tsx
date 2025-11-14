"use client"

import { useEffect, useState, Suspense } from "react"
import { useRouter, useParams, useSearchParams } from "next/navigation"
import Link from "next/link"
import { storageService, type User } from "@/lib/storage-service"
import { testData, type TestContent } from "@/lib/test-data"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import DashboardHeader from "@/components/dashboard-header"
import { RotateCcw, Home, Check, X } from "lucide-react"

function ResultsContent() {
  const router = useRouter()
  const params = useParams()
  const searchParams = useSearchParams()
  const testId = params.id as string

  const score = Number.parseInt(searchParams.get("score") || "0")
  const total = Number.parseInt(searchParams.get("total") || "0")
  const percentage = total > 0 ? Math.round((score / total) * 100) : 0

  const [user, setUser] = useState<User | null>(null)
  const [test, setTest] = useState<TestContent | null>(null)
  const [answers, setAnswers] = useState<Record<string, string>>({})
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const currentUser = storageService.getCurrentUser()
    if (!currentUser) {
      router.push("/login")
      return
    }
    setUser(currentUser)

    const foundTest = testData.find((t) => t.id === testId)
    if (!foundTest) {
      router.push("/dashboard")
      return
    }
    setTest(foundTest)

    const history = storageService.getUserHistory(currentUser.id)
    const lastResult = history[history.length - 1]
    if (lastResult && lastResult.testId === testId) {
      setAnswers(lastResult.answers)
    }

    setIsLoading(false)
  }, [router, testId])

  if (isLoading || !user || !test) {
    return (
      <main className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-muted-foreground">Yuklanmoqda...</div>
      </main>
    )
  }

  const isPassed = percentage >= 60

  return (
    <main className="min-h-screen bg-background">
      <DashboardHeader user={user} />

      <div className="max-w-3xl mx-auto px-4 md:px-6 py-8 space-y-6 animate-fade-in">
        {/* Score Card */}
        <Card
          className={`border-2 ${isPassed ? "border-green-200 bg-green-50/50" : "border-yellow-200 bg-yellow-50/50"}`}
        >
          <CardContent className="p-8">
            <div className="text-center space-y-4">
              <div className="text-5xl font-bold">{percentage}%</div>
              <h2 className="text-2xl font-bold">
                {isPassed ? "Testni muvaffaqiyatli yakunladingiz!" : "Keyingi safar yanada yaxshi natija kutmoqda!"}
              </h2>
              <p className="text-lg text-muted-foreground">
                {total} ta savoldan {score} tasiga to'g'ri javob berdingiz.
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Stats Grid */}
        <div className="grid grid-cols-3 gap-3">
          <Card className="border border-border">
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold text-green-600">{score}</div>
              <div className="text-xs text-muted-foreground mt-1">To'g'ri</div>
            </CardContent>
          </Card>
          <Card className="border border-border">
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold text-red-600">{total - score}</div>
              <div className="text-xs text-muted-foreground mt-1">Noto'g'ri</div>
            </CardContent>
          </Card>
          <Card className="border border-border">
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold text-primary">{percentage}%</div>
              <div className="text-xs text-muted-foreground mt-1">Foiz</div>
            </CardContent>
          </Card>
        </div>

        {/* Review Section */}
        <div className="space-y-4">
          <h3 className="text-xl font-bold">Javoblar ko'rikmasi</h3>

          <div className="space-y-3">
            {test.questions.map((question, idx) => {
              const userAnswer = answers[question.id]
              const isCorrect = userAnswer === question.correct
              const userAnswerText = question.options.find((opt) => opt.key === userAnswer)?.text
              const correctAnswerText = question.options.find((opt) => opt.key === question.correct)?.text

              return (
                <Card
                  key={question.id}
                  className={`border-l-4 ${
                    isCorrect ? "border-l-green-500 bg-green-50/50" : "border-l-red-500 bg-red-50/50"
                  }`}
                >
                  <CardContent className="p-4">
                    <div className="flex gap-3">
                      <div className="flex-shrink-0">
                        {isCorrect ? (
                          <div className="w-6 h-6 rounded-full bg-green-500 text-white flex items-center justify-center">
                            <Check className="w-3.5 h-3.5" />
                          </div>
                        ) : (
                          <div className="w-6 h-6 rounded-full bg-red-500 text-white flex items-center justify-center">
                            <X className="w-3.5 h-3.5" />
                          </div>
                        )}
                      </div>
                      <div className="flex-1 space-y-2 text-sm">
                        <p className="font-medium">{question.text}</p>
                        <p className="text-muted-foreground">
                          Sizning javobingiz:{" "}
                          <span className="font-medium">
                            {userAnswer}. {userAnswerText}
                          </span>
                        </p>
                        {!isCorrect && (
                          <p className="text-muted-foreground">
                            To'g'ri javob:{" "}
                            <span className="font-medium text-green-700">
                              {question.correct}. {correctAnswerText}
                            </span>
                          </p>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-2 justify-center pt-4">
          <Link href="/dashboard">
            <Button variant="outline" className="gap-2 hover:bg-accent active:bg-accent/80 active:scale-[0.98] transition-all duration-200">
              <Home className="w-4 h-4" />
              Bosh sahifa
            </Button>
          </Link>
          <Link href={`/test/${testId}`}>
            <Button className="gap-2 hover:shadow-md active:scale-[0.98] transition-all duration-200">
              <RotateCcw className="w-4 h-4" />
              Qayta topshirish
            </Button>
          </Link>
        </div>
      </div>
    </main>
  )
}

export default function ResultsPage() {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen bg-background flex items-center justify-center">
          <div className="text-muted-foreground">Yuklanmoqda...</div>
        </main>
      }
    >
      <ResultsContent />
    </Suspense>
  )
}
