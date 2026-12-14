import type { Metadata } from "next";
import CalculatorSuite from "@/components/calculator-suite";

export const metadata: Metadata = {
  title: "Square Footage Calculator | Calculator Hub",
  description:
    "Calculate square footage, waste allowance, and material cost.",
};

export default function SquareFootagePage() {
  return <CalculatorSuite initialActive="area" />;
}
