import { debugLog, debugError } from './debugUtils';

interface WorkerTask<T = any, R = any> {
  id: string;
  type: string;
  payload: T;
  resolve: (result: R) => void;
  reject: (error: Error) => void;
  timeout?: number;
}

interface WorkerMessage<T = any> {
  id: string;
  type: string;
  payload?: T;
  error?: string;
}

class WorkerManager {
  private workers: Map<string, Worker> = new Map();
  private tasks: Map<string, WorkerTask> = new Map();
  private taskIdCounter = 0;

  /**
   * 创建 Worker
   */
  createWorker(name: string, workerScript: string): void {
    if (this.workers.has(name)) {
      debugLog(`⚠️ [WORKER] Worker ${name} already exists`);
      return;
    }

    try {
      const blob = new Blob([workerScript], { type: 'application/javascript' });
      const workerUrl = URL.createObjectURL(blob);
      const worker = new Worker(workerUrl);

      worker.onmessage = (event) => {
        this.handleWorkerMessage(event.data);
      };

      worker.onerror = (error) => {
        debugError(`❌ [WORKER] Error in ${name}:`, error);
      };

      this.workers.set(name, worker);
      debugLog(`✅ [WORKER] Created worker: ${name}`);

      // 清理 URL
      URL.revokeObjectURL(workerUrl);
    } catch (error) {
      debugError(`❌ [WORKER] Failed to create worker ${name}:`, error);
    }
  }

  /**
   * 处理 Worker 消息
   */
  private handleWorkerMessage(message: WorkerMessage): void {
    const task = this.tasks.get(message.id);
    if (!task) {
      debugLog(`⚠️ [WORKER] No task found for message ${message.id}`);
      return;
    }

    this.tasks.delete(message.id);

    if (message.error) {
      task.reject(new Error(message.error));
    } else {
      task.resolve(message.payload);
    }
  }

  /**
   * 运行任务
   */
  async runTask<T = any, R = any>(
    workerName: string,
    taskType: string,
    payload: T,
    timeout: number = 30000
  ): Promise<R> {
    const worker = this.workers.get(workerName);
    if (!worker) {
      throw new Error(`Worker ${workerName} not found`);
    }

    const taskId = `task_${++this.taskIdCounter}`;

    return new Promise<R>((resolve, reject) => {
      const task: WorkerTask<T, R> = {
        id: taskId,
        type: taskType,
        payload,
        resolve,
        reject,
        timeout
      };

      this.tasks.set(taskId, task);

      // 设置超时
      const timeoutId = setTimeout(() => {
        this.tasks.delete(taskId);
        reject(new Error(`Task ${taskId} timed out`));
      }, timeout);

      // 发送任务到 Worker
      worker.postMessage({
        id: taskId,
        type: taskType,
        payload
      });

      // 任务完成时清除超时
      const originalResolve = resolve;
      const originalReject = reject;

      task.resolve = (result: R) => {
        clearTimeout(timeoutId);
        originalResolve(result);
      };

      task.reject = (error: Error) => {
        clearTimeout(timeoutId);
        originalReject(error);
      };
    });
  }

  /**
   * 终止 Worker
   */
  terminateWorker(name: string): void {
    const worker = this.workers.get(name);
    if (worker) {
      worker.terminate();
      this.workers.delete(name);
      debugLog(`🔴 [WORKER] Terminated worker: ${name}`);
    }
  }

  /**
   * 终止所有 Worker
   */
  terminateAllWorkers(): void {
    this.workers.forEach((worker, name) => {
      worker.terminate();
      debugLog(`🔴 [WORKER] Terminated worker: ${name}`);
    });
    this.workers.clear();
    this.tasks.clear();
  }

  /**
   * 获取 Worker 状态
   */
  getWorkerStatus(): Record<string, { exists: boolean; pendingTasks: number }> {
    const status: Record<string, { exists: boolean; pendingTasks: number }> = {};

    this.workers.forEach((_, name) => {
      const pendingTasks = Array.from(this.tasks.values()).filter(
        task => task.type.startsWith(name)
      ).length;

      status[name] = {
        exists: true,
        pendingTasks
      };
    });

    return status;
  }
}

// 预定义的 Worker 脚本

/**
 * 图片处理 Worker
 */
export const imageProcessorWorkerScript = `
self.onmessage = function(e) {
  const { id, type, payload } = e.data;
  
  try {
    switch (type) {
      case 'compress':
        // 图片压缩逻辑
        const { imageData, quality } = payload;
        const compressedData = compressImage(imageData, quality);
        self.postMessage({ id, payload: compressedData });
        break;
        
      case 'resize':
        // 图片大小调整逻辑
        const { imageData: resizeData, width, height } = payload;
        const resizedData = resizeImage(resizeData, width, height);
        self.postMessage({ id, payload: resizedData });
        break;
        
      default:
        self.postMessage({ id, error: 'Unknown task type: ' + type });
    }
  } catch (error) {
    self.postMessage({ id, error: error.message });
  }
};

function compressImage(imageData, quality) {
  // 实现图片压缩逻辑
  return imageData; // 简化示例
}

function resizeImage(imageData, width, height) {
  // 实现图片大小调整逻辑
  return imageData; // 简化示例
}
`;

/**
 * 数据处理 Worker
 */
export const dataProcessorWorkerScript = `
self.onmessage = function(e) {
  const { id, type, payload } = e.data;
  
  try {
    switch (type) {
      case 'sort':
        const { data, field, order } = payload;
        const sortedData = sortData(data, field, order);
        self.postMessage({ id, payload: sortedData });
        break;
        
      case 'filter':
        const { data: filterData, predicate } = payload;
        const filteredData = filterData.filter(new Function('item', 'return ' + predicate));
        self.postMessage({ id, payload: filteredData });
        break;
        
      case 'calculate':
        const { numbers, operation } = payload;
        const result = calculateNumbers(numbers, operation);
        self.postMessage({ id, payload: result });
        break;
        
      default:
        self.postMessage({ id, error: 'Unknown task type: ' + type });
    }
  } catch (error) {
    self.postMessage({ id, error: error.message });
  }
};

function sortData(data, field, order) {
  return data.sort((a, b) => {
    const aVal = a[field];
    const bVal = b[field];
    if (order === 'asc') {
      return aVal > bVal ? 1 : -1;
    } else {
      return aVal < bVal ? 1 : -1;
    }
  });
}

function calculateNumbers(numbers, operation) {
  switch (operation) {
    case 'sum':
      return numbers.reduce((sum, num) => sum + num, 0);
    case 'average':
      return numbers.reduce((sum, num) => sum + num, 0) / numbers.length;
    case 'max':
      return Math.max(...numbers);
    case 'min':
      return Math.min(...numbers);
    default:
      throw new Error('Unknown operation: ' + operation);
  }
}
`;

// 创建全局 Worker 管理器
export const workerManager = new WorkerManager();

// 页面卸载时清理 Workers
if (typeof window !== 'undefined') {
  window.addEventListener('beforeunload', () => {
    workerManager.terminateAllWorkers();
  });
}

export { WorkerManager };
