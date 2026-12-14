"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";

type CalculatorId = "loan" | "area" | "bmi" | "tax" | "conversion";
type CurrencyCode = "INR" | "USD";
type AreaOutputUnit = "square-inches" | "square-feet" | "square-yards" | "square-meters";
type ShapeId =
  | "room"
  | "wall-window"
  | "cathedral-wall"
  | "square"
  | "rectangle"
  | "rectangle-border"
  | "circle"
  | "circle-border"
  | "annulus"
  | "triangle"
  | "triangle-base"
  | "trapezoid";
type DimensionKey =
  | "length"
  | "width"
  | "wallWidth"
  | "wallHeight"
  | "windowWidth"
  | "windowHeight"
  | "shortHeight"
  | "tallHeight"
  | "side"
  | "innerLength"
  | "innerWidth"
  | "borderWidth"
  | "diameter"
  | "innerDiameter"
  | "outerDiameter"
  | "sideA"
  | "sideB"
  | "sideC"
  | "base"
  | "height"
  | "topLength"
  | "bottomLength";

type DimensionValues = Record<DimensionKey, number>;

type ShapeField = {
  key: DimensionKey;
  label: string;
};

type ShapeConfig = {
  label: string;
  fields: ShapeField[];
  formula: (dimensions: DimensionValues) => number;
};

type NumberFieldProps = {
  id: string;
  label: string;
  value: number;
  onChange: (value: number) => void;
  suffix?: string;
  min?: number;
  step?: number;
};

type SelectFieldProps = {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: Array<{ value: string; label: string }>;
};

const calculators: Array<{ id: CalculatorId; label: string; href: string }> = [
  { id: "loan", label: "Loan", href: "/loan" },
  { id: "area", label: "Square Footage", href: "/square-footage" },
  { id: "bmi", label: "BMI", href: "/bmi" },
  { id: "tax", label: "Pay & Tax", href: "/pay-tax" },
  { id: "conversion", label: "Conversion", href: "/conversion" },
];

const shapeConfigs: Record<ShapeId, ShapeConfig> = {
  room: {
    label: "Room",
    fields: [
      { key: "length", label: "Room length" },
      { key: "width", label: "Room width" },
    ],
    formula: ({ length, width }) => length * width,
  },
  "wall-window": {
    label: "Wall with Window",
    fields: [
      { key: "wallWidth", label: "Wall width" },
      { key: "wallHeight", label: "Wall height" },
      { key: "windowWidth", label: "Window width" },
      { key: "windowHeight", label: "Window height" },
    ],
    formula: ({ wallWidth, wallHeight, windowWidth, windowHeight }) =>
      Math.max(
        wallWidth * wallHeight - windowWidth * windowHeight,
        0,
      ),
  },
  "cathedral-wall": {
    label: "Cathedral Wall",
    fields: [
      { key: "width", label: "Wall width" },
      { key: "shortHeight", label: "Short height" },
      { key: "tallHeight", label: "Tall height" },
    ],
    formula: ({ width, shortHeight, tallHeight }) =>
      (width * (shortHeight + tallHeight)) / 2,
  },
  square: {
    label: "Square",
    fields: [{ key: "side", label: "Side length" }],
    formula: ({ side }) => side * side,
  },
  rectangle: {
    label: "Rectangle",
    fields: [
      { key: "length", label: "Length" },
      { key: "width", label: "Width" },
    ],
    formula: ({ length, width }) => length * width,
  },
  "rectangle-border": {
    label: "Rectangle Border",
    fields: [
      { key: "innerLength", label: "Inner length" },
      { key: "innerWidth", label: "Inner width" },
      { key: "borderWidth", label: "Border width" },
    ],
    formula: ({ innerLength, innerWidth, borderWidth }) =>
      (innerLength + 2 * borderWidth) *
        (innerWidth + 2 * borderWidth) -
      innerLength * innerWidth,
  },
  circle: {
    label: "Circle",
    fields: [{ key: "diameter", label: "Diameter" }],
    formula: ({ diameter }) => Math.PI * (diameter / 2) ** 2,
  },
  "circle-border": {
    label: "Circle Border",
    fields: [
      { key: "innerDiameter", label: "Inner diameter" },
      { key: "borderWidth", label: "Border width" },
    ],
    formula: ({ innerDiameter, borderWidth }) => {
      const outerDiameter = innerDiameter + 2 * borderWidth;
      return (
        Math.PI * (outerDiameter / 2) ** 2 -
        Math.PI * (innerDiameter / 2) ** 2
      );
    },
  },
  annulus: {
    label: "Annulus",
    fields: [
      { key: "innerDiameter", label: "Inner diameter" },
      { key: "outerDiameter", label: "Outer diameter" },
    ],
    formula: ({ innerDiameter, outerDiameter }) =>
      Math.max(
        Math.PI * (outerDiameter / 2) ** 2 -
          Math.PI * (innerDiameter / 2) ** 2,
        0,
      ),
  },
  triangle: {
    label: "Triangle (Three Sides)",
    fields: [
      { key: "sideA", label: "Side A" },
      { key: "sideB", label: "Side B" },
      { key: "sideC", label: "Side C" },
    ],
    formula: ({ sideA, sideB, sideC }) => {
      const semiperimeter = (sideA + sideB + sideC) / 2;
      const radicand =
        semiperimeter *
        (semiperimeter - sideA) *
        (semiperimeter - sideB) *
        (semiperimeter - sideC);
      return radicand > 0 ? Math.sqrt(radicand) : 0;
    },
  },
  "triangle-base": {
    label: "Triangle (½ × Base × Height)",
    fields: [
      { key: "base", label: "Base" },
      { key: "height", label: "Height" },
    ],
    formula: ({ base, height }) => (base * height) / 2,
  },
  trapezoid: {
    label: "Trapezoid",
    fields: [
      { key: "topLength", label: "Top length" },
      { key: "bottomLength", label: "Bottom length" },
      { key: "height", label: "Height" },
    ],
    formula: ({ topLength, bottomLength, height }) =>
      ((topLength + bottomLength) / 2) * height,
  },
};

