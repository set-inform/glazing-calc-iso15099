/**
 * Performance optimization utilities for ISO 15099 calculations
 * Implements caching, memoization, and optimized computation strategies
 */

/**
 * LRU Cache implementation for expensive calculations
 */
export class LRUCache<K, V> {
  private cache = new Map<string, { value: V; timestamp: number }>();
  private maxSize: number;
  private ttl: number; // Time to live in milliseconds

  constructor(maxSize: number = 1000, ttl: number = 300000) { // 5 min default TTL
    this.maxSize = maxSize;
    this.ttl = ttl;
  }

  private getKey(key: K): string {
    return JSON.stringify(key);
  }

  get(key: K): V | undefined {
    const keyStr = this.getKey(key);
    const entry = this.cache.get(keyStr);
    
    if (!entry) return undefined;
    
    // Check if entry has expired
    if (Date.now() - entry.timestamp > this.ttl) {
      this.cache.delete(keyStr);
      return undefined;
    }
    
    // Move to end (most recently used)
    this.cache.delete(keyStr);
    this.cache.set(keyStr, entry);
    
    return entry.value;
  }

  set(key: K, value: V): void {
    const keyStr = this.getKey(key);
    
    // Remove oldest entries if cache is full
    if (this.cache.size >= this.maxSize && !this.cache.has(keyStr)) {
      const firstKey = this.cache.keys().next().value;
      if (firstKey) {
        this.cache.delete(firstKey);
      }
    }
    
    this.cache.set(keyStr, { value, timestamp: Date.now() });
  }

  clear(): void {
    this.cache.clear();
  }

  size(): number {
    return this.cache.size;
  }

  getStats(): { size: number; maxSize: number; hitRate: number } {
    // Simple stats - could be enhanced with hit/miss tracking
    return {
      size: this.cache.size,
      maxSize: this.maxSize,
      hitRate: 0 // Would need hit/miss counters for real implementation
    };
  }
}

/**
 * Memoization decorator for expensive functions
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function memoize<T extends (...args: any[]) => any>(
  fn: T,
  cacheSize: number = 100,
  ttl: number = 60000
): T {
  const cache = new LRUCache<Parameters<T>, ReturnType<T>>(cacheSize, ttl);
  
  return ((...args: Parameters<T>): ReturnType<T> => {
    const cached = cache.get(args);
    if (cached !== undefined) {
      return cached;
    }
    
    const result = fn(...args);
    cache.set(args, result);
    return result;
  }) as T;
}

/**
 * Batch processing utility for array operations
 */
export class BatchProcessor<T, R> {
  private batchSize: number;
  private processor: (batch: T[]) => R[];

  constructor(processor: (batch: T[]) => R[], batchSize: number = 100) {
    this.processor = processor;
    this.batchSize = batchSize;
  }

  process(items: T[]): R[] {
    const results: R[] = [];
    
    for (let i = 0; i < items.length; i += this.batchSize) {
      const batch = items.slice(i, i + this.batchSize);
      const batchResults = this.processor(batch);
      results.push(...batchResults);
    }
    
    return results;
  }

  async processAsync(items: T[]): Promise<R[]> {
    const results: R[] = [];
    
    for (let i = 0; i < items.length; i += this.batchSize) {
      const batch = items.slice(i, i + this.batchSize);
      const batchResults = await Promise.resolve(this.processor(batch));
      results.push(...batchResults);
      
      // Allow other tasks to run
      if (i + this.batchSize < items.length) {
        await new Promise(resolve => setTimeout(resolve, 0));
      }
    }
    
    return results;
  }
}

/**
 * Performance monitoring utilities
 */
export class PerformanceMonitor {
  private static timers = new Map<string, number>();
  private static counters = new Map<string, number>();
  private static measurements = new Map<string, number[]>();

  static startTimer(label: string): void {
    this.timers.set(label, performance.now());
  }

  static endTimer(label: string): number {
    const start = this.timers.get(label);
    if (!start) {
      console.warn(`Timer '${label}' was not started`);
      return 0;
    }
    
    const duration = performance.now() - start;
    this.timers.delete(label);
    
    // Store measurement
    const measurements = this.measurements.get(label) || [];
    measurements.push(duration);
    this.measurements.set(label, measurements);
    
    return duration;
  }

  static measure<T>(label: string, fn: () => T): T {
    this.startTimer(label);
    try {
      return fn();
    } finally {
      this.endTimer(label);
    }
  }

  static async measureAsync<T>(label: string, fn: () => Promise<T>): Promise<T> {
    this.startTimer(label);
    try {
      return await fn();
    } finally {
      this.endTimer(label);
    }
  }

  static increment(counter: string): void {
    const current = this.counters.get(counter) || 0;
    this.counters.set(counter, current + 1);
  }

