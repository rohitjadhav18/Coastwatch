// scheduler.js
const cron = require('node-cron');
// ✨ FIX: Correct path to look inside the 'src' folder
const { generateHotspots } = require('./src/services/hotspotService');

function startScheduler() {
  // Schedule the job to run at the top of every hour
  cron.schedule('0 * * * *', () => {
    console.log('Running scheduled job: Hotspot Generation');
    generateHotspots();
  });

  console.log('✅ Cron scheduler started.');
}

module.exports = { startScheduler };