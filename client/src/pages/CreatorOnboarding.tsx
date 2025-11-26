import { useState } from 'react';
import { ChevronRight, Check, Upload, Settings, DollarSign, Zap } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';

/**
 * Creator Onboarding Wizard
 * Guided setup flow for new creators
 */

interface OnboardingStep {
  id: number;
  title: string;
  description: string;
  icon: React.ReactNode;
  completed: boolean;
}

interface CreatorProfile {
  businessName: string;
  businessDescription: string;
  category: string;
  website?: string;
  email: string;
}

interface EarningsSetup {
  bankAccount: string;
  accountHolder: string;
  routingNumber: string;
  payoutSchedule: 'weekly' | 'monthly';
  taxId?: string;
}

interface ProductUpload {
  name: string;
  description: string;
  category: string;
  price: number;
  file?: File;
}

const STEPS: OnboardingStep[] = [
  {
    id: 1,
    title: 'Business Profile',
    description: 'Tell us about your creative business',
    icon: <Settings className="w-6 h-6" />,
    completed: false,
  },
  {
    id: 2,
    title: 'Upload Products',
    description: 'Add your first products to the marketplace',
    icon: <Upload className="w-6 h-6" />,
    completed: false,
  },
  {
    id: 3,
    title: 'Earnings Setup',
    description: 'Configure payment and payout settings',
    icon: <DollarSign className="w-6 h-6" />,
    completed: false,
  },
  {
    id: 4,
    title: 'Launch',
    description: 'Review and go live',
    icon: <Zap className="w-6 h-6" />,
    completed: false,
  },
];

const CATEGORIES = [
  'Templates',
  'Design Assets',
  'Icons',
  'Fonts',
  'Stock Photos',
  'Music',
  'Code Snippets',
  'Courses',
  'E-books',
  'Other',
];

