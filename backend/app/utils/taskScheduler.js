const cron = require('node-cron');
const Task = require('../models/tasks-model');
const User = require('../models/user-model');
const { sendDailyTaskDigest } = require('./mailer');
const scheduleTaskEmails = () => {
  console.log('📧 Initializing task email scheduler...');
  
  cron.schedule('0 8 * * *', async () => {
    console.log('🚀 Running scheduled task email job at:', new Date().toISOString());
    try {
      
      const members = await User.find({ role: 'member' });
      console.log(`📬 Found ${members.length} members to send emails to`);

      for (const member of members) {
        try {
          // Get all tasks assigned to this member
          const tasks = await Task.find({
            assignedTo: member._id,
            status: { $in: ['todo', 'in-progress'] } // Get pending tasks
          })
            .populate('projectId', 'name')
            .sort({ deadline: 1 }); // Sort by deadline

          // Only send email if member has tasks
          if (tasks.length > 0) {
            console.log(`✉️  Sending email to ${member.email} with ${tasks.length} tasks`);
            await sendDailyTaskDigest(member.email, member.username, tasks);
          } else {
            console.log(`⏭️  ${member.email} has no pending tasks, skipping email`);
          }
        } catch (err) {
          console.error(`Error processing tasks for member ${member._id}:`, err.message);
        }
      }

      console.log('✅ Task email job completed successfully');
    } catch (err) {
      console.error('❌ Error in scheduled task email job:', err.message);
    }
  });

  console.log('✅ Task email scheduler initialized - Daily emails scheduled at 8:00 AM');
};

// For testing: Manual trigger endpoint
const manualTriggerScheduledEmails = async () => {
  console.log('🧪 Manual trigger: Running scheduled task email job...');
  try {
    const members = await User.find({ role: 'member' });
    console.log(`📬 Found ${members.length} members`);

    for (const member of members) {
      const tasks = await Task.find({
        assignedTo: member._id,
        status: { $in: ['todo', 'in-progress'] }
      }).populate('projectId', 'name').sort({ deadline: 1 });

      if (tasks.length > 0) {
        console.log(`✉️  Sending to ${member.email} with ${tasks.length} tasks`);
        await sendDailyTaskDigest(member.email, member.username, tasks);
      }
    }
    console.log('✅ Manual trigger completed');
  } catch (err) {
    console.error('❌ Error:', err.message);
  }
};

module.exports = scheduleTaskEmails;
module.exports.manualTriggerScheduledEmails = manualTriggerScheduledEmails;

module.exports = scheduleTaskEmails;
