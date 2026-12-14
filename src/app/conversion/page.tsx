import type { Metadata } from "next";
import CalculatorSuite from "@/components/calculator-suite";

export const metadata: Metadata = {
  title: "Conversion Calculator | Calculator Hub",
  description:
    "Convert common length, weight, and temperature units.",
};

export default function ConversionPage() {
  return <CalculatorSuite initialActive="conversion" />;
}
