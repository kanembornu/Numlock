function readCanonicalTable(ss, name, required) {
  var sheet = ss.getSheetByName(name);
  if (!sheet) throw new Error("Missing canonical sheet: " + name);
  var values = sheet.getDataRange().getValues();
  var headers = values[0] || [];
  var indexes = {};
  headers.forEach(function(header, index) { indexes[String(header).trim()] = index; });
  required.forEach(function(header) {
    if (!Object.prototype.hasOwnProperty.call(indexes, header)) {
      throw new Error(name + " is missing required column: " + header);
    }
  });
  return values.slice(1).filter(function(row) {
    return row.some(function(value) { return value !== "" && value != null; });
  }).map(function(row, rowIndex) {
    var record = { sourceRowIndex: rowIndex + 1 };
    headers.forEach(function(header, index) {
      record[String(header).trim()] = row[index] === undefined ? "" : row[index];
    });
    return record;
  });
}

function readBoundedCanonicalTable(ss, name, required, columnCount, perf) {
  var t0 = perf ? Date.now() : 0;
  var sheet = ss.getSheetByName(name);
  if (!sheet) throw new Error("Missing canonical sheet: " + name);
  var t1 = perf ? Date.now() : 0;
  var lastRow = sheet.getLastRow();
  if (lastRow === 0) throw new Error(name + " is empty (no rows)");
  var t2 = perf ? Date.now() : 0;
  var values = sheet.getRange(1, 1, lastRow, columnCount).getValues();
  var t3 = perf ? Date.now() : 0;
  var headers = values[0] || [];
  var indexes = {};
  headers.forEach(function(header, index) { indexes[String(header).trim()] = index; });
  required.forEach(function(header) {
    if (!Object.prototype.hasOwnProperty.call(indexes, header)) {
      throw new Error(name + " is missing required column: " + header);
    }
  });
  var records = values.slice(1).filter(function(row) {
    return row.some(function(value) { return value !== "" && value != null; });
  }).map(function(row, rowIndex) {
    var record = { sourceRowIndex: rowIndex + 1 };
    headers.forEach(function(header, index) {
      record[String(header).trim()] = row[index] === undefined ? "" : row[index];
    });
    return record;
  });
  var t4 = perf ? Date.now() : 0;
  if (perf) {
    perf.sheetLookupMs = t1 - t0;
    perf.lastRowMs = t2 - t1;
    perf.getValuesMs = t3 - t2;
    perf.normalizeMs = t4 - t3;
  }
  return records;
}

function isCanonicalActive(value) {
  return value === true || String(value).trim().toUpperCase() === "TRUE";
}

function buildCanonicalMasterMap(rows, idField, name) {
  var map = {};
  rows.forEach(function(row) {
    var id = String(row[idField] || "").trim();
    if (!id || map[id]) throw new Error(name + " invalid or duplicate " + idField + ": " + id);
    map[id] = row;
  });
  return map;
}

function canonicalDate(value) {
  var date = new Date(value);
  return isNaN(date.getTime()) ? null : date;
}

function canonicalDateKey(date) {
  return date.getFullYear() + "-" +
    ("0" + (date.getMonth() + 1)).slice(-2) + "-" +
    ("0" + date.getDate()).slice(-2);
}

function buildProductPricingIndex(rows) {
  var index = {};
  rows.forEach(function(row) {
    var key = String(row.ID_Prod || "").trim() + "|" + String(row.Tipe || "").trim();
    if (key === "|") throw new Error("ProductPricing contains a blank product/type key");
    index[key] = index[key] || [];
    index[key].push(row);
  });
  return index;
}

function resolveProductPrice(index, productId, type, referenceDate, currentOnly) {
  var key = String(productId).trim() + "|" + String(type).trim();
  var reference = canonicalDate(referenceDate || new Date());
  if (!reference) throw new Error("ProductPricing requires a valid reference date");
  var matches = (index[key] || []).filter(function(row) {
    var start = canonicalDate(row.EffectiveFrom);
    var end = row.EffectiveTo === "" || row.EffectiveTo == null ? null : canonicalDate(row.EffectiveTo);
    return start && start <= reference && (!end || reference <= end) &&
      (!currentOnly || isCanonicalActive(row.IsActive));
  });
  if (matches.length !== 1) {
    throw new Error("ProductPricing expected exactly one effective record for " + key + "; found " + matches.length);
  }
  return matches[0];
}

