import { useState, useMemo } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Checkbox,
} from "@/components/ui/checkbox";
import {
  Share2,
  Package,
  User,
  DollarSign,
  Trash2,
  Plus,
  Edit2,
  Eye,
  Lock,
} from "lucide-react";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";

interface SharedProduct {
  id: string;
  name: string;
  category: string;
  price: number;
  owner: string;
  addedBy: string;
  addedAt: string;
  status: "active" | "archived";
  permissions: {
    canEdit: boolean;
    canDelete: boolean;
    canViewAnalytics: boolean;
  };
  revenue: number;
  sales: number;
}

// Mock data - in production, this would come from tRPC
const MOCK_SHARED_PRODUCTS: SharedProduct[] = [
  {
    id: "prod1",
    name: "Advanced UI Design System",
    category: "design",
    price: 49.99,
    owner: "You",
    addedBy: "You",
    addedAt: "2024-11-15",
    status: "active",
    permissions: {
      canEdit: true,
      canDelete: true,
      canViewAnalytics: true,
    },
    revenue: 2500,
    sales: 50,
  },
  {
    id: "prod2",
    name: "Complete Web Development Course",
    category: "education",
    price: 79.99,
    owner: "Sarah Designer",
    addedBy: "Sarah Designer",
    addedAt: "2024-10-20",
    status: "active",
    permissions: {
      canEdit: false,
      canDelete: false,
      canViewAnalytics: true,
    },
    revenue: 3200,
    sales: 40,
  },
  {
    id: "prod3",
    name: "Photography Presets Bundle",
    category: "photography",
    price: 29.99,
    owner: "You",
    addedBy: "You",
    addedAt: "2024-11-10",
    status: "active",
    permissions: {
      canEdit: true,
      canDelete: true,
      canViewAnalytics: true,
    },
    revenue: 1800,
    sales: 60,
  },
  {
    id: "prod4",
    name: "Music Production Templates",
    category: "music",
    price: 39.99,
    owner: "Mike Developer",
    addedBy: "Mike Developer",
    addedAt: "2024-09-30",
    status: "active",
    permissions: {
      canEdit: false,
      canDelete: false,
      canViewAnalytics: true,
    },
    revenue: 1500,
    sales: 38,
  },
];

const CATEGORIES = [
  "all",
  "design",
  "education",
  "photography",
  "music",
  "video",
  "writing",
  "software",
];

type FilterOption = "all" | "owned" | "shared";

