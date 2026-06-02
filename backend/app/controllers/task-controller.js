const Task = require('../models/tasks-model');
const User = require('../models/user-model');
const Notification = require('../models/notification-model');
const sendTaskMail = require('../utils/mailer');

const taskCltr = {};
taskCltr.createTask = async (req, res) => {
  try {
    const user = await User.findById(req.userId);
    if (!user) {
      return res.status(401).json({ error: 'User not found' });
    }
    const payload = {...req.body,createdBy: req.userId,organizationId: user.organizationId};
    const task = await Task.create(payload);
    if (task.assignedTo) {
      const member = await User.findById(task.assignedTo);
      if (member && member.email) {
        try {
          await sendTaskMail(member.email, task);
        } catch (mailErr) {
          console.error('task mail failed', mailErr);
        }
      }
      // Create notification for assigned member
      try {
        await Notification.create({
          message: `You have been assigned a new task: "${task.title}"`,
          recipient: task.assignedTo,
          refId: task._id,
          refType: 'task',
          isRead: false
        });
      } catch (notifErr) {
        console.error('notification creation failed', notifErr);
      }
    }
    res.status(201).json(task);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Unable to create task' });
  }
};
taskCltr.getByProject = async (req, res) => {
  try {
    const tasks = await Task.find({ projectId: req.params.id })
      .populate('assignedTo', 'username email');

    res.json(tasks);
  } catch (err) {
    res.status(500).json({ error: 'Unable to fetch tasks' });
  }
};
taskCltr.getMyTasks = async (req, res) => {
  try {
    const tasks = await Task.find({ assignedTo: req.userId })
      .populate('projectId', 'name')
      .populate('assignedTo', 'username email');
    res.json(tasks);
  } catch (err) {
    res.status(500).json({ error: 'Unable to fetch my tasks' });
  }
};
taskCltr.updateMyTaskStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const existing = await Task.findById(req.params.id);
    if (!existing) {
      return res.status(404).json({ error: 'Task not found' });
    }
    if (!existing.assignedTo || String(existing.assignedTo) !== String(req.userId)) {
      return res.status(403).json({ error: 'Not allowed to update this task' });
    }
    const author = await User.findById(req.userId);
    const updated = await Task.findByIdAndUpdate(
      req.params.id,
      {
        $set: { status },
        $push: {
          activity: {
            type: 'status',
            status,
            authorId: req.userId,
            authorName: author?.username || author?.email || 'Member'
          }
        }
      },
      { returnDocument: 'after', runValidators: true }
    ).populate('projectId', 'title');
    
    // Create notification for manager
    try {
      const projectCreatedBy = await Task.findById(req.params.id).populate('createdBy', '_id');
      if (projectCreatedBy?.createdBy) {
        await Notification.create({
          message: `${author?.username || 'Member'} updated task "${existing.title}" status to ${status}`,
          recipient: projectCreatedBy.createdBy._id,
          refId: req.params.id,
          refType: 'task',
          isRead: false
        });
      }
    } catch (notifErr) {
      console.error('notification creation failed', notifErr);
    }
    
    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: 'Unable to update task status' });
  }
};
taskCltr.submitTaskCompletion = async (req, res) => {
  try {
    const existing = await Task.findById(req.params.id);
    if (!existing) {
      return res.status(404).json({ error: 'Task not found' });
    }
    if (!existing.assignedTo || String(existing.assignedTo) !== String(req.userId)) {
      return res.status(403).json({ error: 'Not allowed to submit completion for this task' });
    }
    if (!req.file || !req.file.path) {
      return res.status(400).json({ error: 'Completion file is required' });
    }

    const author = await User.findById(req.userId);
    const rawFilePath = req.file.path || '';
    const fileUrl = rawFilePath.startsWith('http')
      ? rawFilePath
      : `${req.protocol}://${req.get('host')}/uploads/task-completions/${req.file.filename}`;

    const updated = await Task.findByIdAndUpdate(
      req.params.id,
      {
        $set: {
          status: 'done',
          completionSubmission: {
            fileUrl,
            fileName: req.file.originalname || req.file.filename || 'completion-file',
            fileType: req.file.mimetype || '',
            submittedBy: req.userId,
            submittedAt: new Date()
          }
        },
        $push: {
          activity: {
            type: 'status',
            status: 'done',
            text: 'Task completion file uploaded',
            authorId: req.userId,
            authorName: author?.username || author?.email || 'Member'
          }
        }
      },
      { returnDocument: 'after', runValidators: true }
    ).populate('projectId', 'title');

    try {
      const recipientSet = new Set();
      if (existing.createdBy) {
        recipientSet.add(String(existing.createdBy));
      }
      const managers = await User.find(
        { organizationId: existing.organizationId, role: 'manager' },
        '_id'
      );
      managers.forEach((manager) => recipientSet.add(String(manager._id)));

      const recipients = [...recipientSet].filter(
        (id) => id && id !== String(req.userId)
      );

      if (recipients.length > 0) {
        await Notification.insertMany(
          recipients.map((recipientId) => ({
            message: `${author?.username || 'Member'} completed task "${existing.title}" and uploaded a file`,
            recipient: recipientId,
            refId: req.params.id,
            refType: 'task',
            isRead: false
          }))
        );
      }
    } catch (notifErr) {
      console.error('notification creation failed for completion upload', notifErr);
    }

    res.json(updated);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Unable to submit task completion' });
  }
};
taskCltr.addTaskComment = async (req, res) => {
  try {
    const text = (req.body.text || '').trim();
    if (!text) {
      return res.status(400).json({ error: 'Comment text is required' });
    }
    const task = await Task.findById(req.params.id);
    if (!task) {
      return res.status(404).json({ error: 'Task not found' });
    }
    if (req.role === 'member' && String(task.assignedTo) !== String(req.userId)) {
      return res.status(403).json({ error: 'Not allowed to comment on this task' });
    }
    const author = await User.findById(req.userId);
    task.comments.push({
      text,
      authorId: req.userId,
      authorName: author?.username || author?.email || 'Member'
    });
    task.activity.push({
      type: 'comment',
      text,
      authorId: req.userId,
      authorName: author?.username || author?.email || 'Member'
    });
    const updated = await task.save();
    
    // Create notification for task creator/manager
    try {
      if (String(task.createdBy) !== String(req.userId)) {
        await Notification.create({
          message: `${author?.username || 'Member'} commented on task "${task.title}": "${text.substring(0, 50)}${text.length > 50 ? '...' : ''}"`,
          recipient: task.createdBy,
          refId: task._id,
          refType: 'task',
          isRead: false
        });
      }
      // Notify assigned member if comment is from someone else
      if (task.assignedTo && String(task.assignedTo) !== String(req.userId)) {
        await Notification.create({
          message: `${author?.username || 'Manager'} commented on task "${task.title}": "${text.substring(0, 50)}${text.length > 50 ? '...' : ''}"`,
          recipient: task.assignedTo,
          refId: task._id,
          refType: 'task',
          isRead: false
        });
      }
    } catch (notifErr) {
      console.error('notification creation failed', notifErr);
    }
    
    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: 'Unable to add comment' });
  }
};
taskCltr.getTaskNotifications = async (req, res) => {
  try {
    const user = await User.findById(req.userId);
    if (!user) {
      return res.status(401).json({ error: 'User not found' });
    }
    const tasks = await Task.find(
      { organizationId: user.organizationId },
      'title projectId activity'
    ).populate('projectId', 'name');
    const items = [];
    tasks.forEach((t) => {
      (t.activity || []).forEach((a) => {
        items.push({
          taskId: t._id,
          taskTitle: t.title,
          projectName: t.projectId?.name,
          type: a.type,
          text: a.text,
          status: a.status,
          authorName: a.authorName,
          createdAt: a.createdAt
        });
      });
    });
    items.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    res.json(items.slice(0, 20));
  } catch (err) {
    res.status(500).json({ error: 'Unable to load notifications' });
  }
};
taskCltr.updateTask = async (req, res) => {
  try {
    const existing = await Task.findById(req.params.id);
    if (!existing) {
      return res.status(404).json({ error: 'Task not found' });
    }
    const updated = await Task.findByIdAndUpdate(
      req.params.id,
      req.body,
      { returnDocument: 'after', runValidators: true }
    ).populate('assignedTo', 'username email');
    if (
      updated &&
      updated.assignedTo &&
      (!existing.assignedTo || String(existing.assignedTo) !== String(updated.assignedTo))
    ) {
      const member = await User.findById(updated.assignedTo);
      if (member && member.email) {
        try {
          await sendTaskMail(member.email, updated);
        } catch (mailErr) {
          console.error('task mail failed', mailErr);
        }
      }
    }
    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: 'Unable to update task' });
  }
};
taskCltr.deleteTask = async (req, res) => {
  try {
    const removed = await Task.findByIdAndDelete(req.params.id);
    if (!removed) {
      return res.status(404).json({ error: 'Task not found' });
    }
    res.json({ message: 'Task deleted' });
  } catch (err) {
    res.status(500).json({ error: 'Unable to delete task' });
  }
};
taskCltr.taskAnalytics = async (req, res) => {
  try {
    const user = await User.findById(req.userId);
    if (!user) {
      return res.status(401).json({ error: 'User not found' });
    }

    const orgId = user.organizationId;

    const data = await Task.aggregate([
      { $match: { organizationId: orgId } },
      { $group: { _id: "$status", count: { $sum: 1 } } }
    ]);

    res.json(data);
  } catch (err) {
    res.status(500).json({ error: 'Failed to load task analytics' });
  }
};
taskCltr.getMyTasks = async (req, res) => {
  try {
    const tasks = await Task.find({ assignedTo: req.userId })
      .populate('projectId', 'title')
      .sort({ deadline: 1 });

    res.json(tasks);
  } catch {
    res.status(500).json({ error: 'Failed to load my tasks' });
  }
};

module.exports = taskCltr;