function getPriceMap(ss, referenceDate) {
  var products = readCanonicalTable(ss, "Products", ["ID_Prod", "Produk", "IsActive"]);
  var pricing = readCanonicalTable(ss, "ProductPricing", [
    "ID_Prod", "Tipe", "EffectiveFrom", "EffectiveTo", "HPP", "Harga", "IsActive"
  ]);
  var index = buildProductPricingIndex(pricing);
  var map = {};
  products.forEach(function(product) {
    if (!isCanonicalActive(product.IsActive)) return;
    var id = String(product.ID_Prod).trim();
    map[id] = {};
    ["Hot", "Cold"].forEach(function(type) {
      if (!index[id + "|" + type]) return;
      var price = resolveProductPrice(index, id, type, referenceDate || new Date(), true);
      map[id][type] = { hpp: Number(price.HPP) || 0, price: Number(price.Harga) || 0 };
    });
  });
  return map;
}

// Order-line copies carry business facts in tabsal. The recognized-sales
// projection remains responsible for recognition, reversals and period totals.
var CANONICAL_OPERATIONAL_SALE_SOURCE = "CANONICAL_ORDER_LINE";

function canonicalOperationalSaleRow_(line, date, timestamp, actor) {
  return ["SAL-ORDERLINE-" + line.OrderLineID, date, line.ProductID, line.Tipe,
    line.Qty, line.UnitHppSnapshot, line.SellingPriceSnapshot,
    CANONICAL_OPERATIONAL_SALE_SOURCE, true, timestamp, actor, "", "", line.OrderID, 2];
}

// One context cell per canonical order line. Only the first line of an order
// carries the order header (the reader rejects a second header for one
// OrderID). Date cells are tagged so they round-trip through JSON.
function canonicalSaleReadContext_(line, orderRow) {
  var context = { version: 1, ProductVariantID: line.ProductVariantID,
    RecipeVersionID: line.RecipeVersionID, LineTotal: line.LineTotal, LineHpp: line.LineHpp };
  if (orderRow) {
    var order = {};
    TRANSACTION_PRODUCTION_CONTRACT.ORDERS.HEADERS.forEach(function(field) {
      if (field !== "OrderID") order[field] = orderRow[field];
    });
    context.order = order;
  }
  return context;
}

function canonicalOperationalSaleRows_(lines, orderRow, date, timestamp, actor, schema) {
  return lines.map(function(line, index) {
    var row = canonicalOperationalSaleRow_(line, date, timestamp, actor);
    if (!schema || schema.context !== true) return row;
    return row.concat([canonicalReadContextJson_(
      canonicalSaleReadContext_(line, index === 0 ? orderRow : null))]);
  });
}

function inspectCanonicalOrderLineRows_(ss, expectedRows, missing, conflicts) {
  var schema = canonicalTransactionSchema_(ss.getSheetByName("tabsal"), "SALES");
  var rows = readCanonicalTable(ss, "tabsal", schema.headers);
  var byId = Object.create(null), present = false;
  rows.forEach(function(row) {
    var id = row.ID_Trx;
    if (!byId[id]) byId[id] = [];
    byId[id].push(row);
  });
  expectedRows.forEach(function(values) {
    if (values.length !== schema.headers.length) throw new Error("CANONICAL_SALE_SCHEMA_MISMATCH");
    var matches = byId[values[0]];
    if (!matches) { missing.push("CANONICAL_SALE_MISSING:" + values[0]); return; }
    present = true;
    if (matches.length !== 1 || !canonicalEntryRowMatches(
      schema.headers.map(function(header) { return matches[0][header]; }), values
    )) conflicts.push("CANONICAL_SALE_MISMATCH:" + values[0]);
  });
  return present;
}

// Explicit materialized layout. Current-width production and historical
// fixtures keep their established reader and writer contracts.
function hasCanonicalReadContext_(ss, name, baseHeaders, contextHeader) {
  var sheet = ss.getSheetByName(name);
  if (!sheet || typeof sheet.getLastColumn !== "function" ||
      sheet.getLastColumn() !== baseHeaders.length + 1) return false;
  var headers = sheet.getRange(1, 1, 1, baseHeaders.length + 1).getValues()[0];
  if (String(headers[baseHeaders.length]).trim() !== contextHeader) return false;
  requireCanonicalHeaders(sheet, baseHeaders.concat([contextHeader]));
  return true;
}

