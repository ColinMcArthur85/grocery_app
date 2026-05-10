'use client'

import { signOut } from "next-auth/react"
import { useTheme } from "next-themes"
import { Button } from "@/components/ui/button"

const THEME_OPTIONS = [
  { value: 'system', label: 'System' },
  { value: 'light',  label: 'Light'  },
  { value: 'dark',   label: 'Dark'   },
] as const

export default function SettingsPage() {
  const { theme, setTheme } = useTheme()

  return (
    <main className="page-shell">
      <header className="flex-between mb-4">
        <h1 className="page-title mb-0">Settings</h1>
      </header>

      <div className="flex flex-col gap-6 mt-8">
        <div className="bg-muted rounded-lg p-4">
          <h2 className="text-sm font-medium text-muted-foreground mb-1">Signed in as</h2>
          <p className="text-lg font-medium">Household Account</p>
        </div>

        <div className="bg-muted rounded-lg p-4">
          <h2 className="text-sm font-medium text-muted-foreground mb-3">Appearance</h2>
          <div className="flex gap-2">
            {THEME_OPTIONS.map(({ value, label }) => (
              <button
                key={value}
                onClick={() => setTheme(value)}
                className={`flex-1 rounded-md py-2 text-sm font-medium transition-colors ${
                  theme === value
                    ? 'bg-background text-foreground shadow-sm'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <Button
          variant="destructive"
          onClick={() => signOut({ callbackUrl: '/login' })}
          className="w-full"
        >
          Sign Out
        </Button>
      </div>
    </main>
  )
}