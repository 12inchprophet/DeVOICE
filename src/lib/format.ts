import { BASE_CHAIN_ID, BASE_USDC_ADDRESS } from "@/src/lib/constants";

function toWei(amount: number): bigint {
  return BigInt(Math.round(amount * 1e6)) * BigInt(1e12);
}

function toUsdcUnits(amount: number): bigint {
  return BigInt(Math.round(amount * 1e6));
}

export function buildEthPayLink(recipient: string, amount: number): string {
  return `ethereum:${recipient}@${BASE_CHAIN_ID}?value=${toWei(amount).toString()}`;
}

export function buildUsdcPayLink(recipient: string, amount: number): string {
  return `ethereum:${BASE_USDC_ADDRESS}@${BASE_CHAIN_ID}/transfer?address=${recipient}&uint256=${toUsdcUnits(amount).toString()}`;
}

export function asMoney(value: number, currency: string): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    maximumFractionDigits: 2,
  }).format(value);
}
