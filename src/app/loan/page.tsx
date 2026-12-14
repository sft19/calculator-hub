import type { Metadata } from "next";
import CalculatorSuite from "@/components/calculator-suite";

export const metadata: Metadata = {
  title: "Loan Calculator | Calculator Hub",
  description:
    "Calculate monthly loan payments, total payments, and total interest.",
};

export default function LoanPage() {
  return <CalculatorSuite initialActive="loan" />;
}
