const { existsSync } = require('fs')
const { execSync } = require('child_process')

if (!existsSync('node_modules/.package-lock.json')) {
  console.log('First run: installing dependencies, tunggu sebentar...')
  execSync('npm install', { stdio: 'inherit' })
}