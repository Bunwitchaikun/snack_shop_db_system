import React, { useState } from 'react';
import { ZoomIn, ZoomOut, RotateCcw, Info, Sparkles, Layers, ShieldCheck, CheckCircle2 } from 'lucide-react';

export const ChenErDiagram: React.FC = () => {
  const [zoom, setZoom] = useState(1);
  const [selectedElement, setSelectedElement] = useState<string | null>(null);

  const handleZoom = (delta: number) => {
    setZoom((prev) => Math.min(Math.max(Number((prev + delta).toFixed(2)), 0.5), 2.0));
  };

  const handleReset = () => {
    setZoom(1);
    setSelectedElement(null);
  };

  return (
    <div className="relative border border-neutral-800 rounded-2xl bg-[#0F1115] overflow-hidden shadow-2xl text-neutral-200">
      {/* Zoom and Legend Controls Header */}
      <div className="p-3 border-b border-neutral-800/90 bg-[#14171E] flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
          <span className="font-bold tracking-wide text-white">
            SNACK SHOP &middot; PETER CHEN ER DIAGRAM (ENGLISH)
          </span>
          <span className="hidden sm:inline text-[11px] text-neutral-400">
            — มาตรฐาน 10 ตารางตามเล่มโปรเจกต์ CS430 มหาวิทยาลัยกรุงเทพ
          </span>
        </div>

        {/* Legend pills */}
        <div className="hidden lg:flex items-center gap-2 text-[10px]">
          <div className="flex items-center gap-1 px-2 py-0.5 rounded bg-red-950/60 border border-red-500/50 text-red-300">
            <span className="w-2 h-2 border border-red-400 bg-transparent rounded-xs" />
            Entity
          </div>
          <div className="flex items-center gap-1 px-2 py-0.5 rounded bg-amber-950/60 border border-amber-500/50 text-amber-300">
            <span className="w-2.5 h-2 border-2 border-double border-amber-400 bg-transparent" />
            Composite Entity
          </div>
          <div className="flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-950/60 border border-emerald-500/50 text-emerald-300">
            <span className="w-2 h-2 rotate-45 border border-emerald-400 bg-transparent" />
            Relationship
          </div>
          <div className="flex items-center gap-1 px-2 py-0.5 rounded bg-neutral-800 border border-neutral-600 text-yellow-300">
            <span className="w-2.5 h-1.5 rounded-full border border-yellow-400 bg-transparent" />
            <u>PK Attribute</u>
          </div>
        </div>

        {/* Zoom Buttons */}
        <div className="flex items-center gap-1.5 font-mono">
          <button
            onClick={() => handleZoom(-0.15)}
            className="p-1.5 rounded-lg border border-neutral-700 bg-neutral-800/80 hover:bg-neutral-700 text-neutral-200 transition-colors"
            title="ย่อขนาด"
          >
            <ZoomOut className="w-3.5 h-3.5" />
          </button>
          <span className="text-[11px] px-2 text-neutral-300 min-w-[44px] text-center">{Math.round(zoom * 100)}%</span>
          <button
            onClick={() => handleZoom(0.15)}
            className="p-1.5 rounded-lg border border-neutral-700 bg-neutral-800/80 hover:bg-neutral-700 text-neutral-200 transition-colors"
            title="ขยายขนาด"
          >
            <ZoomIn className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={handleReset}
            className="p-1.5 rounded-lg border border-neutral-700 bg-neutral-800/80 hover:bg-neutral-700 text-neutral-200 ml-1 transition-colors"
            title="รีเซ็ตมุมมอง 100%"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* SVG Canvas Area with exact visual reproduction of Image 1 */}
      <div className="w-full overflow-x-auto overflow-y-auto min-h-[620px] max-h-[820px] p-6 flex items-center justify-center bg-[#0D0F13]">
        <div
          style={{ transform: `scale(${zoom})`, transformOrigin: 'top center', transition: 'transform 0.15s ease' }}
          className="shrink-0"
        >
          <svg
            width="1060"
            height="720"
            viewBox="0 0 1060 720"
            className="select-none font-sans"
            style={{ filter: 'drop-shadow(0 10px 25px rgba(0,0,0,0.5))' }}
          >
            <defs>
              {/* Drop shadows and styles */}
              <style>{`
                .banner-rect { fill: #8CAECF; rx: 6; }
                .banner-text { font-size: 13px; font-weight: 800; fill: #111A2E; letter-spacing: 0.5px; text-anchor: middle; dominant-baseline: middle; }
                
                .entity-box { fill: #101217; stroke: #E66767; stroke-width: 2.2; rx: 2; cursor: pointer; transition: all 0.2s; }
                .entity-box:hover { stroke: #FF7B7B; stroke-width: 2.8; fill: #191B24; }
                .entity-label { font-size: 11px; font-weight: 700; fill: #F3F4F6; text-anchor: middle; dominant-baseline: middle; letter-spacing: 0.3px; pointer-events: none; }
                
                .composite-box-outer { fill: #141310; stroke: #D8892A; stroke-width: 2.2; rx: 2; cursor: pointer; }
                .composite-box-inner { fill: none; stroke: #D8892A; stroke-width: 1.5; rx: 1; pointer-events: none; }
                .composite-box-outer:hover { stroke: #FFAA33; stroke-width: 2.8; fill: #201A12; }
                .composite-label { font-size: 11px; font-weight: 700; fill: #E59530; text-anchor: middle; dominant-baseline: middle; letter-spacing: 0.5px; pointer-events: none; }

                .rel-diamond { fill: #0E1B13; stroke: #38A649; stroke-width: 2; cursor: pointer; transition: all 0.2s; }
                .rel-diamond:hover { stroke: #4ADE80; stroke-width: 2.6; fill: #132A1D; }
                .rel-label { font-size: 10px; font-weight: 700; fill: #48BB78; text-anchor: middle; dominant-baseline: middle; letter-spacing: 0.3px; pointer-events: none; }

                .attr-oval { fill: #12151B; stroke: #4B5563; stroke-width: 1.4; }
                .attr-text { font-size: 9.5px; fill: #E5E7EB; text-anchor: middle; dominant-baseline: middle; }
                .attr-pk-text { font-size: 9.5px; font-weight: 700; fill: #EAB308; text-anchor: middle; dominant-baseline: middle; text-decoration: underline; }

                .diagram-line { stroke: #6B7280; stroke-width: 1.4; fill: none; }
                .diagram-line-active { stroke: #38BDF8; stroke-width: 2; }
                .card-text { font-size: 10.5px; font-weight: 700; fill: #60A5FA; text-anchor: middle; dominant-baseline: middle; }
              `}</style>
            </defs>

            {/* Top Title Banner matching Image 1 */}
            <rect x="345" y="22" width="370" height="40" className="banner-rect" />
            <text x="530" y="42" className="banner-text">SNACK SHOP &middot; ER DIAGRAM (ENGLISH)</text>

            {/* ======================================================== */}
            {/* CONNECTING LINES & RELATIONSHIPS */}
            {/* ======================================================== */}

            {/* CATEGORY (left) to HAS diamond to PRODUCT */}
            <line x1="145" y1="270" x2="215" y2="270" className="diagram-line" />
            <line x1="265" y1="270" x2="345" y2="270" className="diagram-line" />
            <text x="165" y="260" className="card-text">1</text>
            <text x="310" y="260" className="card-text">M</text>

            {/* PRODUCT to SALES (Composite) to RECEIPT */}
            <line x1="385" y1="245" x2="385" y2="200" className="diagram-line" />
            <line x1="385" y1="200" x2="390" y2="195" className="diagram-line" />
            <line x1="495" y1="195" x2="535" y2="195" className="diagram-line" />
            <text x="370" y="220" className="card-text">M</text>
            <text x="508" y="186" className="card-text">1</text>

            {/* RECEIPT to MAKES diamond to EMPLOYEE */}
            <path d="M 625 195 L 750 120" className="diagram-line" />
            <path d="M 800 120 L 890 120 L 890 245" className="diagram-line" />
            <text x="645" y="180" className="card-text">M</text>
            <text x="865" y="112" className="card-text">1</text>

            {/* PRODUCT to PURCHASING (Composite) to PURCHASE ORDER */}
            <line x1="435" y1="270" x2="470" y2="270" className="diagram-line" />
            <line x1="575" y1="270" x2="610" y2="270" className="diagram-line" />
            <text x="445" y="260" className="card-text">1</text>
            <text x="460" y="260" className="card-text">M</text>
            <text x="585" y="260" className="card-text">M</text>
            <text x="600" y="260" className="card-text">1</text>

            {/* PURCHASE ORDER to CREATES diamond to EMPLOYEE */}
            <line x1="700" y1="270" x2="760" y2="270" className="diagram-line" />
            <line x1="810" y1="270" x2="855" y2="270" className="diagram-line" />
            <text x="730" y="260" className="card-text">M</text>
            <text x="835" y="260" className="card-text">1</text>

            {/* PRODUCT to SUPPLIES diamond to SUPPLIER */}
            <path d="M 390 295 L 450 375" className="diagram-line" />
            <path d="M 470 405 L 510 460" className="diagram-line" />
            <text x="375" y="325" className="card-text">M</text>
            <text x="500" y="440" className="card-text">1</text>

            {/* PURCHASE ORDER to ORDERS FROM diamond to SUPPLIER */}
            <path d="M 640 295 L 595 375" className="diagram-line" />
            <path d="M 575 405 L 540 460" className="diagram-line" />
            <text x="635" y="325" className="card-text">M</text>
            <text x="550" y="440" className="card-text">1</text>

            {/* PRODUCT to SHIPPING (Composite) to DELIVERY NOTE */}
            <path d="M 370 295 L 370 450" className="diagram-line" />
            <path d="M 405 515 L 435 635 L 475 635" className="diagram-line" />
            <text x="355" y="340" className="card-text">1</text>
            <text x="400" y="435" className="card-text">M</text>
            <text x="430" y="605" className="card-text">M</text>
            <text x="480" y="625" className="card-text">1</text>

            {/* SUPPLIER to ISSUES diamond to DELIVERY NOTE */}
            <line x1="525" y1="510" x2="525" y2="550" className="diagram-line" />
            <line x1="525" y1="600" x2="525" y2="635" className="diagram-line" />
            <text x="510" y="525" className="card-text">1</text>
            <text x="510" y="620" className="card-text">M</text>

            {/* PURCHASE ORDER to PREPARES diamond to DELIVERY NOTE */}
            <path d="M 680 295 L 720 500" className="diagram-line" />
            <path d="M 720 540 L 690 645 L 565 645" className="diagram-line" />
            <text x="690" y="375" className="card-text">1</text>
            <text x="670" y="635" className="card-text">1</text>

            {/* ======================================================== */}
            {/* ATTRIBUTE CONNECTING LINES (Lines to Ovals) */}
            {/* ======================================================== */}
            {/* CATEGORY attributes */}
            <line x1="95" y1="245" x2="70" y2="185" className="diagram-line" />
            <line x1="120" y1="245" x2="160" y2="185" className="diagram-line" />

            {/* PRODUCT attributes */}
            <line x1="355" y1="245" x2="315" y2="185" className="diagram-line" />
            <line x1="345" y1="260" x2="295" y2="230" className="diagram-line" />
            <line x1="345" y1="280" x2="270" y2="330" className="diagram-line" />
            <line x1="350" y1="295" x2="265" y2="390" className="diagram-line" />
            <line x1="355" y1="295" x2="270" y2="445" className="diagram-line" />

            {/* SALES attributes */}
            <line x1="420" y1="165" x2="340" y2="120" className="diagram-line" />
            <line x1="440" y1="165" x2="430" y2="120" className="diagram-line" />

            {/* RECEIPT attributes */}
            <line x1="550" y1="165" x2="535" y2="125" className="diagram-line" />
            <line x1="585" y1="165" x2="630" y2="115" className="diagram-line" />

            {/* PURCHASING attribute */}
            <line x1="555" y1="240" x2="655" y2="210" className="diagram-line" />

            {/* PURCHASE ORDER attributes */}
            <line x1="680" y1="245" x2="750" y2="195" className="diagram-line" />
            <line x1="695" y1="250" x2="825" y2="210" className="diagram-line" />

            {/* EMPLOYEE attributes */}
            <line x1="880" y1="295" x2="780" y2="385" className="diagram-line" />
            <line x1="910" y1="295" x2="865" y2="395" className="diagram-line" />
            <line x1="945" y1="295" x2="955" y2="395" className="diagram-line" />

            {/* SUPPLIER attributes */}
            <line x1="575" y1="475" x2="640" y2="440" className="diagram-line" />
            <line x1="575" y1="490" x2="635" y2="495" className="diagram-line" />
            <line x1="570" y1="505" x2="630" y2="550" className="diagram-line" />
            <line x1="545" y1="510" x2="590" y2="600" className="diagram-line" />

            {/* SHIPPING attribute */}
            <line x1="350" y1="490" x2="275" y2="525" className="diagram-line" />

            {/* DELIVERY NOTE attributes */}
            <line x1="475" y1="655" x2="385" y2="605" className="diagram-line" />
            <line x1="475" y1="670" x2="400" y2="665" className="diagram-line" />

            {/* ======================================================== */}
            {/* 1. REGULAR ENTITY RECTANGLES (Red / Coral Border) */}
            {/* ======================================================== */}
            
            {/* 1. CATEGORY */}
            <g onClick={() => setSelectedElement('CATEGORY')}>
              <rect x="55" y="245" width="90" height="50" className="entity-box" />
              <text x="100" y="270" className="entity-label">CATEGORY</text>
            </g>

            {/* 2. PRODUCT */}
            <g onClick={() => setSelectedElement('PRODUCT')}>
              <rect x="345" y="245" width="90" height="50" className="entity-box" />
              <text x="390" y="270" className="entity-label">PRODUCT</text>
            </g>

            {/* 3. RECEIPT */}
            <g onClick={() => setSelectedElement('RECEIPT')}>
              <rect x="535" y="170" width="90" height="50" className="entity-box" />
              <text x="580" y="195" className="entity-label">RECEIPT</text>
            </g>

            {/* 4. PURCHASE ORDER */}
            <g onClick={() => setSelectedElement('PURCHASE_ORDER')}>
              <rect x="610" y="245" width="90" height="50" className="entity-box" />
              <text x="655" y="264" className="entity-label">PURCHASE</text>
              <text x="655" y="278" className="entity-label">ORDER</text>
            </g>

            {/* 5. EMPLOYEE */}
            <g onClick={() => setSelectedElement('EMPLOYEE')}>
              <rect x="855" y="245" width="90" height="50" className="entity-box" />
              <text x="900" y="270" className="entity-label">EMPLOYEE</text>
            </g>

            {/* 6. SUPPLIER */}
            <g onClick={() => setSelectedElement('SUPPLIER')}>
              <rect x="475" y="460" width="100" height="50" className="entity-box" />
              <text x="525" y="485" className="entity-label">SUPPLIER</text>
            </g>

            {/* 7. DELIVERY NOTE */}
            <g onClick={() => setSelectedElement('DELIVERY_NOTE')}>
              <rect x="475" y="635" width="90" height="50" className="entity-box" />
              <text x="520" y="654" className="entity-label">DELIVERY</text>
              <text x="520" y="668" className="entity-label">NOTE</text>
            </g>

            {/* ======================================================== */}
            {/* 2. COMPOSITE ENTITIES (Gold / Orange Double Border) */}
            {/* ======================================================== */}
            
            {/* A. SALES (M:N PRODUCT & RECEIPT) */}
            <g onClick={() => setSelectedElement('SALES')}>
              <rect x="390" y="165" width="105" height="58" className="composite-box-outer" />
              <rect x="394" y="169" width="97" height="50" className="composite-box-inner" />
              <text x="442" y="194" className="composite-label">SALES</text>
            </g>

            {/* B. PURCHASING (M:N PRODUCT & PURCHASE ORDER) */}
            <g onClick={() => setSelectedElement('PURCHASING')}>
              <rect x="470" y="241" width="105" height="58" className="composite-box-outer" />
              <rect x="474" y="245" width="97" height="50" className="composite-box-inner" />
              <text x="522" y="270" className="composite-label">PURCHASING</text>
            </g>

            {/* C. SHIPPING (M:N PRODUCT & DELIVERY NOTE) */}
            <g onClick={() => setSelectedElement('SHIPPING')}>
              <rect x="350" y="455" width="110" height="58" className="composite-box-outer" />
              <rect x="354" y="459" width="102" height="50" className="composite-box-inner" />
              <text x="405" y="484" className="composite-label">SHIPPING</text>
            </g>

            {/* ======================================================== */}
            {/* 3. RELATIONSHIP DIAMONDS (Green Border) */}
            {/* ======================================================== */}
            
            {/* HAS */}
            <g onClick={() => setSelectedElement('HAS')}>
              <polygon points="240,250 265,270 240,290 215,270" className="rel-diamond" />
              <text x="240" y="270" className="rel-label">HAS</text>
            </g>

            {/* CREATES */}
            <g onClick={() => setSelectedElement('CREATES')}>
              <polygon points="785,250 810,270 785,290 760,270" className="rel-diamond" />
              <text x="785" y="270" className="rel-label">CREATES</text>
            </g>

            {/* MAKES */}
            <g onClick={() => setSelectedElement('MAKES')}>
              <polygon points="775,100 800,120 775,140 750,120" className="rel-diamond" />
              <text x="775" y="120" className="rel-label">MAKES</text>
            </g>

            {/* SUPPLIES */}
            <g onClick={() => setSelectedElement('SUPPLIES')}>
              <polygon points="460,370 485,390 460,410 435,390" className="rel-diamond" />
              <text x="460" y="390" className="rel-label">SUPPLIES</text>
            </g>

            {/* ORDERS FROM */}
            <g onClick={() => setSelectedElement('ORDERS_FROM')}>
              <polygon points="585,370 615,390 585,410 555,390" className="rel-diamond" />
              <text x="585" y="390" className="rel-label">ORDERS FROM</text>
            </g>

            {/* PREPARES */}
            <g onClick={() => setSelectedElement('PREPARES')}>
              <polygon points="720,500 745,520 720,540 695,520" className="rel-diamond" />
              <text x="720" y="520" className="rel-label">PREPARES</text>
            </g>

            {/* ISSUES */}
            <g onClick={() => setSelectedElement('ISSUES')}>
              <polygon points="525,555 550,575 525,595 500,575" className="rel-diamond" />
              <text x="525" y="575" className="rel-label">ISSUES</text>
            </g>

            {/* ======================================================== */}
            {/* 4. ATTRIBUTE OVALS (Gray Outline, Yellow Underlined PK) */}
            {/* ======================================================== */}

            {/* CATEGORY attributes */}
            <ellipse cx="65" cy="175" rx="36" ry="16" className="attr-oval" />
            <text x="65" y="175" className="attr-pk-text">category_id</text>

            <ellipse cx="160" cy="175" rx="42" ry="16" className="attr-oval" />
            <text x="160" y="175" className="attr-text">category_name</text>

            {/* PRODUCT attributes */}
            <ellipse cx="305" cy="175" rx="36" ry="16" className="attr-oval" />
            <text x="305" y="175" className="attr-pk-text">product_id</text>

            <ellipse cx="290" cy="225" rx="42" ry="16" className="attr-oval" />
            <text x="290" y="225" className="attr-text">Product Name</text>

            <ellipse cx="260" cy="325" rx="42" ry="16" className="attr-oval" />
            <text x="260" y="325" className="attr-text">Stock Quantity</text>

            <ellipse cx="255" cy="385" rx="46" ry="16" className="attr-oval" />
            <text x="255" y="385" className="attr-text">Unit Selling Price</text>

            <ellipse cx="260" cy="445" rx="42" ry="16" className="attr-oval" />
            <text x="260" y="445" className="attr-text">Reorder Point</text>

            {/* SALES attributes */}
            <ellipse cx="330" cy="115" rx="44" ry="16" className="attr-oval" />
            <text x="330" y="115" className="attr-text">sale_unit_price</text>

            <ellipse cx="425" cy="115" rx="40" ry="16" className="attr-oval" />
            <text x="425" y="115" className="attr-text">Quantity Sold</text>

            {/* RECEIPT attributes */}
            <ellipse cx="530" cy="120" rx="36" ry="16" className="attr-oval" />
            <text x="530" y="120" className="attr-pk-text">receipt_no</text>

            <ellipse cx="635" cy="110" rx="40" ry="16" className="attr-oval" />
            <text x="635" y="110" className="attr-text">Receipt Date</text>

            {/* PURCHASING attribute */}
            <ellipse cx="665" cy="205" rx="46" ry="16" className="attr-oval" />
            <text x="665" y="205" className="attr-text">Quantity Ordered</text>

            {/* PURCHASE ORDER attributes */}
            <ellipse cx="760" cy="190" rx="38" ry="16" className="attr-oval" />
            <text x="760" y="190" className="attr-pk-text">purchase_id</text>

            <ellipse cx="835" cy="205" rx="36" ry="16" className="attr-oval" />
            <text x="835" y="205" className="attr-text">Order Date</text>

            {/* EMPLOYEE attributes */}
            <ellipse cx="770" cy="385" rx="30" ry="16" className="attr-oval" />
            <text x="770" y="385" className="attr-text">phone</text>

            <ellipse cx="865" cy="400" rx="44" ry="16" className="attr-oval" />
            <text x="865" y="400" className="attr-text">employee_name</text>

            <ellipse cx="965" cy="400" rx="38" ry="16" className="attr-oval" />
            <text x="965" y="400" className="attr-pk-text">employee_id</text>

            {/* SUPPLIER attributes */}
            <ellipse cx="645" cy="435" rx="36" ry="16" className="attr-oval" />
            <text x="645" y="435" className="attr-pk-text">supplier_id</text>

            <ellipse cx="640" cy="495" rx="42" ry="16" className="attr-oval" />
            <text x="640" y="495" className="attr-text">Supplier Name</text>

            <ellipse cx="635" cy="550" rx="30" ry="16" className="attr-oval" />
            <text x="635" y="550" className="attr-text">Phone</text>

            <ellipse cx="590" cy="605" rx="32" ry="16" className="attr-oval" />
            <text x="590" y="605" className="attr-text">Address</text>

            {/* SHIPPING attribute */}
            <ellipse cx="265" cy="530" rx="52" ry="16" className="attr-oval" />
            <text x="265" y="530" className="attr-text">Wholesale Unit Price</text>

            {/* DELIVERY NOTE attributes */}
            <ellipse cx="375" cy="600" rx="36" ry="16" className="attr-oval" />
            <text x="375" y="600" className="attr-pk-text">delivery_no</text>

            <ellipse cx="385" cy="670" rx="42" ry="16" className="attr-oval" />
            <text x="385" y="670" className="attr-text">Delivery Date</text>
          </svg>
        </div>
      </div>

      {/* Information Card & Explanation */}
      <div className="p-4 border-t border-neutral-800 bg-[#12151B] text-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-neutral-400">
          <Info className="w-4 h-4 text-[#38BDF8] shrink-0" />
          <span>
            <strong>Peter Chen Notation:</strong> สี่เหลี่ยมสีแดง = Regular Entity, สี่เหลี่ยมซ้อนขอบทอง = Composite Entity (Associative Bridge), ข้าวหลามตัดสีเขียว = Relationship, วงรีขีดเส้นใต้สีเหลือง = Primary Key
          </span>
        </div>

        <div className="flex items-center gap-3 text-[11px] text-neutral-400 shrink-0">
          <span className="flex items-center gap-1 text-emerald-400">
            <CheckCircle2 className="w-3.5 h-3.5" />
            100% สอดคล้องกับรายงาน CS430 หน้า 5, 10, 17
          </span>
        </div>
      </div>
    </div>
  );
};