  static getStats(label: string): { 
    count: number; 
    average: number; 
    min: number; 
    max: number; 
    total: number 
  } {
    const measurements = this.measurements.get(label) || [];
    
    if (measurements.length === 0) {
      return { count: 0, average: 0, min: 0, max: 0, total: 0 };
    }
    
    const total = measurements.reduce((sum, val) => sum + val, 0);
    const average = total / measurements.length;
    const min = Math.min(...measurements);
    const max = Math.max(...measurements);
    
    return { count: measurements.length, average, min, max, total };
  }

  static getAllStats(): Record<string, ReturnType<typeof PerformanceMonitor.getStats>> {
    const stats: Record<string, ReturnType<typeof PerformanceMonitor.getStats>> = {};
    
    for (const label of this.measurements.keys()) {
      stats[label] = this.getStats(label);
    }
    
    return stats;
  }

  static reset(): void {
    this.timers.clear();
    this.counters.clear();
    this.measurements.clear();
  }
}

/**
 * Optimized matrix operations for thermal calculations
 */
export class MatrixOperations {
  /**
   * Optimized matrix multiplication for small matrices (common in thermal calculations)
   */
  static multiply(a: number[][], b: number[][]): number[][] {
    const rows = a.length;
    const cols = b[0].length;
    const inner = b.length;
    
    const result: number[][] = Array(rows).fill(0).map(() => Array(cols).fill(0));
    
    // Optimized for small matrices - unroll inner loop for better cache performance
    for (let i = 0; i < rows; i++) {
      for (let j = 0; j < cols; j++) {
        let sum = 0;
        for (let k = 0; k < inner; k++) {
          sum += a[i][k] * b[k][j];
        }
        result[i][j] = sum;
      }
    }
    
    return result;
  }

  /**
   * Optimized vector operations
   */
  static vectorMultiply(a: number[], b: number[]): number {
    let sum = 0;
    const len = Math.min(a.length, b.length);
    
    // Unroll loop for better performance
    let i = 0;
    for (; i < len - 3; i += 4) {
      sum += a[i] * b[i] + a[i + 1] * b[i + 1] + a[i + 2] * b[i + 2] + a[i + 3] * b[i + 3];
    }
    
    // Handle remaining elements
    for (; i < len; i++) {
      sum += a[i] * b[i];
    }
    
    return sum;
  }

  /**
   * Solve linear system using optimized Gaussian elimination
   */
  static solve(A: number[][], b: number[]): number[] {
    const n = A.length;
    const augmented: number[][] = A.map((row, i) => [...row, b[i]]);
    
    // Forward elimination
    for (let i = 0; i < n; i++) {
      // Find pivot
      let maxRow = i;
      for (let k = i + 1; k < n; k++) {
        if (Math.abs(augmented[k][i]) > Math.abs(augmented[maxRow][i])) {
          maxRow = k;
        }
      }
      
      // Swap rows
      if (maxRow !== i) {
        [augmented[i], augmented[maxRow]] = [augmented[maxRow], augmented[i]];
      }
      
      // Make all rows below this one 0 in current column
      for (let k = i + 1; k < n; k++) {
        const factor = augmented[k][i] / augmented[i][i];
        for (let j = i; j < n + 1; j++) {
          augmented[k][j] -= factor * augmented[i][j];
        }
      }
    }
    
    // Back substitution
    const x: number[] = new Array(n);
    for (let i = n - 1; i >= 0; i--) {
      x[i] = augmented[i][n];
      for (let j = i + 1; j < n; j++) {
        x[i] -= augmented[i][j] * x[j];
      }
      x[i] /= augmented[i][i];
    }
    
    return x;
  }
}

/**
 * Optimized numerical integration methods
 */
export class OptimizedIntegration {
  /**
   * Adaptive Simpson's rule with error control
   */
  static adaptiveSimpson(
    f: (x: number) => number,
    a: number,
    b: number,
    tolerance: number = 1e-6,
    maxDepth: number = 10
  ): number {
    const h = b - a;
    const c = (a + b) / 2;
    const fa = f(a);
    const fb = f(b);
    const fc = f(c);
    
    // Initial Simpson's rule approximation
    const S = (h / 6) * (fa + 4 * fc + fb);
    
    return this.adaptiveSimpsonRecursive(f, a, b, tolerance, S, fa, fb, fc, maxDepth);
  }

