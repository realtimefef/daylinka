import { useEffect } from 'react'
import { usePageMeta } from '@/features/site/usePageMeta'
import { Hero } from './Hero'
import { ProductIndex } from './ProductIndex'
import { MeetSection } from './MeetSection'
import { TeamSection } from './TeamSection'
import { ComputeSection } from './ComputeSection'
import { OrganizeSection } from './OrganizeSection'
import { EnterpriseSection } from './EnterpriseSection'
import { PricingSection } from './PricingSection'
import { FaqSection } from './FaqSection'

export default function LandingPage() {
  usePageMeta(null)
  useEffect(() => {
    document.documentElement.style.scrollBehavior = 'smooth'
    return () => {
      document.documentElement.style.scrollBehavior = ''
    }
  }, [])

  return (
    <>
      <Hero />
      <ProductIndex />
      <MeetSection />
      <TeamSection />
      <ComputeSection />
      <OrganizeSection />
      <EnterpriseSection />
      <PricingSection />
      <FaqSection />
    </>
  )
}
