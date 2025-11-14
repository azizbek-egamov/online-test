"use client"

import { useEffect, useState } from "react"
import { useRouter, useParams } from "next/navigation"
import { storageService, type User } from "@/lib/storage-service"
import { testData, type TestContent } from "@/lib/test-data"
import DashboardHeader from "@/components/dashboard-header"
import TestReaderComponent from "@/components/test-reader"
import TestQuestionsComponent from "@/components/test-questions"

export default function TestPage() {
  const router = useRouter()
  const params = useParams()
  const testId = params.id as string

  const [user, setUser] = useState<User | null>(null)
  const [test, setTest] = useState<TestContent | null>(null)
  const [stage, setStage] = useState<"reading" | "questions">("reading")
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
    setIsLoading(false)
  }, [router, testId])

  if (isLoading || !user || !test) {
    return (
      <main className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-muted-foreground">Yuklanmoqda...</div>
      </main>
    )
  }

  return (
    <main className="min-h-screen bg-background">
      <DashboardHeader user={user} />

      {stage === "reading" ? (
        <TestReaderComponent test={test} onContinue={() => setStage("questions")} />
      ) : (
        <TestQuestionsComponent test={test} user={user} answers={answers} setAnswers={setAnswers} />
      )}
    </main>
  )
}
