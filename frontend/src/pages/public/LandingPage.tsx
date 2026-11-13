import { Hero } from '@/features/landing/Hero'
import { CategoryStrip } from '@/features/landing/CategoryStrip'
import { HowItWorks } from '@/features/landing/HowItWorks'
import { FeaturedServices } from '@/features/landing/FeaturedServices'
import { TrustSection } from '@/features/landing/TrustSection'
import { ProviderCta } from '@/features/landing/ProviderCta'
import { FinalCta } from '@/features/landing/FinalCta'

export function LandingPage() {
  return (
    <>
      <Hero />
      <CategoryStrip />
      <HowItWorks />
      <FeaturedServices />
      <TrustSection />
      <ProviderCta />
      <FinalCta />
    </>
  )
}
