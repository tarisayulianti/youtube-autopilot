/**
 * @file config-manager.ts
 * @description Centralized Enterprise Configuration Manager for EAOS v2.
 * Strictly manages all system parameters, environmental mappings, and classification profiles.
 *
 * @architecture Configuration Architecture
 * @cohesion High - Focused on system variables validation and fallback handling.
 */

import dotenv from 'dotenv';
import path from 'path';
import fs from 'fs';

// Automatically load dotenv profiles at bootstrap
dotenv.config();

export type EnvironmentType = 'LOCAL' | 'DEV' | 'TEST' | 'PROD' | 'CLOUD';

export class ConfigManager {
  private static instance: ConfigManager;
  private configMap: Map<string, string> = new Map();
  private env: EnvironmentType = 'LOCAL';

  private constructor() {
    this.classifyEnvironment();
    this.hydrateFromProcessEnv();
  }

  public static getInstance(): ConfigManager {
    if (!ConfigManager.instance) {
      ConfigManager.instance = new ConfigManager();
    }
    return ConfigManager.instance;
  }

  /**
   * Classify the operating environment based on standard runtime indicators.
   */
  private classifyEnvironment(): void {
    const envVar = (process.env.NODE_ENV || 'development').toUpperCase();
    if (envVar.includes('PROD') || envVar === 'PRODUCTION') {
      this.env = 'PROD';
    } else if (envVar.includes('TEST')) {
      this.env = 'TEST';
    } else if (envVar.includes('DEV') || envVar === 'DEVELOPMENT') {
      this.env = 'DEV';
    } else if (process.env.K_SERVICE || process.env.GOOGLE_CLOUD_PROJECT) {
      this.env = 'CLOUD';
    } else {
      this.env = 'LOCAL';
    }
  }

  /**
   * Sync and cache all process.env variables into our high-integrity config map.
   */
  private hydrateFromProcessEnv(): void {
    for (const [key, value] of Object.entries(process.env)) {
      if (value !== undefined) {
        this.configMap.set(key, value);
      }
    }
    // Set default values if not present
    if (!this.configMap.has('DB_PROVIDER')) {
      this.configMap.set('DB_PROVIDER', 'json');
    }
  }

  /**
   * Retrieves the current operating environment.
   */
  public getEnvironment(): EnvironmentType {
    return this.env;
  }

  /**
   * Retrieves a string configuration value.
   */
  public get(key: string, defaultValue = ''): string {
    return this.configMap.get(key) || defaultValue;
  }

  /**
   * Retrieves a numeric configuration value.
   */
  public getNumber(key: string, defaultValue = 0): number {
    const raw = this.configMap.get(key);
    if (raw === undefined) return defaultValue;
    const parsed = parseInt(raw, 10);
    return isNaN(parsed) ? defaultValue : parsed;
  }

  /**
   * Retrieves a boolean configuration value.
   */
  public getBoolean(key: string, defaultValue = false): boolean {
    const raw = this.configMap.get(key);
    if (raw === undefined) return defaultValue;
    const val = raw.toLowerCase();
    return val === 'true' || val === '1' || val === 'yes' || val === 'on';
  }

  /**
   * Override a configuration value dynamically (for testing/runtime toggling).
   */
  public set(key: string, value: string): void {
    this.configMap.set(key, value);
  }

  /**
   * Returns a clean dictionary copy of all loaded configuration pairs.
   */
  public getSnapshot(): Record<string, string> {
    const result: Record<string, string> = {};
    for (const [key, val] of this.configMap.entries()) {
      // Mask potentially sensitive credentials from general configuration listing
      if (key.includes('KEY') || key.includes('PASSWORD') || key.includes('SECRET')) {
        result[key] = '********';
      } else {
        result[key] = val;
      }
    }
    return result;
  }
}