function canonicalReadContext_(cell) {
  var value = JSON.parse(cell, function(key, item) {
    if (item && typeof item === "object" && !Array.isArray(item) &&
        Object.keys(item).length === 1 && Number.isSafeInteger(item.dateMillis)) {
      return new Date(item.dateMillis);
    }
    return item;
  });
  if (!value || value.version !== 1) throw new Error("CANONICAL_READER_CONTEXT_VERSION");
  return value;
}

function canonicalReadFields_(target, context, headers) {
  headers.forEach(function(field) {
    if (!Object.prototype.hasOwnProperty.call(context, field)) throw new Error("CANONICAL_READER_CONTEXT_MISSING:" + field);
    target[field] = context[field];
  });
  return target;
}

function readCanonicalOrderFacts_(sales) {
  var orders = Object.create(null), lineIds = Object.create(null), lines = [], totals = Object.create(null);
  var orderFields = TRANSACTION_PRODUCTION_CONTRACT.ORDERS.HEADERS.filter(function(field) { return field !== "OrderID"; });
  sales.forEach(function(row) {
    if (row.Source !== CANONICAL_OPERATIONAL_SALE_SOURCE) return;
    var id = String(row.OrderID || ""), prefix = "SAL-ORDERLINE-";
    var storedID = String(row.ID_Trx || ""), lineID = storedID.slice(prefix.length);
    if (!id || storedID.indexOf(prefix) !== 0 || !lineID || lineIds[lineID]) throw new Error("CANONICAL_SALES_IDENTITY_CONFLICT");
    var context = canonicalReadContext_(row.SaleReadContext);
    var line = canonicalReadFields_({ OrderLineID: lineID, OrderID: id, ProductID: row.ID_Prod,
      Tipe: row.Tipe, Qty: row.Qty, SellingPriceSnapshot: row.HJ, UnitHppSnapshot: row.HPP },
      context, ["ProductVariantID", "RecipeVersionID", "LineTotal", "LineHpp"]);
    if (![line.Qty, line.SellingPriceSnapshot, line.UnitHppSnapshot, line.LineTotal, line.LineHpp].every(Number.isFinite) ||
        line.Qty <= 0 || line.LineTotal !== line.Qty * line.SellingPriceSnapshot ||
        Math.abs(line.LineHpp - line.Qty * line.UnitHppSnapshot) > 1e-8) {
      throw new Error("CANONICAL_SALES_AMOUNT_CONFLICT:" + lineID);
    }
    if (context.order) {
      if (orders[id]) throw new Error("CANONICAL_SALES_ORDER_DUPLICATE:" + id);
      orders[id] = canonicalReadFields_({ OrderID: id }, context.order, orderFields);
    }
    var money = totals[id] || (totals[id] = { amount: 0, hpp: 0 });
    money.amount += line.LineTotal;
    money.hpp += line.LineHpp;
    lines.push(line);
    lineIds[lineID] = true;
  });
  var orderIds = Object.keys(totals);
  orderIds.forEach(function(id) {
    if (!orders[id] || Math.abs(orders[id].OrderTotal - totals[id].amount) > 1e-8 ||
        Math.abs(orders[id].HppTotalSnapshot - totals[id].hpp) > 1e-8) throw new Error("CANONICAL_SALES_ORDER_CONFLICT:" + id);
  });
  sales.forEach(function(row) {
    if (row.OrderID && !orders[row.OrderID]) throw new Error("CANONICAL_SALES_ORDER_MISSING:" + row.OrderID);
  });
  return { Orders: orderIds.map(function(id) { return orders[id]; }), OrderLines: lines };
}

