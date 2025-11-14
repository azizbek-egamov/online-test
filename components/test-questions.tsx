"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { storageService, type User } from "@/lib/storage-service"
import type { TestContent } from "@/lib/test-data"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { ChevronLeft, ChevronRight, Send } from "lucide-react"

interface TestQuestionsProps {
  test: TestContent
  user: User
  answers: Record<string, string>
  setAnswers: (answers: Record<string, string>) => void
}

export default function TestQuestionsComponent({ test, user, answers, setAnswers }: TestQuestionsProps) {
  const router = useRouter()
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0)

  const currentQuestion = test.questions[currentQuestionIndex]
  const allAnswered = test.questions.every((q) => answers[q.id])
  const progress = ((currentQuestionIndex + 1) / test.questions.length) * 100

  const handleSelectAnswer = (questionId: string, optionKey: string) => {
    setAnswers({
      ...answers,
      [questionId]: optionKey,
    })
  }

  const handleSubmit = () => {
    if (!allAnswered) return

    let correctCount = 0
    test.questions.forEach((q) => {
      if (answers[q.id] === q.correct) {
        correctCount++
      }
    })

    const result = {
      testId: test.id,
      testTitle: test.title,
      completedAt: new Date().toISOString(),
      score: correctCount,
      totalQuestions: test.questions.length,
      answers,
    }

    storageService.saveTestResult(user.id, result)
    router.push(`/results/${test.id}?score=${correctCount}&total=${test.questions.length}`)
  }

  const handlePrevious = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(currentQuestionIndex - 1)
    }
  }

  const handleNext = () => {
    if (currentQuestionIndex < test.questions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1)
    }
  }

  return (
    <div className="max-w-4xl mx-auto px-4 md:px-6 py-8 space-y-6 animate-fade-in">
      {/* Progress Bar */}
      <div className="space-y-2">
        <div className="flex justify-between items-center text-sm">
          <span className="font-medium text-muted-foreground">
            Savol {currentQuestionIndex + 1} / {test.questions.length}
          </span>
          <span className="font-medium text-muted-foreground">{Math.round(progress)}%</span>
        </div>
        <div className="h-1.5 bg-muted rounded-full overflow-hidden">
          <div className="h-full bg-primary transition-all duration-300" style={{ width: `${progress}%` }} />
        </div>
      </div>

      {/* Question Card */}
      <Card className="border border-border animate-scale-in">
        <CardHeader className="pb-4">
          <CardTitle className="text-2xl">{currentQuestion.text}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {currentQuestion.options.map((option) => {
            const isSelected = answers[currentQuestion.id] === option.key
            return (
              <button
                key={option.key}
                onClick={() => handleSelectAnswer(currentQuestion.id, option.key)}
                className={`w-full p-4 rounded-lg border-2 text-left transition-all duration-200 ${
                  isSelected 
                    ? "border-primary bg-primary/5 hover:bg-primary/10 active:bg-primary/15 active:scale-[0.98]" 
                    : "border-border hover:border-primary/50 hover:bg-accent/50 active:bg-accent/70 active:scale-[0.98] bg-background"
                }`}
              >
                <div className="flex items-start gap-3">
                  <div
                    className={`w-5 h-5 rounded border-2 flex items-center justify-center flex-shrink-0 mt-0.5 transition-all ${
                      isSelected ? "border-primary bg-primary" : "border-muted-foreground/30"
                    }`}
                  >
                    {isSelected && <div className="w-2 h-2 bg-primary-foreground rounded-full" />}
                  </div>
                  <div className="flex-1">
                    <span className="font-medium">{option.key}.</span>
                    <span className="ml-2">{option.text}</span>
                  </div>
                </div>
              </button>
            )
          })}
        </CardContent>
      </Card>

      {/* Navigation */}
      <div className="flex gap-2 justify-between">
        <Button
          onClick={handlePrevious}
          disabled={currentQuestionIndex === 0}
          variant="outline"
          size="sm"
          className="gap-2 hover:bg-accent active:bg-accent/80 active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200"
        >
          <ChevronLeft className="w-4 h-4" />
          Oldingi
        </Button>

        <div className="flex gap-2">
          <Button
            onClick={handleNext}
            disabled={currentQuestionIndex === test.questions.length - 1}
            variant="outline"
            size="sm"
            className="gap-2 hover:bg-accent active:bg-accent/80 active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200"
          >
            Keyingi
            <ChevronRight className="w-4 h-4" />
          </Button>

          <Button onClick={handleSubmit} disabled={!allAnswered} size="sm" className="gap-2 hover:shadow-md active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200">
            <Send className="w-4 h-4" />
            Topshirish
          </Button>
        </div>
      </div>

      {!allAnswered && (
        <div className="p-3 bg-yellow-50 border border-yellow-200 rounded-lg text-sm text-yellow-800 text-center">
          Barcha savollarga javob bering
        </div>
      )}
    </div>
  )
}
