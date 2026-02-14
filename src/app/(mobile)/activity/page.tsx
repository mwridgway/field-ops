'use client';

import { Suspense, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Package, PhoneCall, LogIn, LogOut, Camera, Loader2 } from 'lucide-react';
import { ActivityType } from '@/lib/constants';

function ActivitySelection() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const customerQrCode = searchParams.get('c');
  const customerName = searchParams.get('name');

  const [selectedActivity, setSelectedActivity] = useState<ActivityType | null>(null);
  const [notes, setNotes] = useState('');
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showPhotoCapture, setShowPhotoCapture] = useState(false);

  if (!customerQrCode) {
    return (
      <div className="p-4">
        <Card>
          <CardContent className="pt-6">
            <p className="text-center text-red-600">Invalid customer QR code</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  const activities = [
    {
      type: ActivityType.DELIVERY,
      label: 'Delivery',
      icon: Package,
      color: 'bg-blue-500',
      description: 'Record a delivery to this customer',
    },
    {
      type: ActivityType.SALES_VISIT_IN,
      label: 'Sales Visit - Check In',
      icon: LogIn,
      color: 'bg-green-500',
      description: 'Start a sales visit timer',
    },
    {
      type: ActivityType.SALES_VISIT_OUT,
      label: 'Sales Visit - Check Out',
      icon: LogOut,
      color: 'bg-orange-500',
      description: 'End a sales visit timer',
    },
    {
      type: ActivityType.TECHNICAL_CALL,
      label: 'Technical Call',
      icon: PhoneCall,
      color: 'bg-purple-500',
      description: 'Record a technical support call',
    },
  ];

  const handlePhotoCapture = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setPhotoFile(file);
      setShowPhotoCapture(false);
    }
  };

  const handleSubmit = async () => {
    if (!selectedActivity) return;

    setIsSubmitting(true);

    try {
      let photoUrl: string | undefined;

      // Upload photo if present
      if (photoFile) {
        const formData = new FormData();
        formData.append('file', photoFile);

        const uploadResponse = await fetch('/api/upload', {
          method: 'POST',
          body: formData,
        });

        if (!uploadResponse.ok) {
          throw new Error('Failed to upload photo');
        }

        const uploadData = await uploadResponse.json();
        photoUrl = uploadData.url;
      }

      // Get geolocation if available
      let latitude: number | undefined;
      let longitude: number | undefined;

      if ('geolocation' in navigator) {
        try {
          const position = await new Promise<GeolocationPosition>((resolve, reject) => {
            navigator.geolocation.getCurrentPosition(resolve, reject, {
              timeout: 5000,
              enableHighAccuracy: false,
            });
          });
          latitude = position.coords.latitude;
          longitude = position.coords.longitude;
        } catch (err) {
          console.log('Geolocation not available:', err);
        }
      }

      // Create scan
      const response = await fetch('/api/scans', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerQrCode,
          activityType: selectedActivity,
          notes: notes.trim() || undefined,
          photoUrl,
          latitude,
          longitude,
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to create scan');
      }

      const scan = await response.json();

      // Success! Redirect back to scan page
      alert(`✓ ${activities.find((a) => a.type === selectedActivity)?.label} recorded successfully!`);
      router.push('/scan');
    } catch (error: any) {
      console.error('Submit error:', error);
      alert(error.message || 'Failed to record activity. Please try again.');
      setIsSubmitting(false);
    }
  };

  return (
    <div className="p-4 space-y-4">
      <Card>
        <CardHeader>
          <CardTitle>Select Activity</CardTitle>
          <CardDescription>
            Customer: <strong>{customerName || 'Unknown'}</strong>
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {activities.map((activity) => {
            const Icon = activity.icon;
            const isSelected = selectedActivity === activity.type;

            return (
              <button
                key={activity.type}
                onClick={() => setSelectedActivity(activity.type)}
                className={`w-full flex items-center gap-4 p-4 rounded-lg border-2 transition-all ${
                  isSelected
                    ? 'border-blue-500 bg-blue-50'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <div className={`${activity.color} p-3 rounded-lg text-white`}>
                  <Icon className="w-6 h-6" />
                </div>
                <div className="flex-1 text-left">
                  <p className="font-medium">{activity.label}</p>
                  <p className="text-xs text-gray-600">{activity.description}</p>
                </div>
              </button>
            );
          })}
        </CardContent>
      </Card>

      {selectedActivity && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Additional Details (Optional)</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="text-sm font-medium mb-2 block">Notes</label>
              <Textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Add any notes or comments..."
                rows={3}
              />
            </div>

            {selectedActivity === ActivityType.DELIVERY && (
              <div>
                <label className="text-sm font-medium mb-2 block">
                  Proof of Delivery Photo
                </label>
                {photoFile ? (
                  <div className="space-y-2">
                    <div className="bg-gray-100 p-3 rounded text-sm">
                      ✓ Photo captured: {photoFile.name}
                    </div>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => setPhotoFile(null)}
                    >
                      Remove Photo
                    </Button>
                  </div>
                ) : (
                  <label className="block">
                    <input
                      type="file"
                      accept="image/*"
                      capture="environment"
                      onChange={handlePhotoCapture}
                      className="hidden"
                      id="photo-input"
                    />
                    <Button
                      type="button"
                      variant="outline"
                      className="w-full"
                      onClick={() => document.getElementById('photo-input')?.click()}
                    >
                      <Camera className="w-4 h-4 mr-2" />
                      Take Photo
                    </Button>
                  </label>
                )}
              </div>
            )}

            <Button
              onClick={handleSubmit}
              disabled={isSubmitting}
              className="w-full"
              size="lg"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Recording...
                </>
              ) : (
                `Confirm ${activities.find((a) => a.type === selectedActivity)?.label}`
              )}
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

export default function ActivityPage() {
  return (
    <Suspense fallback={
      <div className="p-4">
        <Card>
          <CardContent className="pt-6">
            <p className="text-center">Loading...</p>
          </CardContent>
        </Card>
      </div>
    }>
      <ActivitySelection />
    </Suspense>
  );
}