function buildCanonicalTransactionData(source) {
  var products = buildCanonicalMasterMap(source.products, "ID_Prod", "Products");
  var expenseItems = buildCanonicalMasterMap(source.expenseItems, "ID_Ops", "ExpenseItems");
  var records = [], lifecycleRecords = [];
  var quality = { sourceRows: source.sales.length + source.expenses.length,
    invalidDateRowIndexes: [], inactiveLedgerRows: 0, malformedRows: 0, unresolvedForeignKeys: 0,
    unresolvedProducts: [], unresolvedExpenseItems: [] };

  source.sales.forEach(function(row) {
    if (row.Source === CANONICAL_OPERATIONAL_SALE_SOURCE) return;
    var active = isCanonicalActive(row.IsActive);
    if (!active) quality.inactiveLedgerRows++;
    var date = canonicalDate(row.Tanggal);
    var id = String(row.ID_Prod || "").trim();
    var master = products[id];
    var qty = Number(row.Qty), hpp = Number(row.HPP), price = Number(row.HJ);
    if (!date) { quality.invalidDateRowIndexes.push("tabsal:" + row.sourceRowIndex); return; }
    if (!master) {
      quality.unresolvedForeignKeys++;
      quality.unresolvedProducts.push({ transactionId: String(row.ID_Trx || ""), productId: id,
        dateKey: canonicalDateKey(date), reason: "UNKNOWN_PRODUCT" });
      return;
    }
    if (!isFinite(qty) || !isFinite(hpp) || !isFinite(price)) { quality.malformedRows++; return; }
    var revenue = qty * price, cogs = qty * hpp;
    var dateKey = canonicalDateKey(date);
    var salesRecord = { id: String(row.ID_Trx || ""), timestamp: date, date: date, dateKey: dateKey,
      monthKey: dateKey.slice(0, 7),
      year: date.getFullYear(), month: date.getMonth() + 1,
      transactionType: "Sales", canonicalTransactionType: "Sales", type: String(row.Tipe || "").trim(),
      productId: id, product: String(master.Produk || "").trim(),
      productIsActive: isCanonicalActive(master.IsActive),
      revenueAccountCode: String(master.RevenueAccountCode || "").trim(),
      cogsAccountCode: String(master.COGSAccountCode || "").trim(),
      productCategory: String(master.Kategori || "").trim(), category: String(row.Tipe || "").trim(),
      kind: String(master.Kind || "").trim(), group: null, purchaseCategory: "",
      qty: qty, hpp: hpp, price: price, revenue: revenue, cogs: cogs,
      margin: revenue - cogs, amount: revenue, expense: 0, source: String(row.Source || "").trim(), isActive: active,
      sourceRowIndex: row.sourceRowIndex, sourceSheet: "tabsal",
      dataQualitySource: { quantity: row.Qty, purchaseAmount: null } };
    lifecycleRecords.push(salesRecord);
    if (active) records.push(salesRecord);
  });

  source.expenses.forEach(function(row) {
    if (row.Source === CANONICAL_PURCHASE_SOURCE) return;
    var active = isCanonicalActive(row.IsActive);
    if (!active) quality.inactiveLedgerRows++;
    var date = canonicalDate(row.Tanggal);
    var id = String(row.ID_Ops || "").trim();
    var master = expenseItems[id];
    var amount = Number(row.Nilai);
    if (!date) { quality.invalidDateRowIndexes.push("tabops:" + row.sourceRowIndex); return; }
    if (!master) {
      quality.unresolvedForeignKeys++;
      quality.unresolvedExpenseItems.push({ transactionId: String(row.ID_Trx || ""), expenseItemId: id,
        dateKey: canonicalDateKey(date), reason: "UNKNOWN_EXPENSE_ITEM" });
      return;
    }
    if (!isFinite(amount)) { quality.malformedRows++; return; }
    var dateKey = canonicalDateKey(date);
    var expenseRecord = { id: String(row.ID_Trx || ""), timestamp: date, date: date, dateKey: dateKey,
      monthKey: dateKey.slice(0, 7),
      year: date.getFullYear(), month: date.getMonth() + 1,
      transactionType: "Purchase", canonicalTransactionType: "Expense", type: "Expense",
      productId: null, product: "", productCategory: "", category: String(master.Kategori || "").trim(),
      kind: String(master.Kind || "").trim(), group: String(master.Group || "").trim(),
      purchaseCategory: String(master.Item || "").trim(), expenseId: id,
      expenseItemIsActive: isCanonicalActive(master.IsActive),
      expenseAccountCode: String(master.AccountCode || "").trim(),
      qty: 0, hpp: 0, price: 0, revenue: 0, cogs: 0, margin: -amount,
      amount: amount, expense: amount, source: String(row.Source || "").trim(), isActive: active,
      sourceRowIndex: row.sourceRowIndex, sourceSheet: "tabops",
      dataQualitySource: { quantity: null, purchaseAmount: row.Nilai } };
    lifecycleRecords.push(expenseRecord);
    if (active) records.push(expenseRecord);
  });
  records.sort(function(left, right) {
    return left.date.getTime() - right.date.getTime() || String(left.id).localeCompare(String(right.id));
  });
  lifecycleRecords.sort(function(left, right) {
    return left.date.getTime() - right.date.getTime() || String(left.id).localeCompare(String(right.id));
  });
  return { records: records, lifecycleRecords: lifecycleRecords, sourceQuality: quality };
}

