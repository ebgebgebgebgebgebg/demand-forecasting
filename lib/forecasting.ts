/**
 * Demand Forecasting Engine
 * Uses Simple Moving Average (SMA) + Additive Seasonal Decomposition
 *
 * HOW IT WORKS (for your capstone defense):
 * ==========================================
 *
 * 1. SIMPLE MOVING AVERAGE (SMA):
 *    - Takes the last N data points and averages them
 *    - Smooths out random noise to reveal the underlying trend
 *    - Formula: SMA(t) = (X(t) + X(t-1) + ... + X(t-N+1)) / N
 *
 * 2. SEASONAL DECOMPOSITION (Additive Model):
 *    - Breaks data into: Y(t) = Trend(t) + Seasonal(t) + Residual(t)
 *    - Step 1: Compute trend using centered moving average (window = season length)
 *    - Step 2: Detrend the data: Detrended(t) = Y(t) - Trend(t)
 *    - Step 3: Average detrended values by period position to get seasonal factors
 *    - Step 4: Remove seasonal effect: Residual(t) = Detrended(t) - Seasonal(t)
 *
 * 3. FORECAST:
 *    - Combine the SMA trend forecast with seasonal factors
 *    - Predicted(t+h) = SMA_trend + Seasonal_factor(period_of_t+h)
 */

export interface TimeSeriesPoint {
  date: string
  value: number
}

export interface ForecastResult {
  date: string
  predicted: number
}

export interface DecompositionResult {
  date: string
  original: number
  trend: number | null
  seasonal: number
  residual: number | null
}

export interface ForecastOutput {
  forecasts: ForecastResult[]
  decomposition: DecompositionResult[]
  mape: number
  rmse: number
  smaWindow: number
  seasonLength: number
}

/**
 * Simple Moving Average
 * Returns an array of averaged values using a sliding window
 */
export function simpleMovingAverage(
  data: number[],
  window: number
): (number | null)[] {
  const result: (number | null)[] = []
  for (let i = 0; i < data.length; i++) {
    if (i < window - 1) {
      result.push(null)
    } else {
      const slice = data.slice(i - window + 1, i + 1)
      const avg = slice.reduce((sum, v) => sum + v, 0) / window
      result.push(avg)
    }
  }
  return result
}

/**
 * Centered Moving Average for trend extraction
 * Uses a window equal to the season length for proper centering
 */
function centeredMovingAverage(
  data: number[],
  seasonLength: number
): (number | null)[] {
  const result: (number | null)[] = []
  const halfWindow = Math.floor(seasonLength / 2)

  for (let i = 0; i < data.length; i++) {
    const start = i - halfWindow
    const end = i + halfWindow

    if (start < 0 || end >= data.length) {
      result.push(null)
    } else {
      let sum = 0
      let count = 0
      for (let j = start; j <= end; j++) {
        sum += data[j]
        count++
      }
      result.push(sum / count)
    }
  }
  return result
}

/**
 * Additive Seasonal Decomposition
 * Decomposes time series into Trend + Seasonal + Residual
 */
export function seasonalDecomposition(
  data: TimeSeriesPoint[],
  seasonLength: number
): DecompositionResult[] {
  const values = data.map((d) => d.value)

  // Step 1: Extract trend using centered moving average
  const trend = centeredMovingAverage(values, seasonLength)

  // Step 2: Detrend the data
  const detrended: (number | null)[] = values.map((v, i) =>
    trend[i] !== null ? v - trend[i]! : null
  )

  // Step 3: Calculate seasonal factors by averaging detrended values at each period position
  const seasonalSums: number[] = new Array(seasonLength).fill(0)
  const seasonalCounts: number[] = new Array(seasonLength).fill(0)

  detrended.forEach((v, i) => {
    if (v !== null) {
      const pos = i % seasonLength
      seasonalSums[pos] += v
      seasonalCounts[pos]++
    }
  })

  const seasonalFactors: number[] = seasonalSums.map((sum, i) =>
    seasonalCounts[i] > 0 ? sum / seasonalCounts[i] : 0
  )

  // Normalize seasonal factors (should sum to ~0 for additive model)
  const factorMean =
    seasonalFactors.reduce((s, v) => s + v, 0) / seasonLength
  const normalizedFactors = seasonalFactors.map((f) => f - factorMean)

  // Step 4: Build decomposition results
  return data.map((point, i) => {
    const seasonal = normalizedFactors[i % seasonLength]
    const residual =
      trend[i] !== null ? values[i] - trend[i]! - seasonal : null

    return {
      date: point.date,
      original: values[i],
      trend: trend[i],
      seasonal,
      residual,
    }
  })
}

