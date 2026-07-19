import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { SidebarTrigger } from "@/components/ui/sidebar"
import { CreditCardIcon, Notification03Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import { WalletModal } from "./modules/transaction/wallet-modal"
import { NotificationModal } from "./modules/transaction/notification"

export function SiteHeader() {
  return (
    <header className="flex h-(--header-height) shrink-0 items-center gap-2 border-b transition-[width,height] ease-linear group-has-data-[collapsible=icon]/sidebar-wrapper:h-(--header-height)">
      <div className="flex w-full items-center gap-1 px-4 lg:gap-2 lg:px-6">
        <SidebarTrigger className="-ml-1" />
        <Separator
          orientation="vertical"
          className="mx-2 data-[orientation=vertical]:h-4"
        />
        <h1 className="text-base font-medium">Documents</h1>
      </div>

      <div className="flex gap-1 px-4 lg:gap-1.5 lg:px-6">
        <WalletModal>
          <HugeiconsIcon icon={CreditCardIcon} strokeWidth={2} size={15} />
        </WalletModal>
        <Separator
          orientation="vertical"
          className="mx-2 data-[orientation=vertical]:h-4"
        />
        <NotificationModal>
          <HugeiconsIcon icon={Notification03Icon} strokeWidth={2} size={15} />
        </NotificationModal>
      </div>
    </header>
  )
}
