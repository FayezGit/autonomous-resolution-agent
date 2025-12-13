import React from 'react';
import { GlassContainer } from '../Layout/GlassContainer';

export type DamageType = 
  | 'PHYSICAL' 
  | 'FUNCTIONAL' 
  | 'COSMETIC' 
  | 'PACKAGING' 
  | 'MISSING_PARTS' 
  | 'WRONG_ITEM' 
  | 'SIZE_ISSUE' 
  | 'COLOR_ISSUE'
  | 'QUALITY_ISSUE'
  | 'OTHER';

interface DamageTypeOption {
  value: DamageType;
  label: string;
  description: string;
  availableFor: string[]; // Categories this applies to, empty array means all
}

const DAMAGE_TYPE_OPTIONS: DamageTypeOption[] = [
  {
    value: 'PHYSICAL',
    label: 'Physical Damage',
    description: 'Visible damage (cracks, breaks, scratches, dents, etc.)',
    availableFor: []
  },
  {
    value: 'FUNCTIONAL',
    label: 'Functional Damage',
    description: 'Device not working properly (won\'t turn on, malfunctioning, etc.)',
    availableFor: ['Electronics']
  },
  {
    value: 'COSMETIC',
    label: 'Cosmetic Defect',
    description: 'Minor cosmetic issues (stains, discoloration, minor scratches)',
    availableFor: []
  },
  {
    value: 'PACKAGING',
    label: 'Damaged Packaging',
    description: 'Product packaging is damaged but product may be fine',
    availableFor: []
  },
  {
    value: 'MISSING_PARTS',
    label: 'Missing Parts',
    description: 'Product is missing components, accessories, or parts',
    availableFor: []
  },
  {
    value: 'WRONG_ITEM',
    label: 'Wrong Item Received',
    description: 'Received a different product than what was ordered',
    availableFor: []
  },
  {
    value: 'SIZE_ISSUE',
    label: 'Size Issue',
    description: 'Wrong size received or size doesn\'t match description',
    availableFor: ['Clothing', 'Footwear', 'Fashion']
  },
  {
    value: 'COLOR_ISSUE',
    label: 'Color Issue',
    description: 'Wrong color received or color doesn\'t match description',
    availableFor: []
  },
  {
    value: 'QUALITY_ISSUE',
    label: 'Quality Issue',
    description: 'Poor quality, manufacturing defects, or substandard materials',
    availableFor: []
  },
  {
    value: 'OTHER',
    label: 'Other',
    description: 'Other issues not listed above',
    availableFor: []
  }
];

interface DamageTypeSelectorProps {
  value: DamageType | '';
  onChange: (value: DamageType) => void;
  category: string;
  disabled?: boolean;
}

export const DamageTypeSelector: React.FC<DamageTypeSelectorProps> = ({
  value,
  onChange,
  category,
  disabled = false,
}) => {
  // Filter options based on category
  const availableOptions = DAMAGE_TYPE_OPTIONS.filter(option => {
    if (option.availableFor.length === 0) return true; // Available for all
    return option.availableFor.includes(category);
  });

  return (
    <GlassContainer className="p-4">
      <label className="block text-sm font-medium mb-3">Damage Type *</label>
      <div className="space-y-2 max-h-96 overflow-y-auto">
        {availableOptions.map((option) => (
          <label
            key={option.value}
            className="flex items-center gap-3 p-3 glass rounded-lg cursor-pointer hover:bg-white/10 transition-colors"
          >
            <input
              type="radio"
              name="damageType"
              value={option.value}
              checked={value === option.value}
              onChange={() => onChange(option.value)}
              disabled={disabled}
              className="w-4 h-4 text-red-600"
            />
            <div className="flex-1">
              <span className="font-medium">{option.label}</span>
              <p className="text-sm text-white/60">{option.description}</p>
            </div>
          </label>
        ))}
      </div>
    </GlassContainer>
  );
};