function getCanonicalTransactionData(ss, performance) {
  function timedRead(key, name, required) {
    var startedAt = Date.now();
    var rows = readCanonicalTable(ss, name, required);
    if (performance) performance[key] = Date.now() - startedAt;
    return rows;
  }

  var source = {
    sales: (function() {
      var startedAt = Date.now();
      var salesDetail = {};
      var rows = readBoundedCanonicalTable(ss, "tabsal", ["ID_Trx", "Tanggal", "ID_Prod", "Tipe", "Qty", "HPP", "HJ", "Source", "IsActive"], 9, salesDetail);
      if (performance) performance["salesReadMs"] = Date.now() - startedAt;
      if (performance) performance["salesReadDetail"] = salesDetail;
      return rows;
    })(),
    expenses: (function() {
      var startedAt = Date.now();
      var rows = readBoundedCanonicalTable(ss, "tabops", ["ID_Trx", "Tanggal", "ID_Ops", "Nilai", "Source", "IsActive"], 6);
      if (performance) performance["expenseReadMs"] = Date.now() - startedAt;
      return rows;
    })(),
    products: (function() {
      var startedAt = Date.now();
      var rows = readBoundedCanonicalTable(ss, "Products", ["ID_Prod", "Produk", "Kategori", "Kind", "RevenueAccountCode", "COGSAccountCode", "IsActive"], 7);
      if (performance) performance["productReadMs"] = Date.now() - startedAt;
      return rows;
    })(),
    expenseItems: (function() {
      var startedAt = Date.now();
      var rows = readBoundedCanonicalTable(ss, "ExpenseItems", ["ID_Ops", "Item", "Kategori", "Kind", "Group", "AccountCode", "IsActive"], 7);
      if (performance) performance["expenseItemReadMs"] = Date.now() - startedAt;
      return rows;
    })(),
  };
  var normalizeStartedAt = Date.now();
  var canonicalData = buildCanonicalTransactionData(source);
  if (performance) performance.normalizeMs = Date.now() - normalizeStartedAt;
  return canonicalData;
}

var CANONICAL_ENTRY = Object.freeze({
  TIMEZONE: "Asia/Jakarta",
  SOURCE: "APP_ENTRY",
  USER: "SYSTEM_APP_ENTRY",
  SALES_HEADERS: Object.freeze(["ID_Trx", "Tanggal", "ID_Prod", "Tipe", "Qty", "HPP", "HJ",
    "Source", "IsActive", "CreatedAt", "CreatedBy", "UpdatedAt", "UpdatedBy"]),
  EXPENSE_HEADERS: Object.freeze(["ID_Trx", "Tanggal", "ID_Ops", "Nilai", "Source", "IsActive",
    "CreatedAt", "CreatedBy", "UpdatedAt", "UpdatedBy"]),
  LOG_HEADERS: Object.freeze(["ID_Log", "Timestamp", "Level", "Module", "Action", "RecordID", "User", "Message", "Metadata"])
});

var CANONICAL_OPERATIONAL_SALE_HEADERS = Object.freeze(
  CANONICAL_ENTRY.SALES_HEADERS.concat(["OrderID", "SchemaVersion"]));

var CANONICAL_PURCHASE_SOURCE = "CANONICAL_PURCHASE_EVENT";
var CANONICAL_PURCHASE_HEADERS = Object.freeze(
  CANONICAL_ENTRY.EXPENSE_HEADERS.concat(["TransactionType", "SchemaVersion"]));

// ---------------------------------------------------------------------------
// One authoritative transaction schema contract (F3). tabsal and tabops each
// recognize exactly three ordered layouts: the legacy prefix, the established
// operational width and the materialized canonical width that carries the
// read context in the trailing column. Every writer, reader, migration and
// recovery helper resolves the layout through this contract; anything else is
// unsupported and refuses before any business write.
// ---------------------------------------------------------------------------
var CANONICAL_READ_CONTEXT = Object.freeze({
  SALES: "SaleReadContext",
  PURCHASE: "PurchaseReadContext"
});

