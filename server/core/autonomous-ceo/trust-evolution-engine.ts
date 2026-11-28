export class TrustEvolutionEngine {
  private static baseTrust = 50; // out of 100

  public static evolveTrust(delta: number) {
    this.baseTrust = Math.max(0, Math.min(100, this.baseTrust + delta));
  }

  public static getTrustScore(): number {
    return this.baseTrust;
  }
}
