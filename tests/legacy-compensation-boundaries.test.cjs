const fs = require('node:fs'), vm = require('node:vm');
const assert = require('node:assert/strict'), test = require('node:test');
// Real legacy writer and real failure envelope; only in-memory sheet transport is injected.
for (const fault of ['business-flush', 'audit-flush', 'audit-delete', 'business-delete', 'none']) {
  test('legacy compensation boundary: ' + fault, () => {
    const b = {}; vm.createContext(b);
    vm.runInContext(fs.readFileSync('20.Data.Source.js', 'utf8'), b);
    vm.runInContext(fs.readFileSync('21.Transaction.Entry.js', 'utf8'), b);
    b.requireCanonicalHeaders = () => {};
    // Forward-work schema gate resolves headers from the live sheet; this isolated transport has
    // no verified canonical schema, so it is stubbed like requireCanonicalHeaders above. The test
    // target remains the compensation boundary, not schema recognition.
    b.requireCanonicalTransactionHeaders_ = (sheet, headers) => headers || [];
    b.canonicalEntryRowMatches = (a, c) => JSON.stringify(a) === JSON.stringify(c);
    const rows = { Business: [], Logs: [] };
    function sheet(name) { return {
      getLastRow: () => rows[name].length,
      getRange: row => ({
        setValues(values) { rows[name][row - 1] = values[0]; },
        getValues: () => [rows[name][row - 1]],
        getValue: () => (rows[name][row - 1] || [])[0]
      }),
      deleteRow(row) {
        if (fault === (name === 'Logs' ? 'audit-delete' : 'business-delete')) throw Error('ROLLBACK_FAILED');
        rows[name].splice(row - 1, 1);
      }
    }; }
    let flushes = 0;
    const run = () => b.persistCanonicalEntry_({ getSheetByName: sheet },
      { sheetName: 'Business', headers: [], values: ['id'], id: 'id', timestamp: 'fixture', action: 'CREATE' },
      { uuid: () => 'fixture', flush() {
        flushes++;
        if (fault === 'business-flush' && flushes === 1 || fault !== 'none' && fault !== 'business-flush' && flushes === 2)
          throw Error('WRITE_INTERRUPTED');
      } });
    let thrown = null;
    if (fault === 'none') run(); else {
      try { run(); } catch (error) { thrown = error; }
      assert.ok(thrown, 'failed write must throw');
      // The original failure is preserved; compensation never renames it.
      assert.equal(thrown.message, 'WRITE_INTERRUPTED');
      assert.ok(thrown.compensation, 'compensation evidence must be attached');
      assert.equal(thrown.compensation.originalMessage, 'WRITE_INTERRUPTED');
    }
    // Cleanup steps are independent: a blocked audit delete must not skip business cleanup.
    const expected = { 'business-flush': [0, 0], 'audit-flush': [0, 0], 'audit-delete': [0, 1], 'business-delete': [1, 0], none: [1, 1] };
    assert.deepEqual([rows.Business.length, rows.Logs.length], expected[fault]);
    const residual = [fault === 'audit-delete', fault === 'business-delete'];
    if (fault !== 'none') {
      // Fail-closed: an unresolved residual surface is reported, never implied clean.
      assert.equal(thrown.compensation.status, residual.some(Boolean) ? 'RECOVERY_REQUIRED' : 'ROLLED_BACK');
      assert.equal(thrown.compensation.businessResidual, rows.Business.length > 0);
      assert.equal(thrown.compensation.auditResidual, rows.Logs.length > 0);
      if (thrown.compensation.status === 'RECOVERY_REQUIRED') {
        assert.equal(thrown.compensation.recordId, 'id');
        assert.equal(thrown.compensation.sheetName, 'Business');
        assert.ok(thrown.compensation.businessRowNumber !== null || thrown.compensation.auditRowNumber !== null);
        const envelope = b.canonicalEntryFailure(thrown);
        assert.equal(envelope.success, false);
        assert.equal(envelope.error.reconciliation.status, 'RECOVERY_REQUIRED');
        assert.equal(envelope.error.reconciliation.originalMessage, 'WRITE_INTERRUPTED');
      } else {
        const envelope = b.canonicalEntryFailure(thrown);
        assert.equal(envelope.error.reconciliation.status, 'ROLLED_BACK');
      }
    }
    // Rolled-back rows leave no durable request identity behind in the legacy path.
    assert.equal(Object.hasOwn(rows, 'TransactionOperations'), false);
  });
}
