import { createApp } from './app.js'

import { port } from './config/server.js'
createApp().listen(port, '127.0.0.1', error => {
  if (error) {
    console.error('Server startup failed:', error.code)
    process.exitCode = 1
    return
  }
  console.log('CipherPulse http://127.0.0.1:' + port)
})
