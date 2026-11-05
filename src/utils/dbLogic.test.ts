import test from 'node:test';
import assert from 'node:assert/strict';
import {
  validateCartStock,
  calculateSaleTotals,
  validatePurchaseSupplierRules,
  canTransitionPOStatus,
  getDialectComparison
} from './dbLogic';

test('validateCartStock rejects empty cart', () => {
  const result = validateCartStock([]);
  assert.equal(result.valid, false);
});

test('validateCartStock rejects item exceeding available inventory', () => {
  const result = validateCartStock([
    {
      productId: 'PRD-001',
      productName: 'Potato Chips',
      unitPrice: 25.0,
      availableStock: 5,
      quantity: 10
    }
  ]);
  assert.equal(result.valid, false);
  assert.match(result.error || '', /ไม่เพียงพอ/);
});

test('validateCartStock accepts valid items within stock', () => {
  const result = validateCartStock([
    {
      productId: 'PRD-001',
      productName: 'Potato Chips',
      unitPrice: 25.0,
      availableStock: 10,
      quantity: 3
    },
    {
      productId: 'PRD-002',
      productName: 'Green Tea',
      unitPrice: 20.0,
      availableStock: 15,
      quantity: 2
    }
  ]);
  assert.equal(result.valid, true);
});

test('validateCartStock rejects duplicate products in single sale', () => {
  const result = validateCartStock([
    {
      productId: 'PRD-001',
      productName: 'Potato Chips',
      unitPrice: 25.0,
      availableStock: 10,
      quantity: 2
    },
    {
      productId: 'PRD-001',
      productName: 'Potato Chips',
      unitPrice: 25.0,
      availableStock: 10,
      quantity: 1
    }
  ]);
  assert.equal(result.valid, false);
  assert.match(result.error || '', /พบสินค้าซ้ำ/);
});

test('calculateSaleTotals computes correct total and snapshots', () => {
  const totals = calculateSaleTotals([
    { quantity: 3, unitPrice: 25.5 },
    { quantity: 2, unitPrice: 20.0 }
  ]);
  assert.equal(totals.itemCount, 2);
  assert.equal(totals.totalQuantity, 5);
  assert.equal(totals.totalAmount, 116.5);
});

test('validatePurchaseSupplierRules rejects items not from PO supplier', () => {
  const result = validatePurchaseSupplierRules('SUP-01', [
    {
      productId: 'PRD-001',
      quantity: 10,
      costPrice: 15.0,
      productSupplierId: 'SUP-02' // Mismatch!
    }
  ]);
  assert.equal(result.valid, false);
  assert.match(result.error || '', /Supplier Matching Rule/);
});

test('canTransitionPOStatus permits valid transitions and blocks invalid ones', () => {
  assert.equal(canTransitionPOStatus('DRAFT', 'ORDERED'), true);
  assert.equal(canTransitionPOStatus('ORDERED', 'RECEIVED'), true);
  assert.equal(canTransitionPOStatus('RECEIVED', 'DRAFT'), false);
  assert.equal(canTransitionPOStatus('CANCELLED', 'ORDERED'), false);
});

test('getDialectComparison provides accurate SQLite and T-SQL equivalents', () => {
  const comp = getDialectComparison('INSERT');
  assert.ok(comp.sqlite.includes('VALUES (?, ?'));
  assert.ok(comp.tsql.includes('VALUES (@product_id'));
});
