"use client";

import { useEffect, useState, type ReactNode } from "react";
import { GetCity, GetCountries, GetState } from "react-country-state-city";
import type { City, Country, State } from "react-country-state-city/dist/esm/types";
import {
    Combobox,
    ComboboxContent,
    ComboboxEmpty,
    ComboboxInput,
    ComboboxItem,
    ComboboxList,
} from "@/components/ui/combobox";
import { Label } from "@/components/ui/label";

export interface LocationSelection {
    country: Country | null;
    state: State | null;
    city: City | null;
}

interface CountryStateCitySelectProps {
    value: LocationSelection;
    onChange: (value: LocationSelection) => void;
    error?: string;
}

interface LocationComboboxProps<T extends { id: number; name: string }> {
    items: T[];
    value: T | null;
    onValueChange: (value: T | null) => void;
    placeholder: string;
    emptyMessage: string;
    disabled?: boolean;
    loading?: boolean;
    renderItem?: (item: T) => ReactNode;
    getDisplayValue?: (item: T) => string;
    showFlags?: boolean;
}

function LocationCombobox<T extends { id: number; name: string }>({
    items,
    value,
    onValueChange,
    placeholder,
    emptyMessage,
    disabled = false,
    loading = false,
    renderItem,
    getDisplayValue,
    showFlags = false,
}: LocationComboboxProps<T>) {
    return (
        <Combobox
            items={items}
            value={value}
            onValueChange={onValueChange}
            itemToStringLabel={(item) => getDisplayValue?.(item) ?? item.name}
            itemToStringValue={(item) => item.name}
            isItemEqualToValue={(item, selected) => item.id === selected.id}
            disabled={disabled}
        >
            <ComboboxInput
                className={`h-10 w-full ${showFlags ? "[&_input]:font-[CountryFlags]" : ""}`}
                placeholder={loading ? "Loading..." : placeholder}
                disabled={disabled || loading}
                showClear={Boolean(value)}
            />
            <ComboboxContent>
                <ComboboxEmpty>{loading ? "Loading..." : emptyMessage}</ComboboxEmpty>
                <ComboboxList>
                    {(item: T) => (
                        <ComboboxItem key={item.id} value={item}>
                            {renderItem ? renderItem(item) : item.name}
                        </ComboboxItem>
                    )}
                </ComboboxList>
            </ComboboxContent>
        </Combobox>
    );
}

export default function CountryStateCitySelect({
    value,
    onChange,
    error,
}: CountryStateCitySelectProps) {
    const [countries, setCountries] = useState<Country[]>([]);
    const [states, setStates] = useState<State[]>([]);
    const [cities, setCities] = useState<City[]>([]);
    const [loadingCountries, setLoadingCountries] = useState(true);
    const [loadingStates, setLoadingStates] = useState(Boolean(value.country));
    const [loadingCities, setLoadingCities] = useState(Boolean(value.country && value.state));

    useEffect(() => {
        let active = true;

        GetCountries()
            .then((items) => {
                if (active) setCountries(items);
            })
            .finally(() => {
                if (active) setLoadingCountries(false);
            });

        return () => {
            active = false;
        };
    }, []);

    useEffect(() => {
        let active = true;

        if (!value.country) return;

        GetState(value.country.id)
            .then((items) => {
                if (active) setStates(items);
            })
            .finally(() => {
                if (active) setLoadingStates(false);
            });

        return () => {
            active = false;
        };
    }, [value.country]);

    useEffect(() => {
        let active = true;

        if (!value.country || !value.state) return;

        GetCity(value.country.id, value.state.id)
            .then((items) => {
                if (active) setCities(items);
            })
            .finally(() => {
                if (active) setLoadingCities(false);
            });

        return () => {
            active = false;
        };
    }, [value.country, value.state]);

    return (
        <div className="space-y-5">
            <div className="space-y-2">
                <Label>Country</Label>
                <LocationCombobox
                    items={countries}
                    value={value.country}
                    onValueChange={(country) => {
                        setStates([]);
                        setCities([]);
                        setLoadingStates(Boolean(country));
                        setLoadingCities(false);
                        onChange({ country, state: null, city: null });
                    }}
                    placeholder="Select country"
                    emptyMessage="No country found."
                    loading={loadingCountries}
                    showFlags
                    getDisplayValue={(country) => `${country.emoji} ${country.name}`}
                    renderItem={(country) => (
                        <>
                            <span className="font-[CountryFlags] leading-none">{country.emoji}</span>
                            <span className="font-sans">{country.name}</span>
                        </>
                    )}
                />
            </div>

            <div className="space-y-2">
                <Label>State</Label>
                <LocationCombobox
                    items={states}
                    value={value.state}
                    onValueChange={(state) => {
                        setCities([]);
                        setLoadingCities(Boolean(state));
                        onChange({ ...value, state, city: null });
                    }}
                    placeholder="Select state"
                    emptyMessage="No state found."
                    disabled={!value.country}
                    loading={loadingStates}
                />
            </div>

            <div className="space-y-2">
                <Label>City</Label>
                <LocationCombobox
                    items={cities}
                    value={value.city}
                    onValueChange={(city) => onChange({ ...value, city })}
                    placeholder="Select city"
                    emptyMessage="No city found."
                    disabled={!value.state}
                    loading={loadingCities}
                />
            </div>

            {error ? <p className="text-sm text-destructive">{error}</p> : null}
        </div>
    );
}