/**
 * @file product-manager.ts
 * @description Enterprise Product Manager for EAOS v2.
 * Oversees digital product lines, feature roadmaps, release lifecycles, and version deployments.
 *
 * @architecture Enterprise Business Operating Layer
 * @cohesion High - Focused on product features, release trains, product specifications, and deployment milestones.
 */

import { EventDispatcher } from '../event-dispatcher';
import { createEnterpriseEvent } from '../event-contract';

export interface ProductFeature {
  id: string;
  title: string;
  specification: string;
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  status: 'BACKLOG' | 'IN_PROGRESS' | 'COMPLETED';
}

export interface ProductRelease {
  id: string;
  version: string;
  features: string[]; // Feature IDs
  releaseDate: Date;
  completed: boolean;
}

export class ProductManager {
  private static instance: ProductManager;
  private eventDispatcher = EventDispatcher.getInstance();
  private features: Map<string, ProductFeature> = new Map();
  private releases: Map<string, ProductRelease> = new Map();

  private constructor() {
    this.seedDefaultProduct();
  }

  public static getInstance(): ProductManager {
    if (!ProductManager.instance) {
      ProductManager.instance = new ProductManager();
    }
    return ProductManager.instance;
  }

  private seedDefaultProduct(): void {
    this.features.set('feat-01', {
      id: 'feat-01',
      title: 'Autonomous Business Layer Modules',
      specification: 'Self-governing operational modules across sales, HR, operations, and procurement.',
      priority: 'CRITICAL',
      status: 'COMPLETED'
    });
  }

  /**
   * Defines a new product feature in the roadmap backlog.
   */
  public async createFeature(title: string, specification: string, priority: ProductFeature['priority'] = 'HIGH'): Promise<ProductFeature> {
    const feature: ProductFeature = {
      id: `feat-${Math.random().toString(36).substring(2, 6)}-${Date.now()}`,
      title,
      specification,
      priority,
      status: 'BACKLOG'
    };

    this.features.set(feature.id, feature);

    await this.eventDispatcher.publish(
      createEnterpriseEvent({
        type: 'product.feature.created',
        source: 'product-manager',
        payload: { featureId: feature.id, title: feature.title, priority: feature.priority }
      })
    );

    return feature;
  }

  /**
   * Concludes a product release deployment train.
   */
  public async completeRelease(version: string, featureIds: string[]): Promise<ProductRelease> {
    const release: ProductRelease = {
      id: `rel-${version.replace(/\./g, '-')}-${Date.now()}`,
      version,
      features: featureIds,
      releaseDate: new Date(),
      completed: true
    };

    this.releases.set(release.id, release);

    // Mark features as completed
    for (const fid of featureIds) {
      const f = this.features.get(fid);
      if (f) {
        f.status = 'COMPLETED';
        this.features.set(fid, f);
      }
    }

    await this.eventDispatcher.publish(
      createEnterpriseEvent({
        type: 'product.release.completed',
        source: 'product-manager',
        payload: { releaseId: release.id, version: release.version, featuresCount: featureIds.length }
      })
    );

    return release;
  }

  public getFeature(id: string): ProductFeature | null {
    return this.features.get(id) || null;
  }

  public listFeatures(): ProductFeature[] {
    return Array.from(this.features.values());
  }

  public listReleases(): ProductRelease[] {
    return Array.from(this.releases.values());
  }
}
