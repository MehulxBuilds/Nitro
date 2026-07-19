"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuGroup,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Input } from "@/components/ui/input"
import { Plus, Loader2 } from "lucide-react"
import { useTopUp, useUserWallet } from "@/hooks/use-payments"

export function WalletModal({ children }: { children: React.ReactNode }) {
    const [amount, setAmount] = useState("")
    const [showInput, setShowInput] = useState(false)
    const { data } = useUserWallet()
    const { mutate: topUp, isPending } = useTopUp()

    const balance = Number(data?.wallet?.balance ?? 0);

    const handleAddMoney = () => {
        if (!showInput) {
            setShowInput(true)
            return
        }

        const numAmount = parseFloat(amount)
        if (!numAmount || numAmount < 5 || numAmount > 500) return

        topUp({ amount: numAmount }, {
            onSuccess: (data) => {
                setAmount("")
                setShowInput(false)
                if (data.paymentLink) {
                    window.open(data.paymentLink, "_blank")
                }
            }
        })
    }

    return (
        <DropdownMenu onOpenChange={(open) => { if (!open) setShowInput(false) }}>
            <DropdownMenuTrigger asChild>
                {children}
            </DropdownMenuTrigger>
            <DropdownMenuContent className="w-75 px-4 py-6 flex flex-col justify-between items-center gap-4" align="end">
                <DropdownMenuGroup>
                    <div className="flex flex-col items-center justify-center gap-2">
                        <div className="text-center">
                            <h1 className="text-5xl font-black tracking-tight">
                                ${balance.toFixed(2)}
                            </h1>

                            <p className="mt-2 text-[14px] tracking-tight font-normal">
                                Current Amount
                            </p>
                        </div>
                    </div>
                </DropdownMenuGroup>
                <DropdownMenuSeparator className="w-full" />
                <DropdownMenuGroup className="w-full flex flex-col gap-2">
                    {showInput && (
                        <Input
                            type="number"
                            placeholder="Amount ($5 - $500)"
                            min={5}
                            max={500}
                            value={amount}
                            onChange={(e) => setAmount(e.target.value)}
                            className="h-8"
                        />
                    )}

                    <Button
                        type="button"
                        className="w-full h-8 font-semibold"
                        onClick={handleAddMoney}
                        disabled={isPending || (showInput && (!amount || parseFloat(amount) < 5))}
                    >
                        {isPending ? <Loader2 className="size-4 animate-spin" /> : (
                            <>
                                {showInput ? "Proceed to Pay" : "Add Money"}
                                <Plus className="size-4" />
                            </>
                        )}
                    </Button>
                </DropdownMenuGroup>
            </DropdownMenuContent>
        </DropdownMenu>
    )
}
