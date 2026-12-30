# Vital — BMI Calculator Capstone Project

A responsive, offline-capable BMI calculator built with HTML, CSS and vanilla JavaScript.

## Run the project
1. Extract `BMI_Calculator_Capstone.zip`.
2. Open `index.html` in Chrome, Edge or Firefox.
3. No installation, server or internet connection is required. (The optional Google Font import falls back to system fonts offline.)

## Features
- Metric (cm/kg) and Imperial (ft/in/lb) inputs with conversion when switching units.
- BMI calculation: kg / m² and 703 × lb / in² equivalent.
- Adult category bands and SVG semicircle gauge.
- Healthy-weight reference range and Devine reference estimate (adult-only).
- Optional US Navy body-fat estimate when the required measurements are provided.
- Validation, clear inline errors, local saved history, delete controls and BMI trend chart.
- About page, privacy explanation and visible health disclaimer.
- Under-18 safeguard: adult categories and adult reference estimates are not presented as an assessment for users under 18.

## Local storage data model
- `bmi:entries`: array of records containing `id`, `date`, `heightCm`, `weightKg`, `bmi`, `category`, `bodyFat`, and other optional context.
- `bmi:units`: `metric` or `imperial`.

## Formulas
- BMI = weight (kg) / height (m)²
- Imperial equivalent = 703 × weight (lb) / height (in)²
- Healthy adult reference range = 18.5 × height² to 24.9 × height²
- Navy body-fat estimate uses the supplied logarithmic circumference formulas.
- Devine formula is displayed as a reference estimate only, not as an ideal or target weight.

## Testing checklist
- 172 cm and 68 kg gives BMI 23.0 when rounded to one decimal (22.98 before rounding).
- 5 ft 8 in and 150 lb gives approximately BMI 22.8.
- Check values around 18.5, 25.0, 29.9 and 30.0 for category boundaries.
- Switch metric/imperial several times and confirm the values remain close to the original values.
- Try blank, out-of-range and decimal inputs.
- Save multiple entries, check the trend and delete one entry.
- Enter an age under 18 and confirm adult categories and adult estimates are not presented.

## Important note
BMI is a screening tool, not a diagnosis. It does not account for muscle mass, age or pregnancy. Adult BMI cut-offs should not be used for children and teenagers; they require age- and sex-specific interpretation. The app is an educational demonstration, not medical advice.
