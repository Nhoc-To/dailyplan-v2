import { runOccurrencesSuite } from './suites/occurrencesSuite.js';
import { runGridTasksSuite } from './suites/gridTasksSuite.js';
import { runReportActionsSuite } from './suites/reportActionsSuite.js';
import { runDatabaseSuite } from './suites/databaseSuite.js';
import { getTestSummary, resetTestCounters } from './testHarness.js';
import { runDateUtilsSuite } from './suites/dateUtilsSuite.js';
import { runScheduleSyncSuite } from './suites/scheduleSyncSuite.js';
import { runGanttAndRecurringSuite } from './suites/ganttAndRecurringSuite.js';
import { runGridAndSecuritySuite } from './suites/gridAndSecuritySuite.js';
import { runYearlyGoalsSuite } from './suites/yearlyGoalsSuite.js';
import { runStage1RegressionSuite } from './suites/stage1RegressionSuite.js';
import { runAnalyticsAndAdvisorSuite } from './suites/analyticsAndAdvisorSuite.js';
import { runExportsXlsxIcsSuite } from './suites/exportsXlsxIcsSuite.js';
import { runPdfAndBackupSuite } from './suites/pdfAndBackupSuite.js';
import { runThemePresetsSuite } from './suites/themePresetsSuite.js';
import { runLmsAndCopySuite } from './suites/lmsAndCopySuite.js';
import { runScheduleOverridesSuite } from './suites/scheduleOverridesSuite.js';
import { runLinkagesAndHistorySuite } from './suites/linkagesAndHistorySuite.js';
import { runNotificationsSuite } from './suites/notificationsSuite.js';

async function runTests() {
  resetTestCounters();
  console.log('====================================================');
  console.log('🚀 DAILYPLAN V2 - AUTOMATED TEST SUITE RUNNER');
  console.log('====================================================\n');

  await runDatabaseSuite();
  await runReportActionsSuite();
  await runGridTasksSuite();
  await runDateUtilsSuite();
  await runScheduleSyncSuite();
  await runGanttAndRecurringSuite();
  await runGridAndSecuritySuite();
  await runYearlyGoalsSuite();
  await runStage1RegressionSuite();
  await runAnalyticsAndAdvisorSuite();
  await runExportsXlsxIcsSuite();
  await runPdfAndBackupSuite();
  await runThemePresetsSuite();
  await runLmsAndCopySuite();
  await runScheduleOverridesSuite();
  await runOccurrencesSuite();
  await runLinkagesAndHistorySuite();
  await runNotificationsSuite();

  const { passed, total } = getTestSummary();
  console.log('\n====================================================');
  if (passed === total) {
    console.log(`🎉 ALL ${passed}/${total} TESTS PASSED SUCCESSFULLY (100%)!`);
  } else {
    console.error(`💥 ${total - passed} TEST(S) FAILED! (${passed}/${total} passed)`);
    process.exit(1);
  }
  console.log('====================================================\n');
}

runTests();
