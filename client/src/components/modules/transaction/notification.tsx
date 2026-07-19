import { Button } from "@/components/ui/button"
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuGroup,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

export function NotificationModal({ children }: { children: React.ReactNode }) {
    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                {children}
            </DropdownMenuTrigger>
            <DropdownMenuContent className="w-75 h-47.5 px-4 py-6 flex flex-col justify-between items-center" align="end">
                <DropdownMenuGroup>
                    Notification Modal
                </DropdownMenuGroup>
            </DropdownMenuContent>
        </DropdownMenu>
    )
};
