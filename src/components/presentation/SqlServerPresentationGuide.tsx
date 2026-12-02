import React from 'react';

export function SqlServerPresentationGuide() {
  return (
    <div className="space-y-3 text-xs leading-relaxed">
      <h4 className="font-semibold text-sm">เปิดเว็บแอปควบคู่กับ SSMS</h4>
      <ol className="list-decimal space-y-2 pl-5">
        <li>เปิดแอปด้วย <code>npm run dev</code> แล้วเลือกเมนู <strong>สาธิต 2 จอ (Live Demo)</strong></li>
        <li>เปิด SSMS ใช้ <strong>Windows Authentication</strong> เชื่อมต่อ <code>localhost\SQLEXPRESS</code> แล้วเลือกฐาน <code>SnackShopDB</code></li>
        <li>เปิด New Query แล้วรันคำสั่งด้านล่าง กด F5 อีกครั้งหลังทำรายการในเว็บเพื่ออ่านค่าล่าสุด</li>
      </ol>
      <pre className="overflow-x-auto rounded-lg bg-neutral-950 p-3 text-sky-300">{`SELECT product_id, product_name, stock_qty, unit_price
FROM dbo.PRODUCT
ORDER BY product_id;

SELECT receipt_no, receipt_date, employee_id
FROM dbo.RECEIPT
ORDER BY receipt_date DESC;`}</pre>
    </div>
  );
}