const initialDimensions: DimensionValues = {
  length: 20,
  width: 15,
  wallWidth: 20,
  wallHeight: 10,
  windowWidth: 4,
  windowHeight: 4,
  shortHeight: 8,
  tallHeight: 12,
  side: 20,
  innerLength: 20,
  innerWidth: 15,
  borderWidth: 1,
  diameter: 10,
  innerDiameter: 8,
  outerDiameter: 10,
  sideA: 10,
  sideB: 10,
  sideC: 10,
  base: 20,
  height: 10,
  topLength: 8,
  bottomLength: 12,
};

const numberValue = (value: string) => {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
};

const formatCurrency = (value: number, currencyCode: CurrencyCode) =>
  new Intl.NumberFormat(currencyCode === "INR" ? "en-IN" : "en-US", {
    style: "currency",
    currency: currencyCode,
    maximumFractionDigits: 2,
  }).format(Number.isFinite(value) ? value : 0);

const number = (value: number, digits = 2) =>
  new Intl.NumberFormat("en-US", {
    maximumFractionDigits: digits,
  }).format(Number.isFinite(value) ? value : 0);

function NumberField({
  id,
  label,
  value,
  onChange,
  suffix,
  min = 0,
  step = 1,
}: NumberFieldProps) {
  return (
    <label className="field" htmlFor={id}>
      <span>{label}</span>
      <div className="input-with-suffix">
        <input
          id={id}
          type="number"
          min={min}
          step={step}
          value={value}
          onChange={(event) => onChange(numberValue(event.target.value))}
        />
        {suffix ? <span>{suffix}</span> : null}
      </div>
    </label>
  );
}

function SelectField({
  id,
  label,
  value,
  onChange,
  options,
}: SelectFieldProps) {
  return (
    <label className="field" htmlFor={id}>
      <span>{label}</span>
      <select
        id={id}
        value={value}
        onChange={(event) => onChange(event.target.value)}
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  );
}

