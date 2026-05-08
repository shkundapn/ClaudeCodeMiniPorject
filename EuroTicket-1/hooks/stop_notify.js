#!/usr/bin/env node
// Stop hook: log session end.
const { readCtx, logEvent } = require('./_lib');
logEvent('Stop', readCtx());
process.exit(0);