export function CreatorOnboarding() {
  const [currentStep, setCurrentStep] = useState(1);
  const [steps, setSteps] = useState<OnboardingStep[]>(STEPS);
  const [creatorProfile, setCreatorProfile] = useState<CreatorProfile>({
    businessName: '',
    businessDescription: '',
    category: '',
    email: '',
  });
  const [products, setProducts] = useState<ProductUpload[]>([]);
  const [earnings, setEarnings] = useState<EarningsSetup>({
    bankAccount: '',
    accountHolder: '',
    routingNumber: '',
    payoutSchedule: 'monthly',
  });

  const handleNextStep = () => {
    // Validate current step
    if (currentStep === 1) {
      if (!creatorProfile.businessName || !creatorProfile.businessDescription) {
        toast.error('Please fill in all required fields');
        return;
      }
    } else if (currentStep === 2) {
      if (products.length === 0) {
        toast.error('Please upload at least one product');
        return;
      }
    } else if (currentStep === 3) {
      if (!earnings.bankAccount || !earnings.accountHolder) {
        toast.error('Please fill in all payment details');
        return;
      }
    }

    // Mark current step as completed
    const updatedSteps = steps.map((step) =>
      step.id === currentStep ? { ...step, completed: true } : step
    );
    setSteps(updatedSteps);

    // Move to next step
    if (currentStep < steps.length) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handlePreviousStep = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleProfileChange = (field: keyof CreatorProfile, value: string) => {
    setCreatorProfile((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleEarningsChange = (field: keyof EarningsSetup, value: string) => {
    setEarnings((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleAddProduct = () => {
    setProducts((prev) => [
      ...prev,
      {
        name: '',
        description: '',
        category: '',
        price: 0,
      },
    ]);
  };

  const handleProductChange = (index: number, field: keyof ProductUpload, value: any) => {
    const updatedProducts = [...products];
    updatedProducts[index] = {
      ...updatedProducts[index],
      [field]: value,
    };
    setProducts(updatedProducts);
  };

  const handleRemoveProduct = (index: number) => {
    setProducts((prev) => prev.filter((_, i) => i !== index));
  };

  const handleLaunch = () => {
    toast.success('Welcome to Elixio! Your store is now live.');
    // Redirect to dashboard
    window.location.href = '/dashboard';
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-blue-50 p-8">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-12">
          <h1 className="text-4xl font-bold text-gray-900">Welcome to Elixio</h1>
          <p className="text-gray-600 mt-2">Let's set up your creator store in just a few minutes</p>
        </div>

        {/* Progress Steps */}
        <div className="mb-12">
          <div className="flex items-center justify-between">
            {steps.map((step, index) => (
              <div key={step.id} className="flex items-center flex-1">
                <div
                  className={`flex items-center justify-center w-12 h-12 rounded-full font-semibold transition ${
                    step.id < currentStep
                      ? 'bg-green-500 text-white'
                      : step.id === currentStep
                        ? 'bg-purple-600 text-white'
                        : 'bg-gray-200 text-gray-600'
                  }`}
                >
                  {step.id < currentStep ? <Check className="w-6 h-6" /> : step.id}
                </div>

                {index < steps.length - 1 && (
                  <div
                    className={`flex-1 h-1 mx-2 transition ${
                      step.id < currentStep ? 'bg-green-500' : 'bg-gray-200'
                    }`}
                  />
                )}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-4 gap-4 mt-4">
            {steps.map((step) => (
              <div key={step.id} className="text-center">
                <p className="font-medium text-sm text-gray-900">{step.title}</p>
                <p className="text-xs text-gray-500 mt-1">{step.description}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Step Content */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              {steps[currentStep - 1].icon}
              {steps[currentStep - 1].title}
            </CardTitle>
            <CardDescription>{steps[currentStep - 1].description}</CardDescription>
          </CardHeader>

          <CardContent className="space-y-6">
            {/* Step 1: Business Profile */}
            {currentStep === 1 && (
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Business Name *
                  </label>
                  <Input
                    placeholder="e.g., Creative Designs Co."
                    value={creatorProfile.businessName}
                    onChange={(e) => handleProfileChange('businessName', e.target.value)}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Business Description *
                  </label>
                  <Textarea
                    placeholder="Tell us about your business and what makes it unique..."
                    rows={4}
                    value={creatorProfile.businessDescription}
                    onChange={(e) => handleProfileChange('businessDescription', e.target.value)}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Primary Category
                  </label>
                  <select
                    className="w-full px-3 py-2 border border-gray-300 rounded-md"
                    value={creatorProfile.category}
                    onChange={(e) => handleProfileChange('category', e.target.value)}
                  >
                    <option value="">Select a category</option>
                    {CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Website (Optional)
                  </label>
                  <Input
                    placeholder="https://yourwebsite.com"
                    value={creatorProfile.website || ''}
                    onChange={(e) => handleProfileChange('website', e.target.value)}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Email *
                  </label>
                  <Input
                    type="email"
                    placeholder="your@email.com"
                    value={creatorProfile.email}
                    onChange={(e) => handleProfileChange('email', e.target.value)}
                  />
                </div>
              </div>
            )}

            {/* Step 2: Upload Products */}
            {currentStep === 2 && (
              <div className="space-y-6">
                <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
                  <p className="text-sm text-blue-900">
                    Start with at least one product. You can add more later!
                  </p>
                </div>

                {products.map((product, index) => (
                  <Card key={index} className="bg-gray-50">
                    <CardContent className="pt-6 space-y-4">
                      <div className="flex justify-between items-center">
                        <h4 className="font-medium">Product {index + 1}</h4>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleRemoveProduct(index)}
                        >
                          Remove
                        </Button>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Product Name
                        </label>
                        <Input
                          placeholder="e.g., Premium Website Template"
                          value={product.name}
                          onChange={(e) => handleProductChange(index, 'name', e.target.value)}
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Description
                        </label>
                        <Textarea
                          placeholder="Describe your product..."
                          rows={3}
                          value={product.description}
                          onChange={(e) => handleProductChange(index, 'description', e.target.value)}
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            Category
                          </label>
                          <select
                            className="w-full px-3 py-2 border border-gray-300 rounded-md"
                            value={product.category}
                            onChange={(e) => handleProductChange(index, 'category', e.target.value)}
                          >
                            <option value="">Select category</option>
                            {CATEGORIES.map((cat) => (
                              <option key={cat} value={cat}>
                                {cat}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            Price ($)
                          </label>
                          <Input
                            type="number"
                            placeholder="29.99"
                            value={product.price}
                            onChange={(e) => handleProductChange(index, 'price', parseFloat(e.target.value))}
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Upload File
                        </label>
                        <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-purple-400 transition cursor-pointer">
                          <Upload className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                          <p className="text-sm text-gray-600">
                            Drag and drop your file here or click to browse
                          </p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}

                <Button onClick={handleAddProduct} variant="outline" className="w-full">
                  + Add Another Product
                </Button>
              </div>
            )}

            {/* Step 3: Earnings Setup */}
            {currentStep === 3 && (
              <div className="space-y-4">
                <div className="bg-green-50 p-4 rounded-lg border border-green-200">
                  <p className="text-sm text-green-900">
                    Set up your payment details to receive earnings from your sales
                  </p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Account Holder Name *
                  </label>
                  <Input
                    placeholder="Your full name"
                    value={earnings.accountHolder}
                    onChange={(e) => handleEarningsChange('accountHolder', e.target.value)}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Bank Account Number *
                  </label>
                  <Input
                    placeholder="••••••••••••••••"
                    value={earnings.bankAccount}
                    onChange={(e) => handleEarningsChange('bankAccount', e.target.value)}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Routing Number *
                  </label>
                  <Input
                    placeholder="•••••••••"
                    value={earnings.routingNumber}
                    onChange={(e) => handleEarningsChange('routingNumber', e.target.value)}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Tax ID (Optional)
                  </label>
                  <Input
                    placeholder="EIN or SSN"
                    value={earnings.taxId || ''}
                    onChange={(e) => handleEarningsChange('taxId', e.target.value)}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Payout Schedule
                  </label>
                  <div className="flex gap-4">
                    {['weekly', 'monthly'].map((schedule) => (
                      <label key={schedule} className="flex items-center gap-2 cursor-pointer">
                        <input
                          type="radio"
                          name="payoutSchedule"
                          value={schedule}
                          checked={earnings.payoutSchedule === schedule}
                          onChange={(e) => handleEarningsChange('payoutSchedule', e.target.value)}
                          className="w-4 h-4"
                        />
                        <span className="text-sm capitalize">{schedule}</span>
                      </label>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Step 4: Launch */}
            {currentStep === 4 && (
              <div className="space-y-6">
                <div className="bg-purple-50 p-6 rounded-lg border border-purple-200">
                  <h3 className="font-semibold text-purple-900 mb-4">You're all set!</h3>
                  <div className="space-y-3">
                    <div className="flex items-center gap-3">
                      <Check className="w-5 h-5 text-green-600" />
                      <span className="text-sm text-gray-700">Business profile created</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <Check className="w-5 h-5 text-green-600" />
                      <span className="text-sm text-gray-700">{products.length} product(s) uploaded</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <Check className="w-5 h-5 text-green-600" />
                      <span className="text-sm text-gray-700">Payment details configured</span>
                    </div>
                  </div>
                </div>

                <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
                  <p className="text-sm text-blue-900">
                    Your store will be live and visible to buyers immediately. You can edit your products
                    and settings anytime from your dashboard.
                  </p>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Navigation Buttons */}
        <div className="flex justify-between gap-4">
          <Button
            variant="outline"
            onClick={handlePreviousStep}
            disabled={currentStep === 1}
          >
            Previous
          </Button>

          {currentStep < steps.length ? (
            <Button onClick={handleNextStep} className="gap-2">
              Next <ChevronRight className="w-4 h-4" />
            </Button>
          ) : (
            <Button onClick={handleLaunch} className="gap-2 bg-green-600 hover:bg-green-700">
              Launch Store <Zap className="w-4 h-4" />
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}

export default CreatorOnboarding;
