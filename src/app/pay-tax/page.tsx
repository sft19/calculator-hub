import type { Metadata } from "next";
import CalculatorSuite from "@/components/calculator-suite";

export const metadata: Metadata = {
  title: "Pay & Tax Calculator | Calculator Hub",
  description:
    "Estimate taxable income, tax due, and annual or monthly take-home pay.",
};

export default function PayTaxPage() {
  return <CalculatorSuite initialActive="tax" />;
}