/**
 * Main Forecasting Function
 * Combines SMA trend + seasonal factors to predict future demand
 *
 * @param data - Historical time series data (must be sorted by date)
 * @param smaWindow - Number of periods to use for SMA (default: 3)
 * @param seasonLength - Number of periods in one season (default: 12 for monthly)
 * @param forecastHorizon - Number of future periods to predict (default: 6)
 */
export function forecast(
  data: TimeSeriesPoint[],
  smaWindow: number = 3,
  seasonLength: number = 12,
  forecastHorizon: number = 6
): ForecastOutput {
  if (data.length < seasonLength) {
    throw new Error(
      `Need at least ${seasonLength} data points for seasonal decomposition. Got ${data.length}.`
    )
  }

  const values = data.map((d) => d.value)

  // 1. Perform seasonal decomposition
  const decomposition = seasonalDecomposition(data, seasonLength)

  // 2. Extract seasonal factors
  const seasonalFactors: number[] = []
  const seasonalSums: number[] = new Array(seasonLength).fill(0)
  const seasonalCounts: number[] = new Array(seasonLength).fill(0)

  decomposition.forEach((d, i) => {
    const pos = i % seasonLength
    seasonalSums[pos] += d.seasonal
    seasonalCounts[pos]++
  })

  for (let i = 0; i < seasonLength; i++) {
    seasonalFactors.push(
      seasonalCounts[i] > 0 ? seasonalSums[i] / seasonalCounts[i] : 0
    )
  }

  // 3. Deseasonalize the data
  const deseasonalized = values.map(
    (v, i) => v - seasonalFactors[i % seasonLength]
  )

  // 4. Compute SMA on deseasonalized data for trend forecast
  const sma = simpleMovingAverage(deseasonalized, smaWindow)
  const lastValidSMA = [...sma].reverse().find((v) => v !== null) ?? 0

  // 5. Generate forecasts
  const lastDate = new Date(data[data.length - 1].date)
  const forecasts: ForecastResult[] = []

  for (let h = 1; h <= forecastHorizon; h++) {
    const futureDate = new Date(lastDate)
    futureDate.setMonth(futureDate.getMonth() + h)

    const seasonIndex = (data.length + h - 1) % seasonLength
    const predicted = Math.max(
      0,
      Math.round(lastValidSMA + seasonalFactors[seasonIndex])
    )

    forecasts.push({
      date: futureDate.toISOString().split("T")[0],
      predicted,
    })
  }

  // 6. Calculate accuracy metrics using in-sample one-step-ahead predictions
  const predictions: number[] = []
  const actuals: number[] = []

  for (let i = smaWindow; i < values.length; i++) {
    const smaValue = sma[i - 1]
    if (smaValue !== null) {
      const seasonIndex = i % seasonLength
      const pred = smaValue + seasonalFactors[seasonIndex]
      predictions.push(pred)
      actuals.push(values[i])
    }
  }

  const mape = calculateMAPE(actuals, predictions)
  const rmse = calculateRMSE(actuals, predictions)

  return {
    forecasts,
    decomposition,
    mape,
    rmse,
    smaWindow,
    seasonLength,
  }
}

/**
 * Mean Absolute Percentage Error (MAPE)
 * Lower is better. Measures average % error.
 * Formula: MAPE = (1/n) * SUM(|actual - predicted| / |actual|) * 100
 */
export function calculateMAPE(
  actuals: number[],
  predictions: number[]
): number {
  if (actuals.length === 0) return 0
  let sum = 0
  let count = 0
  for (let i = 0; i < actuals.length; i++) {
    if (actuals[i] !== 0) {
      sum += Math.abs((actuals[i] - predictions[i]) / actuals[i])
      count++
    }
  }
  return count > 0 ? (sum / count) * 100 : 0
}

/**
 * Root Mean Squared Error (RMSE)
 * Lower is better. Measures average magnitude of errors.
 * Formula: RMSE = sqrt((1/n) * SUM((actual - predicted)^2))
 */
export function calculateRMSE(
  actuals: number[],
  predictions: number[]
): number {
  if (actuals.length === 0) return 0
  const sumSquaredErrors = actuals.reduce((sum, actual, i) => {
    const error = actual - predictions[i]
    return sum + error * error
  }, 0)
  return Math.sqrt(sumSquaredErrors / actuals.length)
}
