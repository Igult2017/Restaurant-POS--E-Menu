#!/usr/bin/env node

// cluster-server.cjs
const cluster = require('cluster');
const os = require('os');
const { spawn } = require('child_process');

const numCPUs = os.cpus().length;

if (cluster.isPrimary) {
  console.log(\Master \ is running\);

  // Fork workers
  for (let i = 0; i < numCPUs; i++) {
    cluster.fork();
  }

  cluster.on('exit', (worker, code, signal) => {
    console.log(\Worker \ died\);
    cluster.fork();
  };
} else {
  // Workers can share any TCP connection
  require('./server.js');
}
