import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Card, CardHeader, CardTitle, CardContent } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Select } from '../components/ui/Select';
import { useProductionInfoStore } from '../store/useProductionInfoStore';
import { getAllDepartments } from '../data/questions';
import { ArrowRight, CheckCircle } from 'lucide-react';
import type { ProductionInfoFormData } from '../types/productionInfo.types';

const formSchema = z.object({
  productionName: z.string().min(1, 'Production name is required'),
  season: z.string().optional(),
  productionType: z.enum(['Film', 'TV']),
  subType: z.string().optional(),
  primaryLocation: z.string().optional(),
  otherLocations: z.string().optional(),
  wrapDate: z.string().optional(),
  sustainabilityLead: z.string().optional(),
  upm: z.string().optional(),
  studioAffiliation: z.string().optional()
});

export function ProductionInfoPage() {
  const navigate = useNavigate();
  const { productionInfo, updateProductionInfo } = useProductionInfoStore();
  const [isEditing, setIsEditing] = useState(!productionInfo);
  const departments = getAllDepartments();

  const {
    register,
    handleSubmit,
    formState: { errors },
    watch
  } = useForm<ProductionInfoFormData>({
    resolver: zodResolver(formSchema),
    defaultValues: productionInfo ? {
      ...productionInfo,
      wrapDate: productionInfo.wrapDate ? new Date(productionInfo.wrapDate).toISOString().split('T')[0] : undefined
    } : {
      productionType: 'Film'
    }
  });

  const productionType = watch('productionType');

  const onSubmit = (data: ProductionInfoFormData) => {
    updateProductionInfo({
      ...data,
      subType: data.subType as any,
      wrapDate: data.wrapDate ? new Date(data.wrapDate) : undefined,
      createdAt: productionInfo?.createdAt || new Date(),
      lastUpdated: new Date()
    });
    setIsEditing(false);
  };

  return (
    <div className="space-y-8">
      {/* Welcome Message - Only show when no production info */}
      {!productionInfo && (
        <Card className="bg-gradient-to-r from-wheat to-wheat-shadow border-sea-green/20">
          <CardContent className="p-6">
            <h2 className="text-2xl font-bold text-sea-green mb-2">Welcome to the PEACH</h2>
            <p className="text-sea-green-shadow mb-4">
              The <span className="font-bold">P</span>roduction <span className="font-bold">E</span>nvironmental <span className="font-bold">A</span>ction <span className="font-bold">CH</span>ecklist helps you track sustainability best practices across 20 departments with 164 questions.
            </p>
            <div className="bg-white rounded-lg p-4 border border-sea-green/20">
              <p className="text-sm font-medium text-sea-green mb-2">Getting Started:</p>
              <ol className="text-sm text-gray-700 space-y-1 ml-4">
                <li>1. Enter your production information below</li>
                <li>2. Click through department tabs to answer questions</li>
                <li>3. Track your progress and export final reports</li>
              </ol>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-sea-green">Production Information</h1>
          <p className="text-sea-green-shadow mt-2">
            {!productionInfo ? 'Step 1: Enter basic information about your production' : 'Basic metadata about your production'}
          </p>
        </div>
        {productionInfo && !isEditing && (
          <Button onClick={() => setIsEditing(true)}>Edit Information</Button>
        )}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{isEditing ? 'Edit' : 'View'} Production Information</CardTitle>
        </CardHeader>
        <CardContent>
          {isEditing ? (
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
              <div className="grid md:grid-cols-2 gap-6">
                {/* Production Name */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Production Name *
                  </label>
                  <Input
                    {...register('productionName')}
                    placeholder="e.g., The Great Adventure"
                    error={errors.productionName?.message}
                  />
                </div>

                {/* Production Type */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Production Type *
                  </label>
                  <Select {...register('productionType')} error={errors.productionType?.message}>
                    <option value="Film">Film</option>
                    <option value="TV">TV</option>
                  </Select>
                </div>

                {/* Season (TV only) */}
                {productionType === 'TV' && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Season
                    </label>
                    <Input {...register('season')} placeholder="e.g., 1" />
                  </div>
                )}

                {/* Sub Type */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Sub Type
                  </label>
                  <Select {...register('subType')}>
                    <option value="">Select...</option>
                    {productionType === 'Film' ? (
                      <>
                        <option value="Tentpole Plus">Tentpole Plus ($130M+)</option>
                        <option value="Tentpole">Tentpole ($100-130M)</option>
                        <option value="Large">Large ($75-100M)</option>
                        <option value="Medium">Medium ($40-75M)</option>
                        <option value="Small">Small (&lt;$40M)</option>
                      </>
                    ) : (
                      <>
                        <option value="Scripted Drama">Scripted Drama</option>
                        <option value="Scripted Single-Camera">Scripted Single-Camera</option>
                        <option value="Scripted Multi-Camera">Scripted Multi-Camera</option>
                        <option value="Unscripted Reality">Unscripted Reality</option>
                        <option value="Unscripted Variety">Unscripted Variety</option>
                        <option value="Unscripted Documentary">Unscripted Documentary</option>
                        <option value="Unscripted Natural History">Unscripted Natural History</option>
                        <option value="Other">Other</option>
                      </>
                    )}
                  </Select>
                </div>

                {/* Primary Location */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Primary Location
                  </label>
                  <Input {...register('primaryLocation')} placeholder="e.g., Los Angeles, USA" />
                </div>

                {/* Other Locations */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Other Locations
                  </label>
                  <Input {...register('otherLocations')} placeholder="e.g., New York, London" />
                </div>

                {/* Wrap Date */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Wrap Date
                  </label>
                  <Input type="date" {...register('wrapDate')} />
                </div>

                {/* Sustainability Lead */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Sustainability Lead
                  </label>
                  <Input {...register('sustainabilityLead')} placeholder="e.g., Jane Smith" />
                </div>

                {/* UPM */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    UPM (Unit Production Manager)
                  </label>
                  <Input {...register('upm')} placeholder="e.g., John Doe" />
                </div>

                {/* Studio Affiliation */}
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Studio Affiliation
                  </label>
                  <Input {...register('studioAffiliation')} placeholder="e.g., Warner Bros." />
                </div>
              </div>

              <div className="flex justify-end gap-3">
                {productionInfo && (
                  <Button type="button" variant="secondary" onClick={() => setIsEditing(false)}>
                    Cancel
                  </Button>
                )}
                <Button type="submit">Save Production Information</Button>
              </div>
            </form>
          ) : (
            <div className="space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                {productionInfo && Object.entries(productionInfo).map(([key, value]) => {
                  if (key === 'createdAt' || key === 'lastUpdated' || !value) return null;
                  return (
                    <div key={key} className="p-3 bg-gray-50 rounded">
                      <p className="text-sm text-gray-600 capitalize">{key.replace(/([A-Z])/g, ' $1')}</p>
                      <p className="font-medium">{value instanceof Date ? value.toLocaleDateString() : String(value)}</p>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Get Started Section - Only show when production info exists and not editing */}
      {productionInfo && !isEditing && (
        <Card className="bg-gradient-to-r from-green-50 to-emerald-50 border-green-200">
          <CardContent className="p-6">
            <div className="flex items-start gap-4">
              <div className="p-3 bg-green-100 rounded-full">
                <CheckCircle className="w-6 h-6 text-green-600" />
              </div>
              <div className="flex-1">
                <h3 className="text-xl font-bold text-sea-green mb-2">Ready to Get Started!</h3>
                <p className="text-gray-700 mb-4">
                  Your production information has been saved. Now you can begin answering sustainability questions across 20 departments.
                </p>
                <div className="flex gap-3">
                  <Button
                    onClick={() => navigate(`/department/${departments[0]}`)}
                    variant="primary"
                    className="flex items-center gap-2"
                  >
                    Start with {departments[0]}
                    <ArrowRight className="w-4 h-4" />
                  </Button>
                  <Button
                    onClick={() => navigate('/dashboard')}
                    variant="secondary"
                  >
                    View Dashboard
                  </Button>
                </div>
                <p className="text-xs text-gray-600 mt-3">
                  💡 Tip: Use the department tabs at the top to navigate between sections
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
