const cron = require('node-cron');

// 1. Run once a year (Jan 1st, 00:00 UTC)
// cron.schedule(
//   '0 0 1 1 *',
//   async () => {
//     console.log('Running yearly task: Checking and adding next year...');
//     try {
//       await YearService.addNextYear();
//     } catch (error) {
//       console.error('Cron job error:', error);
//     }
//   },
//   {
//     scheduled: true,
//     timezone: 'UTC',
//   },
// );