  private static adaptiveSimpsonRecursive(
    f: (x: number) => number,
    a: number,
    b: number,
    tolerance: number,
    S: number,
    fa: number,
    fb: number,
    fc: number,
    depth: number
  ): number {
    if (depth <= 0) return S;
    
    const c = (a + b) / 2;
    const h = b - a;
    const d = (a + c) / 2;
    const e = (c + b) / 2;
    const fd = f(d);
    const fe = f(e);
    
    const Sleft = (h / 12) * (fa + 4 * fd + fc);
    const Sright = (h / 12) * (fc + 4 * fe + fb);
    const S2 = Sleft + Sright;
    
    if (Math.abs(S2 - S) <= 15 * tolerance) {
      return S2 + (S2 - S) / 15;
    }
    
    return this.adaptiveSimpsonRecursive(f, a, c, tolerance / 2, Sleft, fa, fc, fd, depth - 1) +
           this.adaptiveSimpsonRecursive(f, c, b, tolerance / 2, Sright, fc, fb, fe, depth - 1);
  }

  /**
   * Fast Gauss-Legendre quadrature for smooth functions
   */
  static gaussLegendre(
    f: (x: number) => number,
    a: number,
    b: number,
    n: number = 10
  ): number {
    // Gauss-Legendre weights and nodes for common orders
    const weights: Record<number, number[]> = {
      2: [1, 1],
      3: [5/9, 8/9, 5/9],
      4: [0.3478548451, 0.6521451549, 0.6521451549, 0.3478548451],
      5: [0.2369268851, 0.4786286705, 0.5688888889, 0.4786286705, 0.2369268851],
      10: [0.0666713443, 0.1494513492, 0.2190863625, 0.2692667193, 0.2955242247,
           0.2955242247, 0.2692667193, 0.2190863625, 0.1494513492, 0.0666713443]
    };
    
    const nodes: Record<number, number[]> = {
      2: [-0.5773502692, 0.5773502692],
      3: [-0.7745966692, 0, 0.7745966692],
      4: [-0.8611363116, -0.3399810436, 0.3399810436, 0.8611363116],
      5: [-0.9061798459, -0.5384693101, 0, 0.5384693101, 0.9061798459],
      10: [-0.9739065285, -0.8650633667, -0.6794095683, -0.4333953941, -0.1488743390,
           0.1488743390, 0.4333953941, 0.6794095683, 0.8650633667, 0.9739065285]
    };
    
    if (!weights[n] || !nodes[n]) {
      throw new Error(`Gauss-Legendre quadrature not implemented for n=${n}`);
    }
    
    const w = weights[n];
    const x = nodes[n];
    
    let sum = 0;
    const transform = (t: number) => (b - a) / 2 * t + (a + b) / 2;
    
    for (let i = 0; i < n; i++) {
      sum += w[i] * f(transform(x[i]));
    }
    
    return (b - a) / 2 * sum;
  }
}

/**
 * Memory pool for frequent object allocation/deallocation
 */
export class ObjectPool<T> {
  private pool: T[] = [];
  private createFn: () => T;
  private resetFn: (obj: T) => void;
  private maxSize: number;

  constructor(
    createFn: () => T,
    resetFn: (obj: T) => void = () => {},
    maxSize: number = 100
  ) {
    this.createFn = createFn;
    this.resetFn = resetFn;
    this.maxSize = maxSize;
  }

  acquire(): T {
    if (this.pool.length > 0) {
      return this.pool.pop()!;
    }
    return this.createFn();
  }

  release(obj: T): void {
    if (this.pool.length < this.maxSize) {
      this.resetFn(obj);
      this.pool.push(obj);
    }
  }

  clear(): void {
    this.pool.length = 0;
  }

  size(): number {
    return this.pool.length;
  }
}

/**
 * Global performance optimization manager
 */
export class PerformanceOptimizer {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  private static caches = new Map<string, LRUCache<any, any>>();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  private static pools = new Map<string, ObjectPool<any>>();

  static getCache<K, V>(name: string, maxSize?: number, ttl?: number): LRUCache<K, V> {
    if (!this.caches.has(name)) {
      this.caches.set(name, new LRUCache<K, V>(maxSize, ttl));
    }
    return this.caches.get(name)!;
  }

  static getPool<T>(name: string, createFn: () => T, resetFn?: (obj: T) => void): ObjectPool<T> {
    if (!this.pools.has(name)) {
      this.pools.set(name, new ObjectPool(createFn, resetFn));
    }
    return this.pools.get(name)!;
  }

  static clearAllCaches(): void {
    for (const cache of this.caches.values()) {
      cache.clear();
    }
  }

  static clearAllPools(): void {
    for (const pool of this.pools.values()) {
      pool.clear();
    }
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  static getGlobalStats(): Record<string, any> {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const stats: Record<string, any> = {
      caches: {},
      pools: {},
      performance: PerformanceMonitor.getAllStats()
    };

    for (const [name, cache] of this.caches.entries()) {
      stats.caches[name] = cache.getStats();
    }

    for (const [name, pool] of this.pools.entries()) {
      stats.pools[name] = { size: pool.size() };
    }

    return stats;
  }
}