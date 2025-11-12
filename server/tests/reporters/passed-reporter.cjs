class PassedReporter {
  onRunComplete(_contexts, results) {
    const failed = results.numFailedTests + results.numRuntimeErrorTestSuites + results.numFailedTestSuites
    if (failed === 0) {
      console.log('test case passed')
    } else {
      console.log('test case failed')
    }
  }
}

module.exports = PassedReporter
