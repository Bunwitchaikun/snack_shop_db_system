import React from 'react';

export interface ProductVisual {
  badgeColor: string;
  badgeBg: string;
  brandName: string;
  flavor: string;
  icon: React.ReactNode;
}

export const getProductVisual = (productId: string, productName: string): ProductVisual => {
  const name = productName.toLowerCase();

  // 1. Lay's Classic (PRD-001)
  if (productId === 'PRD-001' || name.includes('เลย์') && name.includes('คลาสสิค')) {
    return {
      brandName: "Lay's",
      flavor: 'Classic',
      badgeColor: '#B45309',
      badgeBg: '#FEF3C7',
      icon: (
        <svg viewBox="0 0 80 80" className="w-full h-full drop-shadow-md">
          {/* Yellow Lay bag */}
          <rect x="18" y="14" width="44" height="52" rx="7" fill="#FBBF24" stroke="#D97706" strokeWidth="2" />
          <path d="M 18 14 Q 40 22 62 14" fill="#F59E0B" />
          <path d="M 18 66 Q 40 58 62 66" fill="#F59E0B" />
          {/* Red Lay banner */}
          <ellipse cx="40" cy="38" rx="16" ry="11" fill="#DC2626" />
          <ellipse cx="40" cy="38" rx="13" ry="8" fill="#FCD34D" />
          <text x="40" y="41" textAnchor="middle" fontSize="8" fontWeight="900" fill="#DC2626" fontStyle="italic">
            Lay's
          </text>
          {/* Potato chips */}
          <circle cx="34" cy="54" r="5" fill="#FDE68A" stroke="#D97706" strokeWidth="1" />
          <circle cx="46" cy="55" r="4.5" fill="#FDE68A" stroke="#D97706" strokeWidth="1" />
        </svg>
      )
    };
  }

  // 2. Lay's Nori Seaweed (PRD-002)
  if (productId === 'PRD-002' || name.includes('เลย์') && name.includes('สาหร่าย')) {
    return {
      brandName: "Lay's",
      flavor: 'Nori Seaweed',
      badgeColor: '#047857',
      badgeBg: '#D1FAE5',
      icon: (
        <svg viewBox="0 0 80 80" className="w-full h-full drop-shadow-md">
          {/* Green Nori Lay bag */}
          <rect x="18" y="14" width="44" height="52" rx="7" fill="#10B981" stroke="#047857" strokeWidth="2" />
          <path d="M 18 14 Q 40 22 62 14" fill="#059669" />
          <path d="M 18 66 Q 40 58 62 66" fill="#059669" />
          {/* Red banner */}
          <ellipse cx="40" cy="36" rx="16" ry="11" fill="#DC2626" />
          <ellipse cx="40" cy="36" rx="13" ry="8" fill="#FCD34D" />
          <text x="40" y="39" textAnchor="middle" fontSize="8" fontWeight="900" fill="#DC2626" fontStyle="italic">
            Lay's
          </text>
          {/* Seaweed chips */}
          <circle cx="35" cy="54" r="5" fill="#FDE68A" stroke="#047857" strokeWidth="1" />
          <rect x="33" y="52" width="2" height="2" fill="#064E3B" />
          <rect x="36" y="55" width="2" height="1.5" fill="#064E3B" />
          <circle cx="46" cy="54" r="4" fill="#FDE68A" stroke="#047857" strokeWidth="1" />
        </svg>
      )
    };
  }

  // 3. Toro Caramel Popcorn (PRD-003)
  if (productId === 'PRD-003' || name.includes('โตโร่') || name.includes('ป๊อปคอร์น')) {
    return {
      brandName: 'TORO',
      flavor: 'Caramel Popcorn',
      badgeColor: '#B45309',
      badgeBg: '#FEF3C7',
      icon: (
        <svg viewBox="0 0 80 80" className="w-full h-full drop-shadow-md">
          {/* Orange/Amber Bag */}
          <path d="M 22 22 L 58 22 L 54 66 L 26 66 Z" fill="#F59E0B" stroke="#B45309" strokeWidth="2" />
          {/* Popcorn popping out top */}
          <circle cx="32" cy="19" r="6" fill="#FEF08A" stroke="#D97706" strokeWidth="1" />
          <circle cx="42" cy="16" r="7" fill="#FEF08A" stroke="#D97706" strokeWidth="1" />
          <circle cx="50" cy="20" r="5" fill="#FEF08A" stroke="#D97706" strokeWidth="1" />
          {/* Toro Logo */}
          <rect x="27" y="34" width="26" height="12" rx="2" fill="#78350F" />
          <text x="40" y="43" textAnchor="middle" fontSize="7" fontWeight="900" fill="#FDE68A">
            TORO
          </text>
          <text x="40" y="55" textAnchor="middle" fontSize="5.5" fontWeight="700" fill="#78350F">
            CARAMEL
          </text>
        </svg>
      )
    };
  }

  // 4. Taokaenoi Seaweed (PRD-004)
  if (productId === 'PRD-004' || name.includes('เถ้าแก่น้อย')) {
    return {
      brandName: 'Taokaenoi',
      flavor: 'Crispy Seaweed',
      badgeColor: '#DC2626',
      badgeBg: '#FEE2E2',
      icon: (
        <svg viewBox="0 0 80 80" className="w-full h-full drop-shadow-md">
          {/* Red pack */}
          <rect x="20" y="16" width="40" height="50" rx="5" fill="#DC2626" stroke="#991B1B" strokeWidth="2" />
          {/* Little green seaweed sheet */}
          <rect x="28" y="44" width="24" height="16" rx="2" fill="#064E3B" stroke="#047857" strokeWidth="1" />
          {/* Taokaenoi Boy avatar emblem */}
          <circle cx="40" cy="30" r="8" fill="#FDE047" stroke="#991B1B" strokeWidth="1" />
          <circle cx="40" cy="30" r="5" fill="#EF4444" />
          <text x="40" y="32" textAnchor="middle" fontSize="5" fontWeight="900" fill="#FFFFFF">
            TKN
          </text>
        </svg>
      )
    };
  }

  // 5. Ichitan Green Tea (PRD-005)
  if (productId === 'PRD-005' || name.includes('อิชิตัน')) {
    return {
      brandName: 'ICHITAN',
      flavor: 'Honey Lemon',
      badgeColor: '#047857',
      badgeBg: '#D1FAE5',
      icon: (
        <svg viewBox="0 0 80 80" className="w-full h-full drop-shadow-md">
          {/* Tea bottle */}
          <path d="M 36 12 L 44 12 L 44 18 L 48 24 L 48 64 Q 48 68 40 68 Q 32 68 32 64 L 32 24 L 36 18 Z" fill="#A7F3D0" stroke="#059669" strokeWidth="2" />
          {/* Green cap */}
          <rect x="36" y="8" width="8" height="5" rx="1" fill="#059669" />
          {/* Honey lemon label */}
          <rect x="33" y="30" width="14" height="24" fill="#FBBF24" />
          <text x="40" y="42" textAnchor="middle" fontSize="4.5" fontWeight="900" fill="#064E3B">
            ICHI
          </text>
          <circle cx="40" cy="48" r="3" fill="#FACC15" stroke="#B45309" strokeWidth="0.5" />
        </svg>
      )
    };
  }

  // 6. Oishi Green Tea (PRD-006)
  if (productId === 'PRD-006' || name.includes('โออิชิ')) {
    return {
      brandName: 'OISHI',
      flavor: 'Genmaicha Tea',
      badgeColor: '#15803D',
      badgeBg: '#DCFCE7',
      icon: (
        <svg viewBox="0 0 80 80" className="w-full h-full drop-shadow-md">
          {/* Tea bottle */}
          <path d="M 36 12 L 44 12 L 44 18 L 48 24 L 48 64 Q 48 68 40 68 Q 32 68 32 64 L 32 24 L 36 18 Z" fill="#BBF7D0" stroke="#16A34A" strokeWidth="2" />
          <rect x="36" y="8" width="8" height="5" rx="1" fill="#16A34A" />
          <rect x="33" y="30" width="14" height="24" fill="#15803D" />
          <text x="40" y="42" textAnchor="middle" fontSize="4.5" fontWeight="900" fill="#FFFFFF">
            OISHI
          </text>
        </svg>
      )
    };
  }

  // 7. Singha Water (PRD-007)
  if (productId === 'PRD-007' || name.includes('สิงห์') || name.includes('น้ำดื่ม')) {
    return {
      brandName: 'SINGHA',
      flavor: 'Pure Water',
      badgeColor: '#0284C7',
      badgeBg: '#E0F2FE',
      icon: (
        <svg viewBox="0 0 80 80" className="w-full h-full drop-shadow-md">
          {/* Clear water bottle */}
          <path d="M 36 12 L 44 12 L 44 18 L 48 24 L 48 64 Q 48 68 40 68 Q 32 68 32 64 L 32 24 L 36 18 Z" fill="#E0F2FE" stroke="#0284C7" strokeWidth="2" />
          {/* Blue cap */}
          <rect x="36" y="8" width="8" height="5" rx="1" fill="#0284C7" />
          {/* Singha blue label */}
          <rect x="33" y="32" width="14" height="22" fill="#0284C7" />
          <circle cx="40" cy="43" r="4" fill="#FCD34D" />
          <text x="40" y="45" textAnchor="middle" fontSize="4" fontWeight="900" fill="#0369A1">
            SING
          </text>
        </svg>
      )
    };
  }

  // 8. Coca-Cola (PRD-008)
  if (productId === 'PRD-008' || name.includes('โค้ก') || name.includes('coke')) {
    return {
      brandName: 'Coca-Cola',
      flavor: 'Original Taste',
      badgeColor: '#DC2626',
      badgeBg: '#FEE2E2',
      icon: (
        <svg viewBox="0 0 80 80" className="w-full h-full drop-shadow-md">
          {/* Red Soda Can */}
          <rect x="26" y="18" width="28" height="46" rx="6" fill="#DC2626" stroke="#991B1B" strokeWidth="2" />
          {/* Can rim */}
          <ellipse cx="40" cy="18" rx="14" ry="4" fill="#E5E7EB" stroke="#991B1B" strokeWidth="1" />
          {/* White wave */}
          <path d="M 28 42 Q 40 34 52 44" stroke="#FFFFFF" strokeWidth="3" fill="none" />
          <text x="40" y="36" textAnchor="middle" fontSize="6" fontWeight="900" fill="#FFFFFF" fontStyle="italic">
            Coke
          </text>
        </svg>
      )
    };
  }

  // 9. KitKat (PRD-009)
  if (productId === 'PRD-009' || name.includes('คิทแคท') || name.includes('kitkat')) {
    return {
      brandName: 'KitKat',
      flavor: 'Choc Wafer',
      badgeColor: '#DC2626',
      badgeBg: '#FEE2E2',
      icon: (
        <svg viewBox="0 0 80 80" className="w-full h-full drop-shadow-md">
          {/* Red Pack */}
          <rect x="18" y="24" width="44" height="34" rx="4" fill="#DC2626" stroke="#991B1B" strokeWidth="2" />
          {/* White Oval */}
          <ellipse cx="40" cy="41" rx="18" ry="11" fill="#FFFFFF" />
          <text x="40" y="44" textAnchor="middle" fontSize="8" fontWeight="900" fill="#DC2626" fontStyle="italic">
            KitKat
          </text>
        </svg>
      )
    };
  }

  // 10. M&M's (PRD-010)
  if (productId === 'PRD-010' || name.includes('เอ็มแอนด์เอ็ม') || name.includes('m&m')) {
    return {
      brandName: "M&M's",
      flavor: 'Milk Chocolate',
      badgeColor: '#B45309',
      badgeBg: '#FEF3C7',
      icon: (
        <svg viewBox="0 0 80 80" className="w-full h-full drop-shadow-md">
          {/* Yellow pouch */}
          <rect x="20" y="18" width="40" height="46" rx="7" fill="#FBBF24" stroke="#B45309" strokeWidth="2" />
          {/* Candies */}
          <circle cx="34" cy="40" r="6" fill="#DC2626" />
          <text x="34" y="42" textAnchor="middle" fontSize="5" fontWeight="900" fill="#FFFFFF">m</text>
          <circle cx="46" cy="44" r="6" fill="#2563EB" />
          <text x="46" y="46" textAnchor="middle" fontSize="5" fontWeight="900" fill="#FFFFFF">m</text>
        </svg>
      )
    };
  }

  // 11. Halls (PRD-011)
  if (productId === 'PRD-011' || name.includes('ฮอลล์')) {
    return {
      brandName: 'HALLS',
      flavor: 'Honey Lemon',
      badgeColor: '#D97706',
      badgeBg: '#FEF3C7',
      icon: (
        <svg viewBox="0 0 80 80" className="w-full h-full drop-shadow-md">
          {/* Candy stick roll */}
          <rect x="18" y="30" width="44" height="22" rx="4" fill="#F59E0B" stroke="#B45309" strokeWidth="2" />
          <text x="40" y="43" textAnchor="middle" fontSize="7" fontWeight="900" fill="#78350F">
            HALLS
          </text>
        </svg>
      )
    };
  }

  // 12. Farmhouse Bread (PRD-012)
  if (productId === 'PRD-012' || name.includes('ฟาร์มเฮ้าส์') || name.includes('ขนมปัง')) {
    return {
      brandName: 'Farmhouse',
      flavor: 'Sliced Bread',
      badgeColor: '#DC2626',
      badgeBg: '#FEE2E2',
      icon: (
        <svg viewBox="0 0 80 80" className="w-full h-full drop-shadow-md">
          {/* Bread loaf */}
          <rect x="22" y="24" width="36" height="38" rx="6" fill="#FEF3C7" stroke="#D97706" strokeWidth="2" />
          <path d="M 22 30 Q 40 18 58 30" fill="#D97706" />
          {/* Red clip */}
          <rect x="36" y="16" width="8" height="6" rx="2" fill="#DC2626" />
          <text x="40" y="46" textAnchor="middle" fontSize="5.5" fontWeight="800" fill="#991B1B">
            FARM
          </text>
        </svg>
      )
    };
  }

  // 13. Butter Cake (PRD-013)
  if (productId === 'PRD-013' || name.includes('เค้ก')) {
    return {
      brandName: 'Bakery',
      flavor: 'Butter Cake',
      badgeColor: '#D97706',
      badgeBg: '#FEF3C7',
      icon: (
        <svg viewBox="0 0 80 80" className="w-full h-full drop-shadow-md">
          {/* Cake slice */}
          <path d="M 22 52 L 40 24 L 58 52 Z" fill="#FDE68A" stroke="#B45309" strokeWidth="2" />
          <rect x="22" y="52" width="36" height="12" rx="2" fill="#F59E0B" stroke="#B45309" strokeWidth="2" />
          <circle cx="40" cy="22" r="4" fill="#DC2626" />
        </svg>
      )
    };
  }

  // 14. Butter Cookies (PRD-014)
  if (productId === 'PRD-014' || name.includes('คุกกี้')) {
    return {
      brandName: 'Cookies',
      flavor: 'Choc Chip',
      badgeColor: '#78350F',
      badgeBg: '#FEF3C7',
      icon: (
        <svg viewBox="0 0 80 80" className="w-full h-full drop-shadow-md">
          {/* Cookie */}
          <circle cx="40" cy="40" r="22" fill="#FDE68A" stroke="#B45309" strokeWidth="2" />
          {/* Choc chips */}
          <circle cx="32" cy="34" r="3" fill="#78350F" />
          <circle cx="46" cy="32" r="2.5" fill="#78350F" />
          <circle cx="42" cy="44" r="3.5" fill="#78350F" />
          <circle cx="30" cy="46" r="2.5" fill="#78350F" />
          <circle cx="48" cy="48" r="2" fill="#78350F" />
        </svg>
      )
    };
  }

  // Generic Default
  return {
    brandName: 'SNACK',
    flavor: 'Snack Shop',
    badgeColor: '#4F46E5',
    badgeBg: '#EEF2FF',
    icon: (
      <svg viewBox="0 0 80 80" className="w-full h-full drop-shadow-md">
        <rect x="22" y="20" width="36" height="42" rx="6" fill="#818CF8" stroke="#4F46E5" strokeWidth="2" />
        <circle cx="40" cy="40" r="8" fill="#FFFFFF" />
      </svg>
    )
  };
};