var CANONICAL_SALES_MATERIALIZED_HEADERS = Object.freeze(
  CANONICAL_OPERATIONAL_SALE_HEADERS.concat([CANONICAL_READ_CONTEXT.SALES]));

var CANONICAL_PURCHASE_MATERIALIZED_HEADERS = Object.freeze(
  CANONICAL_PURCHASE_HEADERS.concat([CANONICAL_READ_CONTEXT.PURCHASE]));

var CANONICAL_TRANSACTION_SCHEMA_CONTRACT = Object.freeze({
  SALES: Object.freeze([
    Object.freeze({ kind: "SALES", name: "SALES_LEGACY", context: false,
      headers: CANONICAL_ENTRY.SALES_HEADERS }),
    Object.freeze({ kind: "SALES", name: "SALES_OPERATIONAL", context: false,
      headers: CANONICAL_OPERATIONAL_SALE_HEADERS }),
    Object.freeze({ kind: "SALES", name: "SALES_MATERIALIZED", context: true,
      headers: CANONICAL_SALES_MATERIALIZED_HEADERS })
  ]),
  PURCHASE: Object.freeze([
    Object.freeze({ kind: "PURCHASE", name: "PURCHASE_LEGACY", context: false,
      headers: CANONICAL_ENTRY.EXPENSE_HEADERS }),
    Object.freeze({ kind: "PURCHASE", name: "PURCHASE_OPERATIONAL", context: false,
      headers: CANONICAL_PURCHASE_HEADERS }),
    Object.freeze({ kind: "PURCHASE", name: "PURCHASE_MATERIALIZED", context: true,
      headers: CANONICAL_PURCHASE_MATERIALIZED_HEADERS })
  ])
});

function canonicalTransactionSchemaUnsupported_() {
  return canonicalEntryError("WRITE_FAILED",
    "The canonical sheet schema does not match the verified contract.", null);
}

// Exact, ordered, duplicate-free match against the recognized contract. Width
// alone is never sufficient.
function canonicalTransactionSchema_(sheet, kind) {
  var candidates = CANONICAL_TRANSACTION_SCHEMA_CONTRACT[kind];
  if (!candidates || !sheet || typeof sheet.getLastColumn !== "function") {
    throw canonicalTransactionSchemaUnsupported_();
  }
  var width = sheet.getLastColumn();
  for (var index = 0; index < candidates.length; index++) {
    if (candidates[index].headers.length !== width) continue;
    var actual = sheet.getRange(1, 1, 1, width).getValues()[0].map(function(value) {
      return String(value).trim();
    });
    if (JSON.stringify(actual) === JSON.stringify(candidates[index].headers)) {
      return candidates[index];
    }
  }
  throw canonicalTransactionSchemaUnsupported_();
}

function canonicalTransactionSchemaOrNull_(sheet, kind) {
  try { return canonicalTransactionSchema_(sheet, kind); }
  catch (error) { return null; }
}

// Version-1 JSON text for the trailing context cell. Date values keep their
// instant through the tagged millisecond object the readers restore.
function canonicalReadContextJson_(context) {
  return JSON.stringify(context, function(key, value) {
    return this[key] instanceof Date ? { dateMillis: this[key].getTime() } : value;
  });
}

function canonicalEntryError(code, message, field) {
  var error = new Error(message);
  error.entryCode = code;
  error.entryField = field || null;
  return error;
}

function canonicalEntryFailure(error) {
  var failure = { success: false, error: {
    code: error && error.entryCode ? error.entryCode : "WRITE_FAILED",
    message: error && error.entryCode ? error.message : "Transaction could not be completed.",
    field: error && error.entryField ? error.entryField : null
  } };
  // Unresolved compensation residual must surface to the caller, never be implied clean.
  if (error && error.compensation) {
    failure.error.reconciliation = {
      status: error.compensation.status,
      originalMessage: error.compensation.originalMessage,
      recordId: error.compensation.recordId,
      sheetName: error.compensation.sheetName,
      businessResidual: error.compensation.businessResidual,
      auditResidual: error.compensation.auditResidual
    };
  }
  return failure;
}

