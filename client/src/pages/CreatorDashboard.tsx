import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { trpc } from "@/lib/trpc";
import { Plus, Edit, Trash2, TrendingUp, DollarSign, Package, Eye } from "lucide-react";
import { Link, useLocation } from "wouter";
import { useState } from "react";
import { toast } from "sonner";
import { getLoginUrl } from "@/const";
import { useTranslation } from "react-i18next";

export default function CreatorDashboard() {
  const { isAuthenticated, user, loading } = useAuth();
  const { t } = useTranslation();
  const [, setLocation] = useLocation();
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [newProduct, setNewProduct] = useState({
    title: "",
    description: "",
    price: "",
    categoryId: "",
    status: "draft" as "draft" | "published" | "archived",
  });

  const utils = trpc.useUtils();
  const { data: products, isLoading: productsLoading } = trpc.products.myProducts.useQuery(
    undefined,
    { enabled: isAuthenticated }
  );
  const { data: stats } = trpc.creator.stats.useQuery(
    undefined,
    { enabled: isAuthenticated }
  );
  const { data: categories } = trpc.categories.list.useQuery();

  const createMutation = trpc.products.create.useMutation({
    onSuccess: () => {
      toast.success("Product created successfully!");
      setIsCreateDialogOpen(false);
      setNewProduct({ title: "", description: "", price: "", categoryId: "", status: "draft" });
      utils.products.myProducts.invalidate();
      utils.creator.stats.invalidate();
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  const deleteMutation = trpc.products.delete.useMutation({
    onSuccess: () => {
      toast.success("Product deleted successfully!");
      utils.products.myProducts.invalidate();
      utils.creator.stats.invalidate();
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  const becomeCreatorMutation = trpc.auth.becomeCreator.useMutation({
    onSuccess: () => {
      toast.success("Welcome to Elixio Creators!");
      window.location.reload();
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  const [storeName, setStoreName] = useState("");

  const handleCreateProduct = () => {
    const priceInCents = Math.round(parseFloat(newProduct.price) * 100);
    if (isNaN(priceInCents) || priceInCents < 0) {
      toast.error("Please enter a valid price");
      return;
    }

    createMutation.mutate({
      ...newProduct,
      price: priceInCents,
      categoryId: newProduct.categoryId ? parseInt(newProduct.categoryId) : undefined,
    });
  };

  if (loading || productsLoading) {
    return (
      <div className="min-h-screen bg-gradient-purple text-white flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-purple-300"></div>
          <p className="mt-4 text-purple-200">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gradient-purple text-white flex items-center justify-center">
        <div className="text-center glassmorphism p-12 rounded-2xl max-w-md">
          <Package className="w-16 h-16 text-purple-300 mx-auto mb-4" />
          <h2 className="text-2xl font-bold mb-4">Sign In Required</h2>
          <p className="text-purple-200 mb-6">
            Please sign in to access the creator dashboard
          </p>
          <Button 
            onClick={() => window.location.href = getLoginUrl()}
            className="bg-gradient-to-r from-purple-600 to-purple-700 hover:from-purple-700 hover:to-purple-800"
          >
            Sign In
          </Button>
        </div>
      </div>
    );
  }

  // Check if user is a creator
  if (!user?.isCreator) {
    return (
      <div className="min-h-screen bg-gradient-purple text-white flex items-center justify-center">
        <div className="text-center glassmorphism p-12 rounded-2xl max-w-md">
          <Package className="w-16 h-16 text-purple-300 mx-auto mb-4" />
          <h2 className="text-2xl font-bold mb-4">Become a Creator</h2>
          <p className="text-purple-200 mb-6">
            Start selling your digital products on Elixio
          </p>
          <div className="space-y-4">
            <div>
              <Label htmlFor="storeName" className="text-white">Store Name</Label>
              <Input
                id="storeName"
                value={storeName}
                onChange={(e) => setStoreName(e.target.value)}
                placeholder="Enter your store name"
                className="bg-white/10 border-white/20 text-white placeholder:text-purple-300"
              />
            </div>
            <Button 
              onClick={() => becomeCreatorMutation.mutate({ storeName })}
              disabled={!storeName || becomeCreatorMutation.isPending}
              className="w-full bg-gradient-to-r from-purple-600 to-purple-700 hover:from-purple-700 hover:to-purple-800"
            >
              {becomeCreatorMutation.isPending ? "Creating..." : "Become a Creator"}
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-purple text-white">
      {/* Navigation */}
      <nav className="fixed top-0 w-full z-50 glassmorphism py-4">
        <div className="container flex items-center justify-between">
          <Link href="/">
            <div className="text-3xl font-bold cursor-pointer">
              <span className="text-purple-300">Elix</span>
              <span className="text-indigo-300">io</span>
            </div>
          </Link>
          <div className="flex items-center gap-4">
            <Button
              variant="outline"
              onClick={() => setLocation('/analytics')}
              className="border-white/20 text-white hover:bg-white/10"
            >
              {t('analytics.title')}
            </Button>
            <Button
              variant="outline"
              onClick={() => setLocation('/marketplace')}
              className="border-white/20 text-white hover:bg-white/10"
            >
              {t('marketplace.title')}
            </Button>
            <Button
              variant="outline"
              onClick={() => setLocation('/buyer-library')}
              className="border-white/20 text-white hover:bg-white/10"
            >
              {t('library.title')}
            </Button>
          </div>
        </div>
      </nav>

      <div className="pt-32 pb-20">
        <div className="container">
          {/* Header */}
          <div className="flex items-center justify-between mb-12">
            <div>
              <h1 className="text-5xl font-bold mb-2 subtle-glow">Creator Dashboard</h1>
              <p className="text-xl text-purple-100">
                {user?.storeName || "Your Store"}
              </p>
            </div>
            <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
              <DialogTrigger asChild>
                <Button className="bg-gradient-to-r from-purple-600 to-purple-700 hover:from-purple-700 hover:to-purple-800">
                  <Plus className="w-4 h-4 mr-2" />
                  Create Product
                </Button>
              </DialogTrigger>
              <DialogContent className="bg-gradient-purple border-white/20 text-white max-w-2xl">
                <DialogHeader>
                  <DialogTitle>Create New Product</DialogTitle>
                  <DialogDescription className="text-purple-200">
                    Add a new digital product to your store
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="title">Product Title</Label>
                    <Input
                      id="title"
                      value={newProduct.title}
                      onChange={(e) => setNewProduct({ ...newProduct, title: e.target.value })}
                      placeholder="Enter product title"
                      className="bg-white/10 border-white/20 text-white placeholder:text-purple-300"
                    />
                  </div>
                  <div>
                    <Label htmlFor="description">Description</Label>
                    <Textarea
                      id="description"
                      value={newProduct.description}
                      onChange={(e) => setNewProduct({ ...newProduct, description: e.target.value })}
                      placeholder="Describe your product"
                      rows={4}
                      className="bg-white/10 border-white/20 text-white placeholder:text-purple-300"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="price">Price (USD)</Label>
                      <Input
                        id="price"
                        type="number"
                        step="0.01"
                        min="0"
                        value={newProduct.price}
                        onChange={(e) => setNewProduct({ ...newProduct, price: e.target.value })}
                        placeholder="0.00"
                        className="bg-white/10 border-white/20 text-white placeholder:text-purple-300"
                      />
                    </div>
                    <div>
                      <Label htmlFor="category">Category</Label>
                      <Select
                        value={newProduct.categoryId}
                        onValueChange={(value) => setNewProduct({ ...newProduct, categoryId: value })}
                      >
                        <SelectTrigger className="bg-white/10 border-white/20 text-white">
                          <SelectValue placeholder="Select category" />
                        </SelectTrigger>
                        <SelectContent className="bg-purple-900 border-white/20 text-white">
                          {categories?.map((cat) => (
                            <SelectItem key={cat.id} value={cat.id.toString()}>
                              {cat.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <div>
                    <Label htmlFor="status">Status</Label>
                    <Select
                      value={newProduct.status}
                      onValueChange={(value: "draft" | "published" | "archived") => 
                        setNewProduct({ ...newProduct, status: value })
                      }
                    >
                      <SelectTrigger className="bg-white/10 border-white/20 text-white">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="bg-purple-900 border-white/20 text-white">
                        <SelectItem value="draft">Draft</SelectItem>
                        <SelectItem value="published">Published</SelectItem>
                        <SelectItem value="archived">Archived</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <DialogFooter>
                  <Button
                    variant="outline"
                    onClick={() => setIsCreateDialogOpen(false)}
                    className="border-white/20 text-white hover:bg-white/10"
                  >
                    Cancel
                  </Button>
                  <Button
                    onClick={handleCreateProduct}
                    disabled={createMutation.isPending || !newProduct.title || !newProduct.description}
                    className="bg-gradient-to-r from-purple-600 to-purple-700 hover:from-purple-700 hover:to-purple-800"
                  >
                    {createMutation.isPending ? "Creating..." : "Create Product"}
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>

          {/* Stats */}
          {stats && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
              <Card className="glass-card border-white/10">
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium text-purple-200">
                    Total Products
                  </CardTitle>
                  <Package className="w-4 h-4 text-purple-300" />
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold text-white">{stats.totalProducts}</div>
                </CardContent>
              </Card>
              <Card className="glass-card border-white/10">
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium text-purple-200">
                    Total Sales
                  </CardTitle>
                  <TrendingUp className="w-4 h-4 text-purple-300" />
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold text-white">{stats.totalSales}</div>
                </CardContent>
              </Card>
              <Card className="glass-card border-white/10">
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium text-purple-200">
                    Total Revenue
                  </CardTitle>
                  <DollarSign className="w-4 h-4 text-purple-300" />
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold text-white">
                    ${((stats.totalRevenue || 0) / 100).toFixed(2)}
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {/* Products List */}
          <div className="glassmorphism rounded-2xl p-6">
            <h2 className="text-2xl font-bold mb-6">My Products</h2>
            
            {products && products.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {products.map((product) => (
                  <Card key={product.id} className="glass-card border-white/10">
                    <CardHeader className="p-0">
                      <div className="aspect-video bg-gradient-to-br from-purple-900/50 to-indigo-900/50 rounded-t-xl flex items-center justify-center">
                        {product.coverImage ? (
                          <img 
                            src={product.coverImage} 
                            alt={product.title}
                            className="w-full h-full object-cover rounded-t-xl"
                          />
                        ) : (
                          <span className="text-4xl">📦</span>
                        )}
                      </div>
                    </CardHeader>
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between mb-2">
                        <CardTitle className="text-lg text-white line-clamp-1">
                          {product.title}
                        </CardTitle>
                        <span className={`px-2 py-1 rounded text-xs ${
                          product.status === 'published' 
                            ? 'bg-green-600/30 text-green-300' 
                            : product.status === 'draft'
                            ? 'bg-yellow-600/30 text-yellow-300'
                            : 'bg-gray-600/30 text-gray-300'
                        }`}>
                          {product.status}
                        </span>
                      </div>
                      <CardDescription className="text-purple-200 line-clamp-2 mb-3">
                        {product.description}
                      </CardDescription>
                      <div className="flex items-center justify-between text-sm text-purple-300">
                        <span className="text-xl font-bold">
                          ${(product.price / 100).toFixed(2)}
                        </span>
                        <div className="flex items-center gap-3">
                          <span className="flex items-center gap-1">
                            <Eye className="w-4 h-4" />
                            {product.viewCount}
                          </span>
                          <span className="flex items-center gap-1">
                            <TrendingUp className="w-4 h-4" />
                            {product.purchaseCount}
                          </span>
                        </div>
                      </div>
                    </CardContent>
                    <CardFooter className="p-4 pt-0 flex gap-2">
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={() => setLocation(`/product/${product.id}`)}
                        className="flex-1 border-white/20 text-white hover:bg-white/10"
                      >
                        View
                      </Button>
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={() => deleteMutation.mutate({ id: product.id })}
                        disabled={deleteMutation.isPending}
                        className="border-red-500/50 text-red-300 hover:bg-red-500/20"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </CardFooter>
                  </Card>
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <Package className="w-16 h-16 text-purple-300 mx-auto mb-4" />
                <h3 className="text-xl font-bold mb-2">No Products Yet</h3>
                <p className="text-purple-200 mb-6">
                  Create your first product to start selling
                </p>
                <Button 
                  onClick={() => setIsCreateDialogOpen(true)}
                  className="bg-gradient-to-r from-purple-600 to-purple-700 hover:from-purple-700 hover:to-purple-800"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Create Product
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="py-10 border-t border-white/10">
        <div className="container">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <div className="text-2xl font-bold mb-4 md:mb-0">
              <span className="text-purple-300">Elix</span>
              <span className="text-indigo-300">io</span>
            </div>
            <div className="text-purple-200 text-sm">
              © 2024 Elixio. All rights reserved.
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
