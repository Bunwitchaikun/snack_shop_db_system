import React, { useState } from 'react';
import { ArrowRight, Monitor, Globe, Server, Cpu, Database, RefreshCw, CheckCircle2 } from 'lucide-react';

export const ArchitectureFlow: React.FC = () => {
  const [activeStep, setActiveStep] = useState<number>(0);

  const steps = [
    {
      title: '1. ผู้ใช้กดทำรายการ (User Action)',
      sub: 'React State & Form Event',
      icon: Monitor,
      desc: 'ผู้ใช้กรอกฟอร์มหรือกดปุ่มบนหน้าเว็บ React ส่งผ่าน Event Handler ไปยัง Client Service พร้อมตรวจสอบความถูกต้องเบื้องต้น (Client-side validation)'
    },
    {
      title: '2. ยิง HTTP Request',
      sub: 'HTTPS JSON Payload',
      icon: Globe,
      desc: 'Browser ส่ง HTTP POST / PUT / GET ไปยัง Endpoint /api/* พร้อม Authorization และ Request Body ในรูปแบบ JSON มาตรฐาน'
    },
    {
      title: '3. Express Backend ตรวจสอบ',
      sub: 'Business Rules & Security',
      icon: Server,
      desc: 'เซิร์ฟเวอร์ Express รับคำขอ ตรวจสอบสิทธิ์ (Authentication), ตรวจสอบกฎทางธุรกิจ (เช่น สต็อกเพียงพอหรือไม่, ผู้จัดจำหน่ายตรงกันหรือไม่)'
    },
    {
      title: '4. Driver ส่งคำสั่ง SQL',
      sub: 'Prepared Statements & Binding',
      icon: Cpu,
      desc: 'SQL Adapter ทำการเตรียมคำสั่ง (Prepare Statement) และผูกค่าพารามิเตอร์ (?, @param) เพื่อป้องกัน SQL Injection ก่อนส่งให้ DBMS Engine'
    },
    {
      title: '5. DBMS ประมวลผลในฐานข้อมูล',
      sub: 'ACID Engine & Table Constraints',
      icon: Database,
      desc: 'Microsoft SQL Server ตรวจสอบข้อกำหนดความถูกต้อง (PK, FK, UNIQUE, CHECK) และทำ Transaction (BEGIN -> COMMIT/ROLLBACK) ใน SnackShopDB'
    },
    {
      title: '6. ส่ง JSON ผลลัพธ์กลับ UI',
      sub: 'Response & React Re-render',
      icon: CheckCircle2,
      desc: 'เซิร์ฟเวอร์ส่งผลลัพธ์กลับมายัง Frontend เพื่ออัปเดต State, แสดงข้อความสำเร็จ และเรียก fresh SELECT เพื่อรีเฟรชข้อมูลที่แสดงผล'
    }
  ];

  return (
    <div className="p-5 rounded-2xl border border-neutral-200/80 dark:border-neutral-800 bg-[#FFFFFF] dark:bg-[#1C1C1E] shadow-xs space-y-4">
      <div>
        <h3 className="text-sm font-semibold text-neutral-900 dark:text-white">
          เส้นทางการไหลของข้อมูลสถาปัตยกรรม (Visual Execution Pathway)
        </h3>
        <p className="text-xs text-neutral-500 mt-0.5">
          คลิกที่แต่ละขั้นตอนเพื่อดูหน้าที่และความรับผิดชอบของแต่ละส่วนในระบบจริง
        </p>
      </div>

      {/* Horizontal Stepper */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
        {steps.map((st, idx) => {
          const Icon = st.icon;
          const isSelected = activeStep === idx;
          return (
            <button
              key={idx}
              onClick={() => setActiveStep(idx)}
              className={`p-3 rounded-xl border text-left transition-all relative ${
                isSelected
                  ? 'border-[#007AFF] bg-blue-50/50 dark:bg-blue-950/40 shadow-xs'
                  : 'border-neutral-200/80 dark:border-neutral-800 hover:border-neutral-300 dark:hover:border-neutral-700 bg-neutral-50/50 dark:bg-neutral-900/30'
              }`}
            >
              <div className="flex items-center justify-between mb-1.5">
                <Icon className={`w-4 h-4 ${isSelected ? 'text-[#007AFF]' : 'text-neutral-500'}`} />
                <span className="font-mono text-[10px] text-neutral-400 font-bold">
                  0{idx + 1}
                </span>
              </div>
              <div className="font-semibold text-xs text-neutral-900 dark:text-white leading-tight">
                {st.title.split(' (')[0]}
              </div>
              <div className="text-[10px] text-neutral-500 mt-0.5 truncate">
                {st.sub}
              </div>
            </button>
          );
        })}
      </div>

      {/* Active step explanation box */}
      <div className="p-4 rounded-xl border border-neutral-200/80 dark:border-neutral-800 bg-neutral-50/60 dark:bg-neutral-900/40 text-xs">
        <div className="font-semibold text-neutral-900 dark:text-white flex items-center gap-2 mb-1">
          <span className="w-2 h-2 rounded-full bg-[#007AFF]" />
          <span>{steps[activeStep].title}</span>
          <span className="text-[11px] text-neutral-400 font-normal">({steps[activeStep].sub})</span>
        </div>
        <p className="text-neutral-600 dark:text-neutral-300 leading-relaxed text-[11px]">
          {steps[activeStep].desc}
        </p>
      </div>
    </div>
  );
};