function generateCanonicalEntryId(prefix, timestamp, uuidFactory, exists) {
  var datePart = Utilities.formatDate(timestamp, CANONICAL_ENTRY.TIMEZONE, "yyyyMMdd");
  for (var attempt = 0; attempt < 5; attempt++) {
    var token = String(uuidFactory()).replace(/[^A-Za-z0-9]/g, "").toUpperCase().slice(0, 12);
    var id = prefix + datePart + "-" + token;
    if (token.length === 12 && !exists(id)) return id;
  }
  throw canonicalEntryError("ID_COLLISION", "A unique transaction ID could not be allocated.", null);
}

function canonicalSheetHasId(sheet, id) {
  var rows = sheet.getLastRow() - 1;
  if (rows <= 0) return false;
  return sheet.getRange(2, 1, rows, 1).createTextFinder(id).matchEntireCell(true).findNext() !== null;
}

function requireCanonicalHeaders(sheet, expected) {
  if (!sheet) throw canonicalEntryError("WRITE_FAILED", "A required canonical sheet is missing.", null);
  if (sheet.getLastColumn() !== expected.length) {
    throw canonicalEntryError("WRITE_FAILED", "The canonical sheet schema does not match the verified contract.", null);
  }
  var actual = sheet.getRange(1, 1, 1, expected.length).getValues()[0].map(function(value) { return String(value).trim(); });
  if (JSON.stringify(actual) !== JSON.stringify(expected)) {
    throw canonicalEntryError("WRITE_FAILED", "The canonical sheet schema does not match the verified contract.", null);
  }
}

// Older local stores have the legacy prefix. Current stores carry the
// already-established two trailing fields. The materialized canonical stores
// add the read-context column. All three must match exactly; the recognized
// contract is returned so writers emit the matching row width.
function requireCanonicalTransactionHeaders_(sheet, legacyHeaders) {
  var kind = legacyHeaders === CANONICAL_ENTRY.SALES_HEADERS ? "SALES" : "PURCHASE";
  return canonicalTransactionSchema_(sheet, kind).headers;
}

// Row width for a direct canonical append: the legacy prefix is extended with
// the established trailing fields and, on the materialized contract, the read
// context. No row is ever truncated; an unpopulated context stays blank and
// only order/purchase writers supply it.
function canonicalEntryWriteValues_(schema, values) {
  var row = values.slice();
  var legacyWidth = schema.kind === "SALES"
    ? CANONICAL_ENTRY.SALES_HEADERS.length : CANONICAL_ENTRY.EXPENSE_HEADERS.length;
  if (row.length === legacyWidth &&
      (schema.name === "SALES_OPERATIONAL" || schema.name === "PURCHASE_OPERATIONAL")) {
    row = row.concat(schema.kind === "SALES" ? ["", 2] : ["EXPENSE", 2]);
  }
  if (schema.context === true && row.length === schema.headers.length - 1) row.push("");
  return row;
}

// Data-row coordinate of the next appended PurchaseEvents row, frozen into the
// canonical purchase context so historical correction plans can address the
// physical row. Read-only; never a write target for canonical readers.
function purchaseCanonicalSourceRowIndex_(ss) {
  var sheet = ss.getSheetByName("PurchaseEvents");
  var lastRow = sheet && typeof sheet.getLastRow === "function" ? sheet.getLastRow() : 0;
  if (!(lastRow >= 1)) throw canonicalEntryError("WRITE_FAILED",
    "The canonical purchase coordinate is unavailable.", null);
  return lastRow;
}

// Coordinate for one canonical purchase write: the existing physical row when
// the event is already stored (replay/recovery), otherwise the next append
// position. Derived from actual storage so an interrupted operation that is
// resumed after unrelated appends still records its true coordinate.
function purchaseCanonicalEventCoordinate_(ss, eventID) {
  var rows = readCanonicalTable(ss, "PurchaseEvents", PURCHASE_EVENT_POLICY.headers);
  for (var index = 0; index < rows.length; index++) {
    if (String(rows[index].EventID) === String(eventID)) return rows[index].sourceRowIndex;
  }
  return purchaseCanonicalSourceRowIndex_(ss);
}

function canonicalEntryRowMatches(actual, expected) {
  return expected.every(function(value, index) {
    if (value instanceof Date) {
      var date = canonicalDate(actual[index]);
      return date && date.getTime() === value.getTime();
    }
    if (typeof value === "number") return Number(actual[index]) === value;
    if (typeof value === "boolean") return isCanonicalActive(actual[index]) === value;
    return String(actual[index]) === String(value);
  });
}
