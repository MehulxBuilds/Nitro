
import { requireOnboarding } from '@/utils/auth';
import React from 'react'

const OnboardLayout = async ({ children }: { children: React.ReactNode }) => {
  await requireOnboarding()
  return (
    <div className='flex min-h-screen w-full flex-col'>{children}</div>
  )
}

export default OnboardLayout;
