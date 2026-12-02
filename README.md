# Snack Shop DB System — Microsoft SQL Server

โปรเจกต์นี้เชื่อมต่อกับ Microsoft SQL Server จริงผ่าน Node.js API และจัดการฐานข้อมูลด้วย SSMS ได้ โดยค่าท้องถิ่นเริ่มต้นคือ:

- Server: `localhost\SQLEXPRESS`
- Database: `SnackShopDB`
- Authentication: Windows Authentication
- Driver: ODBC Driver 18 for SQL Server

## เริ่มใช้งาน

ใช้ Node.js, SQL Server Express และ ODBC Driver 18 for SQL Server บน Windows

```powershell
npm ci
npm run dev
```

เปิดเว็บที่ `http://127.0.0.1:3000` ตัวเซิร์ฟเวอร์ใช้ฐาน `SnackShopDB` ที่มีอยู่ หรือสร้างตารางและข้อมูลตัวอย่างสำหรับฐานใหม่

## เปิดฐานข้อมูลใน SSMS

1. เปิด SQL Server Management Studio
2. Server name: `localhost\SQLEXPRESS`
3. Authentication: `Windows Authentication`
4. กด Connect
5. เปิด `Databases > SnackShopDB > Tables`

ทดสอบใน New Query:

```sql
USE SnackShopDB;
SELECT TOP (20) * FROM dbo.PRODUCT ORDER BY product_id;
```

## การตั้งค่า

ค่าการเชื่อมต่ออยู่ในไฟล์ `.env` (ไม่ถูก commit) และมีตัวอย่างใน `.env.example` หากย้ายเครื่องให้คัดลอก `.env.example` เป็น `.env` แล้วแก้ `DB_SERVER` หรือเปลี่ยน `DB_AUTH=sql` พร้อมกำหนด `DB_USER` และ `DB_PASSWORD`

## ตรวจสอบโค้ด

```powershell
npm run lint
npm run build
npx tsx --test src/utils/dbLogic.test.ts
```