export default function SharedCatalog() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const [products, setProducts] = useState<SharedProduct[]>(MOCK_SHARED_PRODUCTS);
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [filterType, setFilterType] = useState<FilterOption>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedProducts, setSelectedProducts] = useState<string[]>([]);

  const filteredProducts = useMemo(() => {
    let filtered = products;

    // Filter by type
    if (filterType === "owned") {
      filtered = filtered.filter((p) => p.owner === "You");
    } else if (filterType === "shared") {
      filtered = filtered.filter((p) => p.owner !== "You");
    }

    // Filter by category
    if (selectedCategory !== "all") {
      filtered = filtered.filter((p) => p.category === selectedCategory);
    }

    // Filter by search
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (p) =>
          p.name.toLowerCase().includes(query) ||
          p.owner.toLowerCase().includes(query)
      );
    }

    return filtered;
  }, [products, filterType, selectedCategory, searchQuery]);

  const handleSelectProduct = (productId: string) => {
    setSelectedProducts((prev) =>
      prev.includes(productId)
        ? prev.filter((id) => id !== productId)
        : [...prev, productId]
    );
  };

  const handleSelectAll = () => {
    if (selectedProducts.length === filteredProducts.length) {
      setSelectedProducts([]);
    } else {
      setSelectedProducts(filteredProducts.map((p) => p.id));
    }
  };

  const handleRemoveProduct = (productId: string) => {
    setProducts(products.filter((p) => p.id !== productId));
    setSelectedProducts(selectedProducts.filter((id) => id !== productId));
    toast.success(t("catalog.productRemoved", "Product removed from catalog"));
  };

  const handleArchiveProduct = (productId: string) => {
    setProducts(
      products.map((p) =>
        p.id === productId ? { ...p, status: "archived" } : p
      )
    );
    toast.success(t("catalog.productArchived", "Product archived"));
  };

  const totalRevenue = filteredProducts.reduce((sum, p) => sum + p.revenue, 0);
  const totalSales = filteredProducts.reduce((sum, p) => sum + p.sales, 0);
  const averagePrice =
    filteredProducts.length > 0
      ? (filteredProducts.reduce((sum, p) => sum + p.price, 0) /
          filteredProducts.length)
          .toFixed(2)
      : "0.00";

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 py-8">
      <div className="container mx-auto px-4">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <Share2 className="w-8 h-8 text-purple-400" />
            <h1 className="text-4xl font-bold text-white">
              {t("catalog.title", "Shared Catalog")}
            </h1>
          </div>
          <p className="text-gray-300">
            {t(
              "catalog.subtitle",
              "Manage products shared across your team"
            )}
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <Card className="bg-white/10 border-white/20 backdrop-blur-md p-6">
            <p className="text-gray-400 text-sm mb-2">
              {t("catalog.totalProducts", "Total Products")}
            </p>
            <p className="text-3xl font-bold text-white">{filteredProducts.length}</p>
          </Card>

          <Card className="bg-white/10 border-white/20 backdrop-blur-md p-6">
            <p className="text-gray-400 text-sm mb-2">
              {t("catalog.totalRevenue", "Total Revenue")}
            </p>
            <p className="text-3xl font-bold text-green-400">
              ${totalRevenue.toLocaleString()}
            </p>
          </Card>

          <Card className="bg-white/10 border-white/20 backdrop-blur-md p-6">
            <p className="text-gray-400 text-sm mb-2">
              {t("catalog.totalSales", "Total Sales")}
            </p>
            <p className="text-3xl font-bold text-blue-400">{totalSales}</p>
          </Card>

          <Card className="bg-white/10 border-white/20 backdrop-blur-md p-6">
            <p className="text-gray-400 text-sm mb-2">
              {t("catalog.avgPrice", "Avg Price")}
            </p>
            <p className="text-3xl font-bold text-purple-400">${averagePrice}</p>
          </Card>
        </div>

        {/* Filters */}
        <Card className="bg-white/10 border-white/20 backdrop-blur-md p-6 mb-8">
          <div className="space-y-4">
            {/* Search */}
            <Input
              type="text"
              placeholder={t("catalog.searchProducts", "Search products...")}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-white/10 border-white/20 text-white placeholder:text-gray-400"
            />

            {/* Filter Options */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Type Filter */}
              <div>
                <label className="text-sm text-gray-400 mb-2 block">
                  {t("catalog.filterType", "Filter Type")}
                </label>
                <Select value={filterType} onValueChange={(value) => setFilterType(value as FilterOption)}>
                  <SelectTrigger className="bg-white/10 border-white/20 text-white">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-slate-800 border-white/20">
                    <SelectItem value="all">
                      {t("catalog.allProducts", "All Products")}
                    </SelectItem>
                    <SelectItem value="owned">
                      {t("catalog.ownedByMe", "Owned by Me")}
                    </SelectItem>
                    <SelectItem value="shared">
                      {t("catalog.sharedWithMe", "Shared with Me")}
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Category Filter */}
              <div>
                <label className="text-sm text-gray-400 mb-2 block">
                  {t("catalog.category", "Category")}
                </label>
                <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                  <SelectTrigger className="bg-white/10 border-white/20 text-white">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-slate-800 border-white/20">
                    {CATEGORIES.map((cat) => (
                      <SelectItem key={cat} value={cat}>
                        {t(`categories.${cat}`, cat.charAt(0).toUpperCase() + cat.slice(1))}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Add Product Button */}
              <div className="flex items-end">
                <Button className="w-full bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white">
                  <Plus className="w-4 h-4 mr-2" />
                  {t("catalog.addProduct", "Add Product")}
                </Button>
              </div>
            </div>
          </div>
        </Card>

        {/* Products Table */}
        {filteredProducts.length > 0 ? (
          <Card className="bg-white/10 border-white/20 backdrop-blur-md overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-white/5 border-b border-white/10">
                  <tr>
                    <th className="px-6 py-4 text-left">
                      <Checkbox
                        checked={
                          selectedProducts.length === filteredProducts.length &&
                          filteredProducts.length > 0
                        }
                        onChange={handleSelectAll}
                        className="border-white/20"
                      />
                    </th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-300">
                      {t("catalog.product", "Product")}
                    </th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-300">
                      {t("catalog.owner", "Owner")}
                    </th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-300">
                      {t("catalog.price", "Price")}
                    </th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-300">
                      {t("catalog.sales", "Sales")}
                    </th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-300">
                      {t("catalog.revenue", "Revenue")}
                    </th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-300">
                      {t("catalog.actions", "Actions")}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/10">
                  {filteredProducts.map((product) => (
                    <tr
                      key={product.id}
                      className="hover:bg-white/5 transition-colors"
                    >
                      <td className="px-6 py-4">
                        <Checkbox
                          checked={selectedProducts.includes(product.id)}
                          onChange={() => handleSelectProduct(product.id)}
                          className="border-white/20"
                        />
                      </td>
                      <td className="px-6 py-4">
                        <div>
                          <p className="text-white font-medium">{product.name}</p>
                          <p className="text-xs text-gray-400 mt-1">
                            {product.category}
                          </p>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <div className="w-6 h-6 rounded-full bg-gradient-to-br from-purple-400 to-pink-400 flex items-center justify-center text-white text-xs font-semibold">
                            {product.owner.charAt(0)}
                          </div>
                          <span className="text-white text-sm">{product.owner}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-white font-semibold">
                        ${product.price.toFixed(2)}
                      </td>
                      <td className="px-6 py-4 text-blue-400 font-semibold">
                        {product.sales}
                      </td>
                      <td className="px-6 py-4 text-green-400 font-semibold">
                        ${product.revenue.toLocaleString()}
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          {product.permissions.canEdit && (
                            <Button
                              size="sm"
                              variant="ghost"
                              className="text-blue-400 hover:bg-blue-500/10"
                              title={t("catalog.edit", "Edit")}
                            >
                              <Edit2 className="w-4 h-4" />
                            </Button>
                          )}

                          {product.permissions.canViewAnalytics && (
                            <Button
                              size="sm"
                              variant="ghost"
                              className="text-purple-400 hover:bg-purple-500/10"
                              title={t("catalog.analytics", "Analytics")}
                            >
                              <Eye className="w-4 h-4" />
                            </Button>
                          )}

                          {!product.permissions.canEdit && (
                            <Button
                              size="sm"
                              variant="ghost"
                              className="text-gray-500 cursor-not-allowed"
                              title={t("catalog.noPermission", "No permission")}
                              disabled
                            >
                              <Lock className="w-4 h-4" />
                            </Button>
                          )}

                          {product.permissions.canDelete && (
                            <Button
                              size="sm"
                              variant="ghost"
                              className="text-red-400 hover:bg-red-500/10"
                              onClick={() => handleRemoveProduct(product.id)}
                              title={t("catalog.remove", "Remove")}
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        ) : (
          <Card className="bg-white/10 border-white/20 backdrop-blur-md p-12 text-center">
            <Package className="w-12 h-12 text-gray-500 mx-auto mb-4" />
            <p className="text-gray-400 text-lg">
              {t("catalog.noProducts", "No products found")}
            </p>
            <Button
              className="mt-4 bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white"
              onClick={() => {
                setSelectedCategory("all");
                setFilterType("all");
                setSearchQuery("");
              }}
            >
              {t("catalog.clearFilters", "Clear Filters")}
            </Button>
          </Card>
        )}
      </div>
    </div>
  );
}
