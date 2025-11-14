"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { uz } from "@/lib/i18n"
import { storageService } from "@/lib/storage-service"
import { testData } from "@/lib/test-data"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { LogOut, BookOpen, Clock, UserIcon } from "lucide-react"

export default function DashboardPage() {
  const router = useRouter()
  const [user, setUser] = useState(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const currentUser = storageService.getCurrentUser()
    if (!currentUser) {
      router.push("/login")
      return
    }
    setUser(currentUser)
    setIsLoading(false)
  }, [router])

  const handleLogout = () => {
    storageService.logout()
    router.push("/login")
  }

  if (isLoading) {
    return (
      <main className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-muted-foreground">Yuklanmoqda...</div>
      </main>
    )
  }

  if (!user) return null

  return (
    <main className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border sticky top-0 bg-background/95 backdrop-blur-sm z-50">
        <div className="max-w-6xl mx-auto px-4 md:px-6 py-4 flex justify-between items-center animate-fade-in">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
              <BookOpen className="w-5 h-5 text-primary-foreground" />
            </div>
            <span className="text-lg font-semibold">ReadMaster</span>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 px-3 py-2 bg-muted rounded-lg text-sm">
              <BookOpen className="w-4 h-4" />
              <span className="font-medium">{user.name}</span>
            </div>
            <Link href="/profile">
              <Button
                variant="ghost"
                size="sm"
                className="gap-2 hover:bg-accent hover:text-accent-foreground active:bg-accent/80 active:scale-[0.98] transition-all duration-200"
              >
                <UserIcon className="w-4 h-4" />
                Profil
              </Button>
            </Link>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleLogout}
              className="gap-2 hover:bg-destructive/10 hover:text-destructive active:bg-destructive/15 transition-all duration-200"
            >
              <LogOut className="w-4 h-4" />
              Chiqish
            </Button>
          </div>
        </div>
      </header>

      {/* Content */}
      <div className="max-w-6xl mx-auto px-4 md:px-6 py-12">
        <div className="mb-12 animate-slide-up">
          <h1 className="text-3xl font-bold mb-2">Salom, {user.name}!</h1>
          <p className="text-muted-foreground">Bugungi testni tanlang va darhol boshlang.</p>
        </div>

        {/* Tests Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {testData.map((test, idx) => (
            <Link key={test.id} href={`/test/${test.id}`}>
              <Card
                className="border border-border hover:shadow-md hover:-translate-y-0.5 active:scale-[0.98] active:shadow-sm transition-all duration-200 h-full cursor-pointer group animate-scale-in"
                style={{ animationDelay: `${idx * 50}ms` }}
              >
                <CardContent className="p-6 space-y-4 h-full flex flex-col">
                  <div className="flex items-start justify-between">
                    <div className="space-y-1 flex-1">
                      <h3 className="font-semibold group-hover:text-primary transition-all duration-200">
                        {test.title}
                      </h3>
                      <p className="text-sm text-muted-foreground line-clamp-2">{test.description}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-4 pt-2 border-t border-border">
                    <div className="flex items-center gap-1 text-xs text-muted-foreground">
                      <Clock className="w-3.5 h-3.5" />
                      {test.duration} min
                    </div>
                    <div className="flex items-center gap-1 text-xs text-muted-foreground">
                      <BookOpen className="w-3.5 h-3.5" />
                      {test.questions.length} savol
                    </div>
                  </div>

                  <Button
                    size="sm"
                    className="w-full h-8 text-xs mt-auto hover:shadow-md active:scale-[0.98] transition-all duration-200"
                    onClick={(e) => {
                      e.preventDefault()
                      router.push(`/test/${test.id}`)
                    }}
                  >
                    Boshlash
                  </Button>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>

        {testData.length === 0 && (
          <div className="text-center py-12">
            <p className="text-muted-foreground">{uz.noTests}</p>
          </div>
        )}
      </div>
    </main>
  )
}
