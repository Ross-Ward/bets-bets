"use client";

import { Select } from "./ui/select";
import { useState } from "react";

interface MarketSelectorProps {
  markets: { id: string; name: string; key: string }[];
  defaultMarket?: string;
  onMarketChange?: (marketKey: string) => void;
}

export function MarketSelector({
  markets,
  defaultMarket,
  onMarketChange,
}: MarketSelectorProps) {
  const [selectedMarket, setSelectedMarket] = useState(
    defaultMarket || markets[0]?.key
  );

  const handleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const value = e.target.value;
    setSelectedMarket(value);
    onMarketChange?.(value);
  };

  return (
    <div>
      <label className="text-sm font-medium mb-2 block">Select Market</label>
      <Select value={selectedMarket} onChange={handleChange} className="w-full">
        {markets.map((market) => (
          <option key={market.id} value={market.key}>
            {market.name}
          </option>
        ))}
      </Select>
    </div>
  );
}

