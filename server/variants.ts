/**
 * Product Variant Management System
 * Enables creators to offer product variants with different pricing and inventory
 */

export interface ProductVariant {
  id: string;
  productId: string;
  name: string; // e.g., "Standard Edition", "Pro Edition"
  description?: string;
  sku: string; // Stock keeping unit
  price: number;
  originalPrice?: number; // For discounts
  inventory: number;
  attributes: Record<string, string>; // e.g., { size: "Large", color: "Blue" }
  images?: string[]; // Variant-specific images
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface VariantAttribute {
  id: string;
  productId: string;
  name: string; // e.g., "Size", "Color"
  values: string[]; // e.g., ["Small", "Medium", "Large"]
  displayType: 'dropdown' | 'color' | 'image' | 'text';
  isRequired: boolean;
}

export interface VariantInventory {
  variantId: string;
  quantity: number;
  reserved: number; // Quantity in pending orders
  available: number; // quantity - reserved
  lowStockThreshold: number;
  reorderPoint: number;
}

class VariantManager {
  private variants: Map<string, ProductVariant> = new Map();
  private attributes: Map<string, VariantAttribute> = new Map();
  private inventory: Map<string, VariantInventory> = new Map();

  /**
   * Create a new product variant
   */
  createVariant(
    productId: string,
    name: string,
    sku: string,
    price: number,
    inventory: number,
    attributes: Record<string, string>
  ): ProductVariant {
    const variantId = `variant_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

    const variant: ProductVariant = {
      id: variantId,
      productId,
      name,
      sku,
      price,
      inventory,
      attributes,
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    this.variants.set(variantId, variant);

    // Initialize inventory tracking
    this.inventory.set(variantId, {
      variantId,
      quantity: inventory,
      reserved: 0,
      available: inventory,
      lowStockThreshold: Math.ceil(inventory * 0.2),
      reorderPoint: Math.ceil(inventory * 0.1),
    });

    return variant;
  }

  /**
   * Get variant by ID
   */
  getVariant(variantId: string): ProductVariant | undefined {
    return this.variants.get(variantId);
  }

  /**
   * Get all variants for a product
   */
  getProductVariants(productId: string): ProductVariant[] {
    return Array.from(this.variants.values()).filter(v => v.productId === productId && v.isActive);
  }

  /**
   * Update variant details
   */
  updateVariant(variantId: string, updates: Partial<ProductVariant>): ProductVariant | undefined {
    const variant = this.variants.get(variantId);
    if (!variant) return undefined;

    const updated = {
      ...variant,
      ...updates,
      id: variant.id,
      productId: variant.productId,
      createdAt: variant.createdAt,
      updatedAt: new Date(),
    };

    this.variants.set(variantId, updated);
    return updated;
  }

  /**
   * Delete a variant (soft delete)
   */
  deleteVariant(variantId: string): boolean {
    const variant = this.variants.get(variantId);
    if (!variant) return false;

    variant.isActive = false;
    variant.updatedAt = new Date();
    this.variants.set(variantId, variant);
    return true;
  }

  /**
   * Create variant attribute (e.g., Size, Color)
   */
  createAttribute(
    productId: string,
    name: string,
    values: string[],
    displayType: 'dropdown' | 'color' | 'image' | 'text' = 'dropdown',
    isRequired: boolean = true
  ): VariantAttribute {
    const attributeId = `attr_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

    const attribute: VariantAttribute = {
      id: attributeId,
      productId,
      name,
      values,
      displayType,
      isRequired,
    };

    this.attributes.set(attributeId, attribute);
    return attribute;
  }

  /**
   * Get attributes for a product
   */
  getProductAttributes(productId: string): VariantAttribute[] {
    return Array.from(this.attributes.values()).filter(a => a.productId === productId);
  }

