import type { Metadata } from "next";
import CalculatorSuite from "@/components/calculator-suite";

export const metadata: Metadata = {
  title: "BMI Calculator | Calculator Hub",
  description:
    "Calculate BMI using metric or imperial units and view the weight category.",
};

export default function BmiPage() {
  return <CalculatorSuite initialActive="bmi" />;
}
