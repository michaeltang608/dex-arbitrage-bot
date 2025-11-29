import * as cron from "node-cron";
import { logger } from "../utils/logger";

export interface ScheduledTask {
  id: string;
  name: string;
  cronExpression: string;
  task: () => Promise<void> | void;
  enabled: boolean;
}

export class CronScheduler {
  private tasks: Map<string, cron.ScheduledTask> = new Map();
  private taskDefinitions: Map<string, ScheduledTask> = new Map();

  /**
   * Add a new scheduled task
   * @param taskDefinition Task configuration
   * @returns true if task was added successfully
   */
  addTask(taskDefinition: ScheduledTask): boolean {
    try {
      // Validate cron expression
      if (!cron.validate(taskDefinition.cronExpression)) {
        logger.error(
          `Invalid cron expression: ${taskDefinition.cronExpression}`
        );
        return false;
      }

      // Store task definition
      this.taskDefinitions.set(taskDefinition.id, taskDefinition);

      // Create and start the cron task if enabled
      if (taskDefinition.enabled) {
        this.startTask(taskDefinition.id);
      }

      logger.info(
        `Added scheduled task: ${taskDefinition.name} (${taskDefinition.cronExpression})`
      );
      return true;
    } catch (error) {
      logger.error(`Failed to add task ${taskDefinition.name}:`, error);
      return false;
    }
  }

  /**
   * Start a specific task by ID
   * @param taskId Task identifier
   * @returns true if task was started successfully
   */
  startTask(taskId: string): boolean {
    const taskDefinition = this.taskDefinitions.get(taskId);
    if (!taskDefinition) {
      logger.error(`Task not found: ${taskId}`);
      return false;
    }

    // Stop existing task if running
    this.stopTask(taskId);

    try {
      const cronTask = cron.schedule(
        taskDefinition.cronExpression,
        async () => {
          try {
            logger.info(`Executing scheduled task: ${taskDefinition.name}`);
            await taskDefinition.task();
          } catch (error) {
            logger.error(`Error executing task ${taskDefinition.name}:`, error);
          }
        },
        {
          scheduled: false, // Don't start immediately
          timezone: "UTC",
        }
      );

      this.tasks.set(taskId, cronTask);
      cronTask.start();

      logger.info(`Started scheduled task: ${taskDefinition.name}`);
      return true;
    } catch (error) {
      logger.error(`Failed to start task ${taskDefinition.name}:`, error);
      return false;
    }
  }

  /**
   * Stop a specific task by ID
   * @param taskId Task identifier
   * @returns true if task was stopped successfully
   */
  stopTask(taskId: string): boolean {
    const cronTask = this.tasks.get(taskId);
    if (cronTask) {
      cronTask.stop();
      this.tasks.delete(taskId);
      logger.info(`Stopped scheduled task: ${taskId}`);
      return true;
    }
    return false;
  }

  /**
   * Enable a task (start if not running)
   * @param taskId Task identifier
   * @returns true if task was enabled successfully
   */
  enableTask(taskId: string): boolean {
    const taskDefinition = this.taskDefinitions.get(taskId);
    if (!taskDefinition) {
      logger.error(`Task not found: ${taskId}`);
      return false;
    }

    taskDefinition.enabled = true;
    return this.startTask(taskId);
  }

  /**
   * Disable a task (stop if running)
   * @param taskId Task identifier
   * @returns true if task was disabled successfully
   */
  disableTask(taskId: string): boolean {
    const taskDefinition = this.taskDefinitions.get(taskId);
    if (!taskDefinition) {
      logger.error(`Task not found: ${taskId}`);
      return false;
    }

    taskDefinition.enabled = false;
    return this.stopTask(taskId);
  }

  /**
   * Update task cron expression
   * @param taskId Task identifier
   * @param newCronExpression New cron expression
   * @returns true if task was updated successfully
   */
  updateTaskSchedule(taskId: string, newCronExpression: string): boolean {
    const taskDefinition = this.taskDefinitions.get(taskId);
    if (!taskDefinition) {
      logger.error(`Task not found: ${taskId}`);
      return false;
    }

    if (!cron.validate(newCronExpression)) {
      logger.error(`Invalid cron expression: ${newCronExpression}`);
      return false;
    }

    const wasRunning = this.tasks.has(taskId);
    taskDefinition.cronExpression = newCronExpression;

    if (wasRunning) {
      this.startTask(taskId);
    }

    logger.info(
      `Updated schedule for task ${taskDefinition.name}: ${newCronExpression}`
    );
    return true;
  }

  /**
   * Get all task definitions
   * @returns Array of task definitions
   */
  getAllTasks(): ScheduledTask[] {
    return Array.from(this.taskDefinitions.values());
  }

  /**
   * Get task status
   * @param taskId Task identifier
   * @returns Task status information
   */
  getTaskStatus(taskId: string): {
    running: boolean;
    enabled: boolean;
    definition?: ScheduledTask;
  } {
    const definition = this.taskDefinitions.get(taskId);
    return {
      running: this.tasks.has(taskId),
      enabled: definition?.enabled || false,
      definition,
    };
  }

  /**
   * Start all enabled tasks
   */
  startAll(): void {
    this.taskDefinitions.forEach((taskDefinition, taskId) => {
      if (taskDefinition.enabled) {
        this.startTask(taskId);
      }
    });
    logger.info("Started all enabled scheduled tasks");
  }

  /**
   * Stop all running tasks
   */
  stopAll(): void {
    this.tasks.forEach((cronTask) => {
      cronTask.stop();
    });
    this.tasks.clear();
    logger.info("Stopped all scheduled tasks");
  }

  /**
   * Remove a task completely
   * @param taskId Task identifier
   * @returns true if task was removed successfully
   */
  removeTask(taskId: string): boolean {
    this.stopTask(taskId);
    const removed = this.taskDefinitions.delete(taskId);
    if (removed) {
      logger.info(`Removed scheduled task: ${taskId}`);
    }
    return removed;
  }

  /**
   * Get scheduler statistics
   * @returns Scheduler statistics
   */
  getStats(): {
    totalTasks: number;
    runningTasks: number;
    enabledTasks: number;
  } {
    const totalTasks = this.taskDefinitions.size;
    const runningTasks = this.tasks.size;
    const enabledTasks = Array.from(this.taskDefinitions.values()).filter(
      (task) => task.enabled
    ).length;

    return {
      totalTasks,
      runningTasks,
      enabledTasks,
    };
  }
}

// Export singleton instance
export const cronScheduler = new CronScheduler();