function Result({
  label,
  value,
  highlight = false,
}: {
  label: string;
  value: string;
  highlight?: boolean;
}) {
  return (
    <div className={highlight ? "result result-highlight" : "result"}>
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}

function CurrencySelector({
  currencyCode,
  onChange,
}: {
  currencyCode: CurrencyCode;
  onChange: (currencyCode: CurrencyCode) => void;
}) {
  return (
    <SelectField
      id="currency"
      label="Currency"
      value={currencyCode}
      onChange={(value) => onChange(value as CurrencyCode)}
      options={[
        { value: "INR", label: "Indian Rupee (₹)" },
        { value: "USD", label: "US Dollar ($)" },
      ]}
    />
  );
}

function LoanCalculator({
  currencyCode,
  onCurrencyChange,
}: {
  currencyCode: CurrencyCode;
  onCurrencyChange: (currencyCode: CurrencyCode) => void;
}) {
  const [amount, setAmount] = useState(250000);
  const [rate, setRate] = useState(6.5);
  const [years, setYears] = useState(30);

  const result = useMemo(() => {
    const months = years * 12;
    const monthlyRate = rate / 100 / 12;
    const monthly =
      monthlyRate === 0
        ? amount / months
        : (amount * monthlyRate * (1 + monthlyRate) ** months) /
          ((1 + monthlyRate) ** months - 1);
    const total = monthly * months;

    return {
      monthly: Number.isFinite(monthly) ? monthly : 0,
      total: Number.isFinite(total) ? total : 0,
      interest: Number.isFinite(total - amount) ? total - amount : 0,
    };
  }, [amount, rate, years]);

  return (
    <div className="calculator-grid">
      <div className="form-panel">
        <h2>Loan Calculator</h2>
        <p>Estimate a monthly loan payment and total interest.</p>
        <div className="field-grid">
          <CurrencySelector
            currencyCode={currencyCode}
            onChange={onCurrencyChange}
          />
          <NumberField
            id="loan-amount"
            label="Loan amount"
            value={amount}
            onChange={setAmount}
            suffix={currencyCode === "INR" ? "₹" : "$"}
            step={1000}
          />
          <NumberField
            id="loan-rate"
            label="Annual interest rate"
            value={rate}
            onChange={setRate}
            suffix="%"
            step={0.1}
          />
          <NumberField
            id="loan-years"
            label="Loan term"
            value={years}
            onChange={setYears}
            suffix="years"
            step={1}
          />
        </div>
      </div>
      <div className="result-panel" aria-live="polite">
        <span className="eyebrow">Estimated payment</span>
        <Result
          label="Monthly payment"
          value={formatCurrency(result.monthly, currencyCode)}
          highlight
        />
        <Result
          label="Total payment"
          value={formatCurrency(result.total, currencyCode)}
        />
        <Result
          label="Total interest"
          value={formatCurrency(result.interest, currencyCode)}
        />
      </div>
    </div>
  );
}

function ShapeDiagram({ shape }: { shape: ShapeId }) {
  const shapeMarkup = (() => {
    switch (shape) {
      case "room":
        return (
          <>
            <rect x="30" y="25" width="140" height="90" rx="2" />
            <path d="M30 65h35v50" />
            <path d="M65 65h35" />
          </>
        );
      case "wall-window":
        return (
          <>
            <rect x="25" y="20" width="150" height="100" rx="2" />
            <rect x="78" y="50" width="44" height="40" className="shape-cutout" />
          </>
        );
      case "cathedral-wall":
        return <path d="M25 115V70L175 20V115Z" />;
      case "square":
        return <rect x="45" y="25" width="110" height="110" rx="2" />;
      case "rectangle":
        return <rect x="25" y="35" width="150" height="75" rx="2" />;
      case "rectangle-border":
        return (
          <>
            <rect x="25" y="25" width="150" height="90" rx="2" />
            <rect x="55" y="45" width="90" height="50" rx="2" className="shape-cutout" />
          </>
        );
      case "circle":
        return <circle cx="100" cy="70" r="52" />;
      case "circle-border":
      case "annulus":
        return (
          <>
            <circle cx="100" cy="70" r="52" />
            <circle cx="100" cy="70" r="28" className="shape-cutout" />
          </>
        );
      case "triangle":
        return <path d="M100 18L32 122H168Z" />;
      case "triangle-base":
        return (
          <>
            <path d="M100 18L32 122H168Z" />
            <path d="M100 18V122M100 122H168" className="shape-guide" />
          </>
        );
      case "trapezoid":
        return <path d="M55 25H145L175 115H25Z" />;
      default:
        return null;
    }
  })();

  return (
    <div className="area-diagram">
      <svg
        viewBox="0 0 200 140"
        role="img"
        aria-label={`${shapeConfigs[shape].label} diagram`}
      >
        <g>{shapeMarkup}</g>
      </svg>
      <span>{shapeConfigs[shape].label}</span>
    </div>
  );
}

function AreaCalculator({
  currencyCode,
  onCurrencyChange,
}: {
  currencyCode: CurrencyCode;
  onCurrencyChange: (currencyCode: CurrencyCode) => void;
}) {
  const [shape, setShape] = useState<ShapeId>("room");
  const [dimensions, setDimensions] =
    useState<DimensionValues>(initialDimensions);
  const [quantity, setQuantity] = useState(1);
  const [waste, setWaste] = useState(0);
  const [price, setPrice] = useState(4);
  const [unit, setUnit] = useState("feet");
  const [outputUnit, setOutputUnit] =
    useState<AreaOutputUnit>("square-feet");

  const result = useMemo(() => {
    const factors: Record<string, number> = {
      feet: 1,
      meters: 3.28084,
      inches: 1 / 12,
      yards: 3,
      millimeters: 0.00328084,
    };
    const factor = factors[unit] ?? 1;
    const baseArea = shapeConfigs[shape].formula(dimensions) * factor * factor;
    const areaInSquareFeet =
      baseArea * Math.max(quantity, 0) * (1 + waste / 100);
    const outputFactors: Record<AreaOutputUnit, number> = {
      "square-inches": 144,
      "square-feet": 1,
      "square-yards": 1 / 9,
      "square-meters": 0.09290304,
    };
    const outputLabels: Record<AreaOutputUnit, string> = {
      "square-inches": "sq in",
      "square-feet": "sq ft",
      "square-yards": "sq yd",
      "square-meters": "sq m",
    };
    const area = areaInSquareFeet * outputFactors[outputUnit];

    return {
      area,
      areaLabel: outputLabels[outputUnit],
      cost: areaInSquareFeet * price,
    };
  }, [shape, dimensions, quantity, waste, price, unit, outputUnit]);

  const setDimension = (key: DimensionKey, value: number) => {
    setDimensions((current) => ({ ...current, [key]: value }));
  };

  const shapeConfig = shapeConfigs[shape];

  return (
    <div className="calculator-grid">
      <div className="form-panel">
        <h2>Square Footage Calculator</h2>
        <p>Calculate area, waste allowance, and material cost.</p>
        <div className="shape-selection">
          <ShapeDiagram shape={shape} />
          <SelectField
            id="area-shape"
            label="Area or Shape"
            value={shape}
            onChange={(value) => setShape(value as ShapeId)}
            options={[
              { value: "room", label: "Room" },
              { value: "wall-window", label: "Wall with Window" },
              { value: "cathedral-wall", label: "Cathedral Wall" },
              { value: "square", label: "Square" },
              { value: "rectangle", label: "Rectangle" },
              { value: "rectangle-border", label: "Rectangle Border" },
              { value: "circle", label: "Circle" },
              { value: "circle-border", label: "Circle Border" },
              { value: "annulus", label: "Annulus" },
              { value: "triangle", label: "Triangle (Three Sides)" },
              {
                value: "triangle-base",
                label: "Triangle (½ × Base × Height)",
              },
              { value: "trapezoid", label: "Trapezoid" },
            ]}
          />
        </div>
        <div className="field-grid area-fields">
          <SelectField
            id="area-unit"
            label="Measurement unit"
            value={unit}
            onChange={setUnit}
            options={[
              { value: "feet", label: "Feet" },
              { value: "meters", label: "Meters" },
              { value: "inches", label: "Inches" },
              { value: "yards", label: "Yards" },
              { value: "millimeters", label: "Millimeters (mm)" },
            ]}
          />
          <SelectField
            id="area-output-unit"
            label="Output unit"
            value={outputUnit}
            onChange={(value) => setOutputUnit(value as AreaOutputUnit)}
            options={[
              { value: "square-inches", label: "Square Inches (sq in)" },
              { value: "square-feet", label: "Square Feet (sq ft)" },
              { value: "square-yards", label: "Square Yards (sq yd)" },
              { value: "square-meters", label: "Square Meters (sq m)" },
            ]}
          />
          {shapeConfig.fields.map((field) => (
            <NumberField
              key={field.key}
              id={`area-${field.key}`}
              label={field.label}
              value={dimensions[field.key]}
              onChange={(value) => setDimension(field.key, value)}
              step={0.1}
            />
          ))}
          <CurrencySelector
            currencyCode={currencyCode}
            onChange={onCurrencyChange}
          />
          <div className="highlighted-field">
            <NumberField
              id="area-price"
              label="Price per square foot"
              value={price}
              onChange={setPrice}
              suffix={currencyCode === "INR" ? "₹" : "$"}
              step={0.1}
            />
          </div>
          <NumberField
            id="area-quantity"
            label="Quantity"
            value={quantity}
            onChange={setQuantity}
            step={1}
          />
          <NumberField
            id="area-waste"
            label="Waste allowance"
            value={waste}
            onChange={setWaste}
            suffix="%"
            step={1}
          />
        </div>
      </div>
      <div className="result-panel" aria-live="polite">
        <span className="eyebrow">Area estimate</span>
        <Result
          label="Total area"
          value={`${number(result.area)} ${result.areaLabel}`}
          highlight
        />
        <Result
          label="Material cost"
          value={formatCurrency(result.cost, currencyCode)}
        />
        <p className="result-note">
          The waste allowance is included in the final area and cost.
        </p>
      </div>
    </div>
  );
}

function BmiCalculator() {
  const [system, setSystem] = useState("metric");
  const [weightKg, setWeightKg] = useState(70);
  const [heightCm, setHeightCm] = useState(175);
  const [weightLb, setWeightLb] = useState(154);
  const [feet, setFeet] = useState(5);
  const [inches, setInches] = useState(9);

  const result = useMemo(() => {
    const bmi =
      system === "metric"
        ? weightKg / (heightCm / 100) ** 2
        : (weightLb / (feet * 12 + inches) ** 2) * 703;
    let category = "Obese";

    if (bmi < 18.5) category = "Underweight";
    else if (bmi < 25) category = "Healthy weight";
    else if (bmi < 30) category = "Overweight";

    return { bmi: Number.isFinite(bmi) ? bmi : 0, category };
  }, [system, weightKg, heightCm, weightLb, feet, inches]);

  return (
    <div className="calculator-grid">
      <div className="form-panel">
        <h2>BMI Calculator</h2>
        <p>Calculate body mass index using metric or imperial units.</p>
        <div className="segmented-control" aria-label="BMI unit system">
          <button
            className={system === "metric" ? "active" : ""}
            onClick={() => setSystem("metric")}
            type="button"
          >
            Metric
          </button>
          <button
            className={system === "imperial" ? "active" : ""}
            onClick={() => setSystem("imperial")}
            type="button"
          >
            Imperial
          </button>
        </div>
        <div className="field-grid">
          {system === "metric" ? (
            <>
              <NumberField
                id="bmi-weight"
                label="Weight"
                value={weightKg}
                onChange={setWeightKg}
                suffix="kg"
                step={0.1}
              />
              <NumberField
                id="bmi-height"
                label="Height"
                value={heightCm}
                onChange={setHeightCm}
                suffix="cm"
                step={0.1}
              />
            </>
          ) : (
            <>
              <NumberField
                id="bmi-weight-lb"
                label="Weight"
                value={weightLb}
                onChange={setWeightLb}
                suffix="lb"
                step={0.1}
              />
              <NumberField
                id="bmi-feet"
                label="Height (feet)"
                value={feet}
                onChange={setFeet}
                suffix="ft"
                step={1}
              />
              <NumberField
                id="bmi-inches"
                label="Additional height"
                value={inches}
                onChange={setInches}
                suffix="in"
                step={0.1}
              />
            </>
          )}
        </div>
      </div>
      <div className="result-panel" aria-live="polite">
        <span className="eyebrow">Your BMI</span>
        <Result label="BMI" value={number(result.bmi)} highlight />
        <Result label="Category" value={result.category} />
        <p className="result-note">
          BMI is a screening measure and does not replace professional medical advice.
        </p>
      </div>
    </div>
  );
}

function TaxCalculator({
  currencyCode,
  onCurrencyChange,
}: {
  currencyCode: CurrencyCode;
  onCurrencyChange: (currencyCode: CurrencyCode) => void;
}) {
  const [gross, setGross] = useState(65000);
  const [deductions, setDeductions] = useState(12000);
  const [taxRate, setTaxRate] = useState(22);

  const result = useMemo(() => {
    const taxable = Math.max(gross - deductions, 0);
    const tax = taxable * (taxRate / 100);
    const net = gross - tax;
    return { taxable, tax, net, monthlyNet: net / 12 };
  }, [gross, deductions, taxRate]);

  return (
    <div className="calculator-grid">
      <div className="form-panel">
        <h2>Pay & Tax Calculator</h2>
        <p>Estimate taxable income, tax due, and take-home pay.</p>
        <div className="field-grid">
          <CurrencySelector
            currencyCode={currencyCode}
            onChange={onCurrencyChange}
          />
          <NumberField
            id="tax-gross"
            label="Annual gross pay"
            value={gross}
            onChange={setGross}
            suffix={currencyCode === "INR" ? "₹" : "$"}
            step={1000}
          />
          <NumberField
            id="tax-deductions"
            label="Annual deductions"
            value={deductions}
            onChange={setDeductions}
            suffix={currencyCode === "INR" ? "₹" : "$"}
            step={100}
          />
          <NumberField
            id="tax-rate"
            label="Estimated tax rate"
            value={taxRate}
            onChange={setTaxRate}
            suffix="%"
            step={0.1}
          />
        </div>
      </div>
      <div className="result-panel" aria-live="polite">
        <span className="eyebrow">Estimated pay</span>
        <Result
          label="Taxable income"
          value={formatCurrency(result.taxable, currencyCode)}
        />
        <Result
          label="Estimated tax"
          value={formatCurrency(result.tax, currencyCode)}
        />
        <Result
          label="Annual take-home"
          value={formatCurrency(result.net, currencyCode)}
          highlight
        />
        <Result
          label="Monthly take-home"
          value={formatCurrency(result.monthlyNet, currencyCode)}
        />
      </div>
    </div>
  );
}

const conversionUnits = {
  length: [
    { value: "meter", label: "Meters" },
    { value: "kilometer", label: "Kilometers" },
    { value: "feet", label: "Feet" },
    { value: "mile", label: "Miles" },
    { value: "inch", label: "Inches" },
  ],
  weight: [
    { value: "kilogram", label: "Kilograms" },
    { value: "gram", label: "Grams" },
    { value: "pound", label: "Pounds" },
    { value: "ounce", label: "Ounces" },
  ],
  temperature: [
    { value: "celsius", label: "Celsius" },
    { value: "fahrenheit", label: "Fahrenheit" },
    { value: "kelvin", label: "Kelvin" },
  ],
};

type ConversionCategory = keyof typeof conversionUnits;

function ConversionCalculator() {
  const [category, setCategory] = useState<ConversionCategory>("length");
  const [value, setValue] = useState(1);
  const [fromUnit, setFromUnit] = useState("meter");
  const [toUnit, setToUnit] = useState("feet");

  const changeCategory = (nextCategory: ConversionCategory) => {
    setCategory(nextCategory);
    const options = conversionUnits[nextCategory];
    setFromUnit(options[0].value);
    setToUnit(options[1].value);
  };

  const converted = useMemo(() => {
    if (category === "temperature") {
      let celsius = value;
      if (fromUnit === "fahrenheit") celsius = (value - 32) * (5 / 9);
      if (fromUnit === "kelvin") celsius = value - 273.15;

      if (toUnit === "fahrenheit") return celsius * (9 / 5) + 32;
      if (toUnit === "kelvin") return celsius + 273.15;
      return celsius;
    }

    const factors =
      category === "length"
        ? {
            meter: 1,
            kilometer: 1000,
            feet: 0.3048,
            mile: 1609.344,
            inch: 0.0254,
          }
        : {
            kilogram: 1,
            gram: 0.001,
            pound: 0.45359237,
            ounce: 0.028349523125,
          };

    const fromFactor = factors[fromUnit as keyof typeof factors];
    const toFactor = factors[toUnit as keyof typeof factors];

    if (fromFactor === undefined || toFactor === undefined) {
      return 0;
    }

    return (value * fromFactor) / toFactor;
  }, [category, value, fromUnit, toUnit]);

  return (
    <div className="calculator-grid">
      <div className="form-panel">
        <h2>Conversion Calculator</h2>
        <p>Convert common length, weight, and temperature units.</p>
        <div className="field-grid">
          <SelectField
            id="conversion-category"
            label="Conversion type"
            value={category}
            onChange={(value) =>
              changeCategory(value as ConversionCategory)
            }
            options={[
              { value: "length", label: "Length" },
              { value: "weight", label: "Weight" },
              { value: "temperature", label: "Temperature" },
            ]}
          />
          <NumberField
            id="conversion-value"
            label="Value"
            value={value}
            onChange={setValue}
            step={0.01}
          />
          <SelectField
            id="conversion-from"
            label="From"
            value={fromUnit}
            onChange={setFromUnit}
            options={conversionUnits[category]}
          />
          <SelectField
            id="conversion-to"
            label="To"
            value={toUnit}
            onChange={setToUnit}
            options={conversionUnits[category]}
          />
        </div>
      </div>
      <div className="result-panel" aria-live="polite">
        <span className="eyebrow">Converted value</span>
        <Result
          label={`${value} ${fromUnit}`}
          value={`${number(converted, 4)} ${toUnit}`}
          highlight
        />
        <p className="result-note">
          Conversion results are rounded for display.
        </p>
      </div>
    </div>
  );
}

export default function CalculatorSuite({
  initialActive = "loan",
}: {
  initialActive?: CalculatorId;
}) {
  const [active, setActive] = useState<CalculatorId>(initialActive);
  const [currencyCode, setCurrencyCode] = useState<CurrencyCode>("INR");
  const router = useRouter();

  return (
    <main>
      <header className="site-header">
        <div className="header-inner">
          <a className="brand" href="#calculator">
            <span className="brand-mark">C</span>
            <span>Calculator Hub</span>
          </a>
          <span className="header-label">Five everyday calculators</span>
        </div>
      </header>

      <section className="hero">
        <div>
          <span className="eyebrow">Simple tools, clear answers</span>
          <h1>Everyday calculations made easy.</h1>
          <p>
            Choose a calculator below for quick, private calculations performed
            directly in your browser.
          </p>
        </div>
      </section>

      <section className="calculator-section" id="calculator">
        <nav className="calculator-tabs" aria-label="Calculator selection">
          {calculators.map((calculator) => (
            <Link
              key={calculator.id}
              className={active === calculator.id ? "active" : ""}
              onClick={(event) => {
                event.preventDefault();
                setActive(calculator.id);
                router.push(calculator.href);
              }}
              href={calculator.href}
            >
              {calculator.label}
            </Link>
          ))}
        </nav>

        <div className="calculator-card">
          {active === "loan" ? (
            <LoanCalculator
              currencyCode={currencyCode}
              onCurrencyChange={setCurrencyCode}
            />
          ) : null}
          {active === "area" ? (
            <AreaCalculator
              currencyCode={currencyCode}
              onCurrencyChange={setCurrencyCode}
            />
          ) : null}
          {active === "bmi" ? <BmiCalculator /> : null}
          {active === "tax" ? (
            <TaxCalculator
              currencyCode={currencyCode}
              onCurrencyChange={setCurrencyCode}
            />
          ) : null}
          {active === "conversion" ? <ConversionCalculator /> : null}
        </div>
      </section>

      <footer>
        <p>Calculator Hub · Private browser-based calculations</p>
      </footer>
    </main>
  );
}
