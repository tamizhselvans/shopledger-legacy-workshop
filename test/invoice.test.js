'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');

const pricing = require('../lib/pricing');
const invoice = require('../lib/invoice');
const reports = require('../lib/reports');

function riceItem(overrides) {
  return Object.assign({
    id: 1,
    name: 'Rice',
    sku: 'RICE-1',
    hsn: '1006',
    price: 500,
    qty: 1
  }, overrides);
}

test('invoice total and GST breakdown match the order pricing figures', function () {
  const item = riceItem();
  const billed = pricing.computeTotals([item], 'SAVE10');
  const printed = invoice.computeInvoiceFigures({ items: [item], coupon: 'SAVE10' });

  assert.deepEqual(
    {
      subtotal: printed.subtotal,
      discount: printed.discount,
      tax: printed.tax,
      cgst: printed.cgst,
      sgst: printed.sgst,
      total: printed.total
    },
    {
      subtotal: billed.subtotal,
      discount: billed.discount,
      tax: billed.tax,
      cgst: billed.cgst,
      sgst: billed.sgst,
      total: billed.total
    }
  );
});

test('invoice uses the same HSN GST slab as order pricing', function () {
  const item = riceItem();
  const billed = pricing.computeTotals([item], '');
  const printed = invoice.computeInvoiceFigures({ items: [item], coupon: '' });

  assert.equal(billed.tax, 25);
  assert.equal(billed.total, 525);
  assert.equal(printed.tax, 25);
  assert.equal(printed.total, 525);
  assert.equal(printed.rows[0].gstPercent, 5);
});

test('invoice uses the same apportioned SAVE10 discount and post-discount GST as order pricing', function () {
  const item = riceItem();
  const billed = pricing.computeTotals([item], 'SAVE10');
  const printed = invoice.computeInvoiceFigures({ items: [item], coupon: 'SAVE10' });

  assert.deepEqual(
    { discount: billed.discount, tax: billed.tax, total: billed.total },
    { discount: 50, tax: 22.5, total: 472.5 }
  );
  assert.deepEqual(
    { discount: printed.discount, tax: printed.tax, total: printed.total },
    { discount: 50, tax: 22.5, total: 472.5 }
  );
  assert.equal(printed.rows[0].lineTax, 22.5);
});

test('invoice interprets decimal gstRate the same way as order pricing', function () {
  const item = riceItem({ price: 100, gstRate: 0.05 });
  const billed = pricing.computeTotals([item], '');
  const printed = invoice.computeInvoiceFigures({ items: [item], coupon: '' });

  assert.equal(billed.tax, 5);
  assert.equal(printed.rows[0].gstPercent, 5);
  assert.equal(printed.tax, 5);
});

test('GST reconciliation matches invoice figures to stored order pricing figures', function () {
  const item = riceItem();
  const billed = pricing.computeTotals([item], '');
  const result = reports.getGstReconciliation({
    orders: [{
      id: 101,
      date: '01/01/2026',
      customer: 'Test customer',
      status: 'completed',
      items: [item],
      coupon: '',
      subtotal: billed.subtotal,
      discount: billed.discount,
      tax: billed.tax,
      total: billed.total
    }]
  });

  assert.equal(result.totalChecked, 1);
  assert.equal(result.mismatchCount, 0);
  assert.deepEqual(
    {
      ledgerTax: result.rows[0].ledgerTax,
      invoiceTax: result.rows[0].invoiceTax,
      ledgerTotal: result.rows[0].ledgerTotal,
      invoiceTotal: result.rows[0].invoiceTotal,
      delta: result.rows[0].delta,
      matched: result.rows[0].matched
    },
    {
      ledgerTax: 25,
      invoiceTax: 25,
      ledgerTotal: 525,
      invoiceTotal: 525,
      delta: 0,
      matched: true
    }
  );
});

test('rendered invoice omits reconciliation notice when its total matches the billed total', function () {
  const item = riceItem();
  const html = invoice.render({
    id: 101,
    date: '01/01/2026',
    items: [item],
    coupon: '',
    total: 525
  });

  assert.doesNotMatch(html, /Accountant Reconciliation Notice/);
  assert.match(html, /Invoice Total<\/td><td class="r">₹525\.00/);
});
