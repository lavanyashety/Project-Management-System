// process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0';
require('dotenv').config();
const express = require('express');
const app = express();
const userCltr = require('./app/controllers/user-controller');
const orgCltr = require('./app/controllers/organization-controller');
const projectCltr = require('./app/controllers/project-controller');
const taskCltr = require('./app/controllers/task-controller');
const notificationCltr = require('./app/controllers/notification-controller');
const dashboardCltr = require('./app/controllers/dashboard-controller');
const port = process.env.PORT || 5050;
const authenticateUser = require('./app/middlewares/authenticate');
const authorizeUser = require('./app/middlewares/authorize');
const upload = require('./app/middlewares/upload');
const { uploadTaskCompletion } = require('./app/middlewares/upload');
const cors = require('cors');
const fs = require('fs');
const morgan = require('morgan');
const path = require('path');
app.use(cors());
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));
app.use(morgan('common', {
  stream: fs.createWriteStream(path.join(__dirname, 'access.log'), { flags: 'a' })
}));
const configureDB = require('./config/db');
const scheduleTaskEmails = require('./app/utils/taskScheduler');

configureDB();

// Initialize task email scheduler
const { manualTriggerScheduledEmails } = require('./app/utils/taskScheduler');
scheduleTaskEmails();

app.post('/api/users/register', userCltr.register);
app.post('/api/users/login', userCltr.login);
//to access account info first check if the user is logged 
//verify the token
app.get('/api/users/account', authenticateUser,userCltr.account);
app.put('/api/users/profile', authenticateUser, userCltr.updateProfile);
app.post('/api/users/avatar', authenticateUser, upload.single('avatar'), userCltr.uploadAvatar);
// all
// Correct: authorizeUser returns the middleware, which is then passed to app.get
app.get('/api/users/all', authenticateUser, authorizeUser(['admin', 'moderate']), userCltr.list);
app.delete('/api/users/:id', authenticateUser, authorizeUser(['admin']),userCltr.remove);
app.put('/api/users/:id', authenticateUser, authorizeUser(['admin']), userCltr.updateUser);

//routes for organization
app.get('/api/organization/my',authenticateUser,authorizeUser(['manager']),orgCltr.getMyOrg);

app.post('/api/organization/add-member',authenticateUser,authorizeUser(['manager']),orgCltr.addMember);

app.delete('/api/organization/:id', authenticateUser, authorizeUser(['admin']), orgCltr.deleteOrganization);

app.put('/api/organization/:id', authenticateUser, authorizeUser(['admin']), orgCltr.updateOrganization);

//routes members
app.put('/api/organization/member/:id', authenticateUser, authorizeUser(['manager']), orgCltr.editMember);
app.delete('/api/organization/member/:id', authenticateUser, authorizeUser(['manager']), orgCltr.deleteMember);
app.get('/api/organization/members', authenticateUser, authorizeUser(['manager']), orgCltr.searchMembers);

//routes for project
app.post('/api/projects', authenticateUser, projectCltr.create);
app.get('/api/projects/all', authenticateUser, authorizeUser(['admin']), projectCltr.listAll);
app.get('/api/projects', authenticateUser, projectCltr.list);
app.put('/api/projects/:id', authenticateUser, authorizeUser(['admin', 'manager']), projectCltr.update);
app.delete('/api/projects/:id', authenticateUser, authorizeUser(['admin', 'manager']), projectCltr.remove);

//routes for tasks
app.post('/api/tasks', authenticateUser, authorizeUser(['manager']), taskCltr.createTask);
app.put('/api/tasks/:id', authenticateUser, authorizeUser(['manager']), taskCltr.updateTask);
app.delete('/api/tasks/:id', authenticateUser, authorizeUser(['manager']), taskCltr.deleteTask);
app.get('/api/tasks/project/:id', authenticateUser, taskCltr.getByProject);
app.get('/api/tasks/my-tasks', authenticateUser, authorizeUser(['member', 'manager']), taskCltr.getMyTasks);
app.put('/api/tasks/:id/status', authenticateUser, authorizeUser(['member']), taskCltr.updateMyTaskStatus);
app.post('/api/tasks/:id/completion', authenticateUser, authorizeUser(['member']), uploadTaskCompletion.single('completionFile'), taskCltr.submitTaskCompletion);
app.post('/api/tasks/:id/comments', authenticateUser, authorizeUser(['member', 'manager', 'admin']), taskCltr.addTaskComment);
app.get('/api/tasks/notifications', authenticateUser, authorizeUser(['manager', 'admin']), taskCltr.getTaskNotifications);

//routes for notifications
app.get('/api/notifications', authenticateUser, notificationCltr.getNotifications);
app.get('/api/notifications/all', authenticateUser, notificationCltr.getAllNotifications);
app.get('/api/notifications/unread-count', authenticateUser, notificationCltr.getUnreadCount);
app.put('/api/notifications/:id/read', authenticateUser, notificationCltr.markAsRead);
app.put('/api/notifications/mark-all-read', authenticateUser, notificationCltr.markAllAsRead);
app.delete('/api/notifications/:id', authenticateUser, notificationCltr.deleteNotification);

//routes for stats
app.get('/api/dashboard/stats', authenticateUser, dashboardCltr.getStats);
app.get(
  '/api/dashboard/admin',
  authenticateUser,
  authorizeUser(['admin']),
  dashboardCltr.getAdminOverview
);
app.get(
  '/api/dashboard/admin/system-analysis',
  authenticateUser,
  authorizeUser(['admin']),
  dashboardCltr.getAdminSystemAnalysis
);
//routes for analytics
app.get('/api/tasks/analytics',authenticateUser,taskCltr.taskAnalytics);

//routes for member getting the tasks
app.get('/tasks/my-tasks', authenticateUser, taskCltr.getMyTasks);

// Manually trigger scheduled emails (for debugging)
app.get('/api/test/send-emails', async (req, res) => {
  try {
    await manualTriggerScheduledEmails();
    res.json({ message: 'Email sending triggered. Check console logs.' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.listen(port, (req, res) =>{
    console.log(`server running on the port ${port}`);
});
