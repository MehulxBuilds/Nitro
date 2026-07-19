"use client";

import { useState } from "react";
import { CheckCircle2, ChevronLeft, ChevronRight, Loader2 } from "lucide-react";
import { useCheckUsername } from "@/hooks/use-auth";
import { useOnboard } from "@/hooks/use-onboard";
import { useAuthStore } from "@/store/auth-store";
import { Button } from "@/components/ui/button";
import {
    Card,
    CardContent,
    CardDescription,
    CardFooter,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import CountryStateCitySelect, {
    type LocationSelection,
} from "./country-state-city-select";

const steps = ["Username", "Location", "Address", "Welcome"];

export default function OnboardingForm() {
    const [step, setStep] = useState(1);
    const [username, setUsername] = useState("");
    const [location, setLocation] = useState<LocationSelection>({
        country: null,
        state: null,
        city: null,
    });
    const [street, setStreet] = useState("");
    const [zipcode, setZipcode] = useState("");
    const [error, setError] = useState("");

    const user = useAuthStore((state) => state.user);
    const usernameCheck = useCheckUsername();
    const onboard = useOnboard();

    const checkUsernameAndContinue = async () => {
        const value = username.trim();

        if (value.length < 3) {
            setError("Username must be at least 3 characters.");
            return;
        }

        if (!/^[a-zA-Z0-9_]+$/.test(value)) {
            setError("Use only letters, numbers, and underscores.");
            return;
        }

        setError("");
        const result = await usernameCheck.mutateAsync(value);

        if (!result.success) {
            setError(result.message);
            return;
        }

        setUsername(result.username ?? value);
        setStep(2);
    };

    const continueFromLocation = () => {
        if (!location.country || !location.state || !location.city) {
            setError("Select your country, state, and city to continue.");
            return;
        }

        setError("");
        setStep(3);
    };

    const continueFromAddress = () => {
        if (!street.trim() || !zipcode.trim()) {
            setError("Street address and ZIP code are required.");
            return;
        }

        setError("");
        setStep(4);
    };

    const handleContinue = async () => {
        if (step === 1) {
            await checkUsernameAndContinue();
            return;
        }

        if (step === 2) {
            continueFromLocation();
            return;
        }

        if (step === 3) {
            continueFromAddress();
            return;
        }

        if (!location.country || !location.state || !location.city) return;

        onboard.mutate({
            username: username.trim(),
            country: location.country.iso2,
            state: location.state.name,
            city: location.city.name,
            street: street.trim(),
            zipcode: zipcode.trim(),
        });
    };

    const goBack = () => {
        setError("");
        setStep((current) => Math.max(1, current - 1));
    };

    const isPending = usernameCheck.isPending || onboard.isPending;

    return (
        <Card className="w-full max-w-xl shadow-xl">
            <CardHeader className="gap-4 border-b">
                <div className="flex items-center justify-between gap-4">
                    <div>
                        <CardTitle className="text-xl">Set up your account</CardTitle>
                        <CardDescription>
                            Step {step} of {steps.length} · {steps[step - 1]}
                        </CardDescription>
                    </div>
                    <span className="text-sm font-medium text-muted-foreground">
                        {Math.round((step / steps.length) * 100)}%
                    </span>
                </div>
                <Progress value={(step / steps.length) * 100} />
            </CardHeader>

            <CardContent className="min-h-80 py-4">
                {step === 1 ? (
                    <div className="space-y-6">
                        <div>
                            <h2 className="text-lg font-semibold">Choose your username</h2>
                            <p className="mt-1 text-sm text-muted-foreground">
                                This is how other people will find you in the app.
                            </p>
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="username">Username</Label>
                            <Input
                                id="username"
                                value={username}
                                onChange={(event) => {
                                    setUsername(event.target.value);
                                    setError("");
                                    usernameCheck.reset();
                                }}
                                placeholder="your_username"
                                autoComplete="username"
                                autoFocus
                                disabled={isPending}
                            />
                            <p className="text-xs text-muted-foreground">
                                Letters, numbers, and underscores only.
                            </p>
                        </div>
                    </div>
                ) : null}

                {step === 2 ? (
                    <div className="space-y-6">
                        <div>
                            <h2 className="text-lg font-semibold">Where are you located?</h2>
                            <p className="mt-1 text-sm text-muted-foreground">
                                Select your country, state, and city.
                            </p>
                        </div>
                        <CountryStateCitySelect
                            value={location}
                            onChange={(nextLocation) => {
                                setLocation(nextLocation);
                                setError("");
                            }}
                            error={error}
                        />
                    </div>
                ) : null}

                {step === 3 ? (
                    <div className="space-y-6">
                        <div>
                            <h2 className="text-lg font-semibold">Add your address</h2>
                            <p className="mt-1 text-sm text-muted-foreground">
                                Enter the street address and ZIP code for your account.
                            </p>
                        </div>
                        <div className="space-y-4">
                            <div className="space-y-2">
                                <Label htmlFor="street">Street address</Label>
                                <Input
                                    id="street"
                                    value={street}
                                    onChange={(event) => {
                                        setStreet(event.target.value);
                                        setError("");
                                    }}
                                    placeholder="123 Main Street"
                                    autoComplete="street-address"
                                    autoFocus
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="zipcode">ZIP / postal code</Label>
                                <Input
                                    id="zipcode"
                                    value={zipcode}
                                    onChange={(event) => {
                                        setZipcode(event.target.value);
                                        setError("");
                                    }}
                                    placeholder="ZIP or postal code"
                                    autoComplete="postal-code"
                                />
                            </div>
                        </div>
                    </div>
                ) : null}

                {step === 4 ? (
                    <div className="flex min-h-72 flex-col items-center justify-center text-center">
                        <div className="mb-5 flex size-14 items-center justify-center rounded-full bg-primary/10 text-primary">
                            <CheckCircle2 className="size-8" />
                        </div>
                        <h2 className="text-2xl font-semibold">
                            Welcome{user?.name ? `, ${user.name}` : ""}!
                        </h2>
                        <p className="mt-1 max-w-sm text-[13px] text-muted-foreground">
                            Your profile is ready. Continue to save your details.
                        </p>
                        <div className="mt-6 rounded-lg border bg-muted/40 px-4 py-3 text-left text-sm">
                            <p className="font-medium">@{username}</p>
                            <p className="text-muted-foreground">
                                {location.city?.name}, {location.state?.name}, {location.country?.name}
                            </p>
                        </div>
                    </div>
                ) : null}

                {error && step !== 2 ? (
                    <p className="mt-4 text-sm text-destructive">{error}</p>
                ) : null}
            </CardContent>

            <CardFooter className="justify-between gap-3 border-t pt-4">
                <Button
                    type="button"
                    variant="outline"
                    onClick={goBack}
                    disabled={step === 1 || isPending}
                >
                    <ChevronLeft className="size-4" />
                    Back
                </Button>
                <Button type="button" onClick={handleContinue} disabled={isPending}>
                    {isPending ? <Loader2 className="size-4 animate-spin" /> : null}
                    {step === 4 ? "Continue to app" : "Continue"}
                    {!isPending && step < 4 ? <ChevronRight className="size-4" /> : null}
                </Button>
            </CardFooter>
        </Card>
    );
}