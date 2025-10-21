# Running the Demo and Tests

## Prerequisites
Make sure you have Node.js installed and dependencies are installed:
```bash
npm install
```

## Demo Scripts

### 1. Main Demo - ISO 15099 Calculator
Run the comprehensive glazing calculation demo:
```bash
npm run demo
```

This demonstrates:
- Double-glazed system thermal performance
- Winter and summer condition calculations
- Advanced thermal solver results
- Gas gap thermal analysis
- Heat transfer coefficient breakdown

### 2. Gas Gap Test Suite
Run comprehensive gas gap validation tests:
```bash
npm run test:gap
```

This validates:
- Different gas types (Air, Argon, Krypton)
- Gap width effects (6mm to 20mm)
- Orientation effects (horizontal, tilted, vertical)
- Temperature difference sensitivity
- Advanced thermal properties

## Development Scripts

### Type Checking
Check TypeScript compilation without building:
```bash
npm run type-check
```

### Linting
Check code quality:
```bash
npm run lint
```

Fix linting issues automatically:
```bash
npm run lint:fix
```

### Building
Build the project:
```bash
npm run build
```

### Development Server
Start the development server for the React UI:
```bash
npm run dev
```

### Testing
Run the unit tests:
```bash
npm run test
```

## Example Output

The demo script will show results like:
- U-Value: 2.85 W/m²·K (typical double glazing)
- G-Value: 0.73 (solar heat gain coefficient)
- Surface temperatures for thermal comfort analysis
- Condensation risk assessment
- Comprehensive heat transfer analysis

The gas gap test validates that our calculations follow ISO 15099 standards with proper:
- Rayleigh/Nusselt number correlations
- Temperature-dependent gas properties
- Orientation and geometry effects
- Multi-gas support (Air, Argon, Krypton, etc.)