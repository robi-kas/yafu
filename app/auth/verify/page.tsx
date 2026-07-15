import Link from "next/link"

export default function VerifyPage() {
  return (
    <div className="min-h-screen bg-background flex items-center justify-center px-4">
      <div className="w-full max-w-sm text-center">
        <div className="w-12 h-12 bg-lime/20 rounded-full flex items-center justify-center mx-auto mb-4">
          <svg className="w-6 h-6 text-lime" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
          </svg>
        </div>
        <h1 className="text-2xl font-bold mb-2">Check your email</h1>
        <p className="text-sm text-muted-foreground mb-6">
          We&apos;ve sent a verification link to your email. Please verify your account before signing in.
        </p>
        <Link href="/auth/login" className="text-sm text-lime hover:underline">Go to sign in</Link>
      </div>
    </div>
  )
}
