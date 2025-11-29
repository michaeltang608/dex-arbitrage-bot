import { cronScheduler, ScheduledTask } from "./cronScheduler";
import { logger } from "../utils/logger";
import { dexService } from "../services/dexService";

export class MonitorScheduler {
  private taskId = "price-monitor";

  /**
   * Setup all scheduled tasks for monitoring
   */
  initialize(): void {
    // Task 1: Price monitoring every 5 seconds
    const priceMonitorTask: ScheduledTask = {
      id: this.taskId,
      name: "Price Monitor",
      cronExpression: "*/5 * * * * *", // Every 5 seconds
      task: this.priceMonitorTask.bind(this),
      enabled: true,
    };
    cronScheduler.addTask(priceMonitorTask);
    logger.info("Monitor scheduler tasks configured");
  }

  /**
   * Start all monitoring tasks
   */
  start(): void {
    cronScheduler.startAll();
    logger.info("Monitor scheduler started");
  }

  /**
   * Stop all monitoring tasks
   */
  stop(): void {
    cronScheduler.stopAll();
    logger.info("Monitor scheduler stopped");
  }

  /**
   * Price monitoring task - runs every 5 seconds
   */
  private async priceMonitorTask(): Promise<void> {
    try {
      // const pairPrices: { dex: string; price: string }[] = [];
      const tokenA = "WBTC";
      const tokenB = "WETH";
      const price_A_B = await dexService.getTokenPriceByPath(
        `USDT,${tokenA},${tokenB},USDT`,
        "500,500,500",
        "1000"
      );
      console.log("price_A_B", price_A_B);
      console.log(`price_${tokenA}_${tokenB}: ${price_A_B}`);
      const price_B_A = await dexService.getTokenPriceByPath(
        `USDT,${tokenB},${tokenA},USDT`,
        "500,500,500",
        "1000"
      );
      console.log(`price_${tokenB}_${tokenA}: ${price_B_A}`);
    } catch (error) {
      logger.error("Error in price monitoring task:", error);
    }
  }

  /**
   * Update price monitoring frequency
   * @param seconds New interval in seconds
   */
  updatePriceMonitorFrequency(seconds: number): boolean {
    const cronExpression = `*/${seconds} * * * * *`;
    return cronScheduler.updateTaskSchedule(this.taskId, cronExpression);
  }

  /**
   * Enable/disable specific tasks
   */
  enablePriceMonitor(): boolean {
    return cronScheduler.enableTask(this.taskId);
  }

  disablePriceMonitor(): boolean {
    return cronScheduler.disableTask(this.taskId);
  }

  enableArbitrageScan(): boolean {
    return cronScheduler.enableTask("arbitrage-scan");
  }

  disableArbitrageScan(): boolean {
    return cronScheduler.disableTask("arbitrage-scan");
  }

  /**
   * Get scheduler status
   */
  getStatus() {
    return {
      scheduler: cronScheduler.getStats(),
      tasks: cronScheduler.getAllTasks().map((task) => ({
        ...task,
        status: cronScheduler.getTaskStatus(task.id),
      })),
    };
  }
}

// Export singleton instance
export const monitorScheduler = new MonitorScheduler();
