import { requireOnboarded } from '@/utils/auth';
import React from 'react'

const DashboardLayout = async ({ children }: { children: React.ReactNode }) => {
    await requireOnboarded();

    return (
        <div>{children}</div>
    )
}

export default DashboardLayout;