  /**
   * Reserve inventory for an order
   */
  reserveInventory(variantId: string, quantity: number): boolean {
    const inv = this.inventory.get(variantId);
    if (!inv || inv.available < quantity) return false;

    inv.reserved += quantity;
    inv.available = inv.quantity - inv.reserved;
    this.inventory.set(variantId, inv);
    return true;
  }

  /**
   * Release reserved inventory (for cancelled orders)
   */
  releaseInventory(variantId: string, quantity: number): boolean {
    const inv = this.inventory.get(variantId);
    if (!inv || inv.reserved < quantity) return false;

    inv.reserved -= quantity;
    inv.available = inv.quantity - inv.reserved;
    this.inventory.set(variantId, inv);
    return true;
  }

  /**
   * Confirm inventory deduction (for completed purchases)
   */
  confirmInventoryDeduction(variantId: string, quantity: number): boolean {
    const inv = this.inventory.get(variantId);
    if (!inv || inv.reserved < quantity) return false;

    inv.quantity -= quantity;
    inv.reserved -= quantity;
    inv.available = inv.quantity - inv.reserved;
    this.inventory.set(variantId, inv);
    return true;
  }

  /**
   * Get inventory status
   */
  getInventoryStatus(variantId: string): VariantInventory | undefined {
    return this.inventory.get(variantId);
  }

  /**
   * Check if inventory is low
   */
  isLowStock(variantId: string): boolean {
    const inv = this.inventory.get(variantId);
    return inv ? inv.available <= inv.lowStockThreshold : false;
  }

  /**
   * Get all variants with low stock
   */
  getLowStockVariants(productId: string): ProductVariant[] {
    return this.getProductVariants(productId).filter(v => this.isLowStock(v.id));
  }

  /**
   * Calculate variant pricing with discounts
   */
  calculateVariantPrice(
    variantId: string,
    discountPercentage: number = 0,
    quantity: number = 1
  ): { basePrice: number; discount: number; finalPrice: number; total: number } {
    const variant = this.variants.get(variantId);
    if (!variant) {
      return { basePrice: 0, discount: 0, finalPrice: 0, total: 0 };
    }

    const basePrice = variant.price * quantity;
    const discount = basePrice * (discountPercentage / 100);
    const finalPrice = variant.price - (variant.price * discountPercentage) / 100;
    const total = finalPrice * quantity;

    return {
      basePrice,
      discount,
      finalPrice,
      total,
    };
  }

  /**
   * Get variant recommendations based on purchase history
   */
  getVariantRecommendations(
    variantId: string,
    allVariants: ProductVariant[]
  ): ProductVariant[] {
    const variant = this.variants.get(variantId);
    if (!variant) return [];

    // Recommend other variants of the same product
    return allVariants.filter(
      v => v.productId === variant.productId && v.id !== variantId && v.isActive
    );
  }

  /**
   * Generate variant combination matrix
   */
  generateVariantMatrix(
    productId: string,
    attributes: VariantAttribute[]
  ): Array<Record<string, string>> {
    if (attributes.length === 0) return [{}];

    const combinations: Array<Record<string, string>> = [];

    function generateCombinations(
      index: number,
      current: Record<string, string>
    ) {
      if (index === attributes.length) {
        combinations.push({ ...current });
        return;
      }

      const attr = attributes[index];
      for (const value of attr.values) {
        current[attr.name] = value;
        generateCombinations(index + 1, current);
      }
    }

    generateCombinations(0, {});
    return combinations;
  }

  /**
   * Bulk create variants from matrix
   */
  bulkCreateVariants(
    productId: string,
    basePrice: number,
    combinations: Array<Record<string, string>>
  ): ProductVariant[] {
    const created: ProductVariant[] = [];

    for (const combo of combinations) {
      const name = Object.values(combo).join(' - ') || 'Default';
      const sku = `${productId}-${Object.values(combo).join('-').toLowerCase()}`;

      const variant = this.createVariant(productId, name, sku, basePrice, 100, combo);
      created.push(variant);
    }

    return created;
  }
}

export const variantManager = new VariantManager();

export default variantManager;
