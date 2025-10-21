# Deployment Guide - ISO 15099 Glazing Calculator

## Table of Contents

1. [Production Deployment](#production-deployment)
2. [Environment Configuration](#environment-configuration)
3. [Build Process](#build-process)
4. [Docker Deployment](#docker-deployment)
5. [Cloud Deployment](#cloud-deployment)
6. [Performance Optimization](#performance-optimization)
7. [Monitoring and Logging](#monitoring-and-logging)
8. [Security Considerations](#security-considerations)
9. [Troubleshooting](#troubleshooting)

## Production Deployment

### Prerequisites

- Node.js 18+ or 20+ (LTS versions recommended)
- npm 9+ or yarn 1.22+
- TypeScript 5.0+
- Git for version control

### Environment Setup

```bash
# Clone the repository
git clone <repository-url>
cd glazing-calc-iso15099

# Install dependencies
npm ci --production

# Build the project
npm run build

# Run tests to verify installation
npm run test:validation
npm run test:performance
```

### Build Configuration

**Production Build:**
```bash
# Clean previous builds
npm run clean

# Build with optimizations
NODE_ENV=production npm run build

# Verify build output
ls -la dist/
```

**Build Output Structure:**
```
dist/
├── core/
│   ├── iso15099/
│   │   ├── gas-gap-calculator.js
│   │   ├── spectral-radiation.js
│   │   └── boundary-conditions.js
│   ├── materials/
│   │   ├── database.js
│   │   └── glazing-system-database.js
│   ├── performance/
│   │   └── optimization.js
│   └── utils/
│       └── layer-builder.js
├── types/
│   └── index.d.ts
└── index.js
```

## Environment Configuration

### Environment Variables

Create a `.env.production` file:

```env
# Node Environment
NODE_ENV=production

# Performance Settings
CACHE_SIZE=1000
ENABLE_PERFORMANCE_MONITORING=true
ENABLE_CACHE=true

# Logging
LOG_LEVEL=info
LOG_FORMAT=json

# Memory Management
NODE_OPTIONS="--max-old-space-size=2048"

# Security
DISABLE_X_POWERED_BY=true
```

### Configuration File

**config/production.js:**
```javascript
module.exports = {
  cache: {
    maxSize: process.env.CACHE_SIZE || 1000,
    enabled: process.env.ENABLE_CACHE !== 'false'
  },
  performance: {
    monitoring: process.env.ENABLE_PERFORMANCE_MONITORING === 'true',
    logSlowOperations: true,
    slowOperationThreshold: 100 // ms
  },
  logging: {
    level: process.env.LOG_LEVEL || 'info',
    format: process.env.LOG_FORMAT || 'json'
  },
  validation: {
    strict: true,
    throwOnWarning: false
  }
};
```

## Build Process

### Package.json Scripts

```json
{
  "scripts": {
    "build": "tsc -p tsconfig.app.json",
    "build:prod": "NODE_ENV=production npm run clean && npm run build && npm run optimize",
    "clean": "rimraf dist",
    "optimize": "npm run minify && npm run analyze",
    "minify": "terser dist/**/*.js -o dist/**/*.min.js",
    "analyze": "npm run bundle-analyzer",
    "deploy": "npm run build:prod && npm run test:prod && npm run package",
    "package": "npm pack --dry-run"
  }
}
```

### TypeScript Production Config

**tsconfig.production.json:**
```json
{
  "extends": "./tsconfig.json",
  "compilerOptions": {
    "outDir": "./dist",
    "removeComments": true,
    "sourceMap": false,
    "declaration": true,
    "declarationMap": false,
    "strict": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "exactOptionalPropertyTypes": true,
    "noImplicitReturns": true,
    "noFallthroughCasesInSwitch": true,
    "noUncheckedIndexedAccess": true
  },
  "include": ["src/**/*"],
  "exclude": [
    "src/**/*.test.ts",
    "src/**/*.spec.ts",
    "tests/**/*",
    "**/*.stories.ts"
  ]
}
```

## Docker Deployment

### Dockerfile

```dockerfile
# Multi-stage build for production
FROM node:20-alpine AS builder

# Set working directory
WORKDIR /app

# Copy package files
COPY package*.json ./
COPY tsconfig*.json ./

# Install dependencies
RUN npm ci --only=production && npm cache clean --force

# Copy source code
COPY src/ ./src/

# Build the application
RUN npm run build:prod

# Production stage
FROM node:20-alpine AS production

# Create app directory
WORKDIR /app

# Copy package files
COPY package*.json ./

# Install only production dependencies
RUN npm ci --only=production && npm cache clean --force

# Copy built application
COPY --from=builder /app/dist ./dist

# Create non-root user
RUN addgroup -g 1001 -S nodejs && \
    adduser -S glazing -u 1001

# Change to non-root user
USER glazing

# Expose port (if running as a service)
EXPOSE 3000

# Health check
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD node -e "console.log('Health check passed')" || exit 1

# Start the application
CMD ["node", "dist/index.js"]
```

### Docker Compose

**docker-compose.yml:**
```yaml
version: '3.8'

services:
  glazing-calculator:
    build:
      context: .
      target: production
    container_name: glazing-calc
    restart: unless-stopped
    environment:
      NODE_ENV: production
      CACHE_SIZE: 1000
      ENABLE_PERFORMANCE_MONITORING: true
    ports:
      - "3000:3000"
    volumes:
      - glazing-cache:/app/cache
    healthcheck:
      test: ["CMD", "node", "-e", "console.log('Health check')"]
      interval: 30s
      timeout: 10s
      retries: 3
      start_period: 40s
    deploy:
      resources:
        limits:
          memory: 512M
          cpus: '0.5'
        reservations:
          memory: 256M
          cpus: '0.25'

volumes:
  glazing-cache:
    driver: local
```

### Docker Commands

```bash
# Build the image
docker build -t glazing-calc:latest .

# Run the container
docker run -d \
  --name glazing-calculator \
  -p 3000:3000 \
  -e NODE_ENV=production \
  -e CACHE_SIZE=1000 \
  glazing-calc:latest

# Using Docker Compose
docker-compose up -d

# View logs
docker logs glazing-calculator

# Monitor resource usage
docker stats glazing-calculator
```

## Cloud Deployment

### AWS Deployment

**Dockerfile for AWS:**
```dockerfile
FROM public.ecr.aws/lambda/nodejs:20

# Copy package files
COPY package*.json ${LAMBDA_TASK_ROOT}/

# Install dependencies
RUN npm ci --only=production

# Copy built application
COPY dist/ ${LAMBDA_TASK_ROOT}/dist/

# Copy Lambda handler
COPY lambda-handler.js ${LAMBDA_TASK_ROOT}/

CMD ["lambda-handler.handler"]
```

**Lambda Handler (lambda-handler.js):**
```javascript
const { LayerBuilder, GlazingSystemDatabase } = require('./dist/index.js');

exports.handler = async (event) => {
  try {
    const { template, width, height, frame } = JSON.parse(event.body || '{}');
    
    const system = LayerBuilder.fromTemplate(template)
      .setDimensions(width, height)
      .setFrame(frame)
      .build();

    return {
      statusCode: 200,
      headers: {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*'
      },
      body: JSON.stringify({
        success: true,
        results: {
          uValue: system.thermalProperties.uValue,
          shgc: system.opticalProperties.shgc,
          visibleTransmittance: system.opticalProperties.visibleTransmittance
        }
      })
    };
  } catch (error) {
    return {
      statusCode: 500,
      body: JSON.stringify({
        success: false,
        error: error.message
      })
    };
  }
};
```

### Google Cloud Run

**cloudbuild.yaml:**
```yaml
steps:
  # Build the container image
  - name: 'gcr.io/cloud-builders/docker'
    args:
      - 'build'
      - '-t'
      - 'gcr.io/$PROJECT_ID/glazing-calculator:$SHORT_SHA'
      - '.'

  # Push the container image to Container Registry
  - name: 'gcr.io/cloud-builders/docker'
    args:
      - 'push'
      - 'gcr.io/$PROJECT_ID/glazing-calculator:$SHORT_SHA'

  # Deploy container image to Cloud Run
  - name: 'gcr.io/cloud-builders/gcloud'
    args:
      - 'run'
      - 'deploy'
      - 'glazing-calculator'
      - '--image'
      - 'gcr.io/$PROJECT_ID/glazing-calculator:$SHORT_SHA'
      - '--region'
      - 'us-central1'
      - '--platform'
      - 'managed'
      - '--memory'
      - '512Mi'
      - '--cpu'
      - '1'
      - '--max-instances'
      - '10'
      - '--allow-unauthenticated'

images:
  - 'gcr.io/$PROJECT_ID/glazing-calculator:$SHORT_SHA'
```

### Azure Container Instances

**azure-deploy.yml:**
```yaml
apiVersion: '2019-12-01'
location: eastus
name: glazing-calculator
properties:
  containers:
  - name: glazing-calculator
    properties:
      image: glazingcalc.azurecr.io/glazing-calculator:latest
      ports:
      - port: 3000
      resources:
        requests:
          cpu: 0.5
          memoryInGb: 0.5
      environmentVariables:
      - name: NODE_ENV
        value: production
      - name: CACHE_SIZE
        value: '1000'
  osType: Linux
  ipAddress:
    type: Public
    ports:
    - protocol: tcp
      port: '3000'
  restartPolicy: Always
tags: {}
type: Microsoft.ContainerInstance/containerGroups
```

## Performance Optimization

### Production Optimizations

**Performance Configuration:**
```typescript
import { PerformanceOptimizer } from './src/core/performance/optimization.js';

// Production performance settings
PerformanceOptimizer.configure({
  cache: {
    maxSize: 2000,
    ttl: 3600000, // 1 hour
    enabled: true
  },
  monitoring: {
    enabled: true,
    slowOperationThreshold: 50, // ms
    memoryThreshold: 0.8 // 80% memory usage
  },
  optimization: {
    batchSize: 100,
    enableMemoization: true,
    preloadTemplates: true
  }
});

// Preload common templates for faster access
const commonTemplates = [
  'double-clear-air',
  'double-lowe-argon',
  'triple-lowe-argon'
];

commonTemplates.forEach(template => {
  PerformanceOptimizer.preloadTemplate(template);
});
```

### Memory Management

```javascript
// Memory monitoring and cleanup
const memoryManager = {
  monitorMemoryUsage() {
    const usage = process.memoryUsage();
    const heapUsedMB = usage.heapUsed / 1024 / 1024;
    const heapTotalMB = usage.heapTotal / 1024 / 1024;
    
    console.log(`Memory usage: ${heapUsedMB.toFixed(2)}MB / ${heapTotalMB.toFixed(2)}MB`);
    
    // Cleanup if memory usage is high
    if (heapUsedMB / heapTotalMB > 0.8) {
      this.performCleanup();
    }
  },
  
  performCleanup() {
    console.log('Performing memory cleanup...');
    PerformanceOptimizer.clearOldCacheEntries();
    
    if (global.gc) {
      global.gc();
    }
  },
  
  startMonitoring() {
    setInterval(() => this.monitorMemoryUsage(), 30000); // Every 30 seconds
  }
};

// Start memory monitoring in production
if (process.env.NODE_ENV === 'production') {
  memoryManager.startMonitoring();
}
```

## Monitoring and Logging

### Application Monitoring

**monitoring.js:**
```javascript
const os = require('os');
const { PerformanceOptimizer } = require('./dist/core/performance/optimization.js');

class ApplicationMonitor {
  constructor() {
    this.metrics = {
      requests: 0,
      errors: 0,
      averageResponseTime: 0,
      uptime: Date.now()
    };
  }

  logMetrics() {
    const stats = PerformanceOptimizer.getGlobalStats();
    const memUsage = process.memoryUsage();
    
    const metrics = {
      timestamp: new Date().toISOString(),
      uptime: Date.now() - this.metrics.uptime,
      memory: {
        used: Math.round(memUsage.heapUsed / 1024 / 1024),
        total: Math.round(memUsage.heapTotal / 1024 / 1024),
        usage: Math.round((memUsage.heapUsed / memUsage.heapTotal) * 100)
      },
      cpu: {
        usage: Math.round(process.cpuUsage().user / 1000),
        load: os.loadavg()
      },
      cache: Object.entries(stats.caches).reduce((acc, [name, cache]) => {
        acc[name] = {
          size: cache.size,
          hitRate: cache.hitRate || 0
        };
        return acc;
      }, {}),
      performance: Object.entries(stats.performance).reduce((acc, [op, perf]) => {
        acc[op] = {
          count: perf.count,
          average: Math.round(perf.average * 100) / 100,
          throughput: Math.round(perf.count / (perf.total / 1000))
        };
        return acc;
      }, {})
    };

    console.log(JSON.stringify(metrics));
    return metrics;
  }

  startMonitoring(interval = 60000) {
    setInterval(() => this.logMetrics(), interval);
  }
}

module.exports = ApplicationMonitor;
```

### Health Check Endpoint

```javascript
// health-check.js
const { LayerBuilder } = require('./dist/index.js');

async function healthCheck() {
  const checks = {
    timestamp: new Date().toISOString(),
    status: 'healthy',
    checks: {}
  };

  try {
    // Test basic calculation
    const start = Date.now();
    const system = LayerBuilder.fromTemplate('double-clear-air')
      .setDimensions(1000, 1000)
      .build();
    const calculationTime = Date.now() - start;

    checks.checks.calculation = {
      status: system ? 'pass' : 'fail',
      time: calculationTime,
      details: system ? 'Basic calculation successful' : 'Calculation failed'
    };

    // Test cache
    const cacheStats = PerformanceOptimizer.getGlobalStats();
    checks.checks.cache = {
      status: 'pass',
      size: Object.values(cacheStats.caches).reduce((sum, cache) => sum + cache.size, 0),
      details: 'Cache operational'
    };

    // Memory check
    const memUsage = process.memoryUsage();
    const memoryUsagePercent = (memUsage.heapUsed / memUsage.heapTotal) * 100;
    checks.checks.memory = {
      status: memoryUsagePercent < 90 ? 'pass' : 'warn',
      usage: Math.round(memoryUsagePercent),
      details: `Memory usage: ${Math.round(memUsage.heapUsed / 1024 / 1024)}MB`
    };

  } catch (error) {
    checks.status = 'unhealthy';
    checks.error = error.message;
  }

  return checks;
}

module.exports = { healthCheck };
```

## Security Considerations

### Input Validation

```typescript
// security/validation.ts
export class SecurityValidator {
  static validateDimensions(width: number, height: number): boolean {
    // Reasonable limits for window dimensions (mm)
    const MIN_SIZE = 100;    // 10cm
    const MAX_SIZE = 10000;  // 10m
    
    return width >= MIN_SIZE && width <= MAX_SIZE && 
           height >= MIN_SIZE && height <= MAX_SIZE;
  }

  static validateTemplateId(templateId: string): boolean {
    // Only allow alphanumeric and hyphens
    const allowedPattern = /^[a-zA-Z0-9-]+$/;
    return allowedPattern.test(templateId) && templateId.length <= 50;
  }

  static sanitizeInput(input: any): any {
    if (typeof input === 'string') {
      // Remove potential script tags and limit length
      return input.replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
                  .substring(0, 1000);
    }
    return input;
  }

  static validateCalculationRequest(request: any): { valid: boolean; errors: string[] } {
    const errors: string[] = [];

    if (!request.template || typeof request.template !== 'string') {
      errors.push('Template ID is required and must be a string');
    } else if (!this.validateTemplateId(request.template)) {
      errors.push('Invalid template ID format');
    }

    if (request.width !== undefined) {
      if (typeof request.width !== 'number' || isNaN(request.width)) {
        errors.push('Width must be a valid number');
      } else if (!this.validateDimensions(request.width, request.height || 1000)) {
        errors.push('Width is outside acceptable range (100-10000mm)');
      }
    }

    if (request.height !== undefined) {
      if (typeof request.height !== 'number' || isNaN(request.height)) {
        errors.push('Height must be a valid number');
      } else if (!this.validateDimensions(request.width || 1000, request.height)) {
        errors.push('Height is outside acceptable range (100-10000mm)');
      }
    }

    return {
      valid: errors.length === 0,
      errors
    };
  }
}
```

### Rate Limiting

```javascript
// Simple rate limiting for API endpoints
class RateLimiter {
  constructor(maxRequests = 100, windowMs = 900000) { // 15 minutes
    this.maxRequests = maxRequests;
    this.windowMs = windowMs;
    this.requests = new Map();
  }

  isAllowed(clientId) {
    const now = Date.now();
    const clientRequests = this.requests.get(clientId) || [];
    
    // Remove old requests outside the window
    const validRequests = clientRequests.filter(
      time => now - time < this.windowMs
    );

    if (validRequests.length >= this.maxRequests) {
      return false;
    }

    validRequests.push(now);
    this.requests.set(clientId, validRequests);
    return true;
  }

  getRemainingRequests(clientId) {
    const clientRequests = this.requests.get(clientId) || [];
    const now = Date.now();
    const validRequests = clientRequests.filter(
      time => now - time < this.windowMs
    );
    
    return Math.max(0, this.maxRequests - validRequests.length);
  }
}

module.exports = RateLimiter;
```

## Troubleshooting

### Common Issues

**Issue 1: High Memory Usage**
```bash
# Monitor memory usage
docker stats glazing-calculator

# Check for memory leaks
node --inspect dist/index.js

# Solution: Increase cache cleanup frequency
```

**Issue 2: Slow Performance**
```bash
# Enable performance monitoring
export ENABLE_PERFORMANCE_MONITORING=true

# Check cache hit rates
curl http://localhost:3000/health

# Solution: Increase cache size or preload common templates
```

**Issue 3: Build Failures**
```bash
# Clear cache and reinstall
rm -rf node_modules package-lock.json
npm install

# Check TypeScript version compatibility
npm ls typescript

# Solution: Update dependencies or fix TypeScript errors
```

### Debug Mode

```javascript
// Enable debug mode
process.env.DEBUG = 'glazing:*';
process.env.LOG_LEVEL = 'debug';

// Enable detailed logging
const debug = require('debug')('glazing:calculator');

debug('Starting calculation with template: %s', template);
debug('Cache stats: %o', PerformanceOptimizer.getGlobalStats());
```

### Performance Profiling

```bash
# Profile the application
node --prof dist/index.js

# Generate profile report
node --prof-process isolate-*.log > profile.txt

# Analyze performance bottlenecks
cat profile.txt | head -50
```

This deployment guide provides comprehensive instructions for deploying the ISO 15099 Glazing Calculator in production environments, including Docker, cloud platforms, and monitoring solutions.