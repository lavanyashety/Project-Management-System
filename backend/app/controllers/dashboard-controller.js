const Project = require('../models/project-model');
const Task = require('../models/tasks-model');
const Organization = require('../models/organization-model');
const User = require('../models/user-model');

exports.getStats = async (req, res) => {
  try {
    const user = await User.findById(req.userId);
    if (!user || !user.organizationId) {
      return res.status(400).json({ error: 'Organization not found for user' });
    }

    const orgId = user.organizationId;
    const now = new Date();
    const in3Days = new Date(now);
    in3Days.setDate(in3Days.getDate() + 3);
    const in7Days = new Date(now);
    in7Days.setDate(in7Days.getDate() + 7);

    const totalProjects = await Project.countDocuments({ organizationId: orgId });
    const org = await Organization.findById(orgId);

    const openTasks = await Task.countDocuments({
      organizationId: orgId,
      status: { $ne: 'done' }
    });

    const completedTasks = await Task.countDocuments({
      organizationId: orgId,
      status: 'done'
    });

    const [riskBreakdownAgg] = await Task.aggregate([
      {
        $match: {
          organizationId: orgId,
          status: { $ne: 'done' },
          deadline: { $type: 'date' }
        }
      },
      {
        $group: {
          _id: null,
          overdue: {
            $sum: { $cond: [{ $lt: ['$deadline', now] }, 1, 0] }
          },
          dueSoon: {
            $sum: {
              $cond: [
                {
                  $and: [
                    { $gte: ['$deadline', now] },
                    { $lte: ['$deadline', in3Days] }
                  ]
                },
                1,
                0
              ]
            }
          },
          highPriority: {
            $sum: {
              $cond: [
                {
                  $and: [
                    { $eq: ['$priority', 'high'] },
                    { $gt: ['$deadline', in3Days] },
                    { $lte: ['$deadline', in7Days] }
                  ]
                },
                1,
                0
              ]
            }
          }
        }
      }
    ]);

    const riskBreakdown = {
      overdue: riskBreakdownAgg?.overdue || 0,
      dueSoon: riskBreakdownAgg?.dueSoon || 0,
      highPriority: riskBreakdownAgg?.highPriority || 0
    };

    const tasksAtRisk =
      riskBreakdown.overdue +
      riskBreakdown.dueSoon +
      riskBreakdown.highPriority;

    const members = await User.find({organizationId: orgId, role: 'member' }).select('_id username email');

    const perfAgg = await Task.aggregate([
      {
        $match: {
          organizationId: orgId,
          status: 'done',
          assignedTo: { $ne: null }
        }
      },
      {
        $project: {
          assignedTo: 1,
          deadline: 1,
          updatedAt: 1,
          hasDeadline: { $gt: ['$deadline', null] },
          onTime: {
            $cond: [
              {
                $and: [
                  { $gt: ['$deadline', null] },
                  { $lte: ['$updatedAt', '$deadline'] }
                ]
              },
              1,
              0
            ]
          }
        }
      },
      {
        $group: {
          _id: '$assignedTo',
          completedTotal: {
            $sum: { $cond: [{ $eq: ['$hasDeadline', true] }, 1, 0] }
          },
          completedOnTime: { $sum: '$onTime' }
        }
      }
    ]);

    const perfMap = new Map();
    perfAgg.forEach((row) => {
      perfMap.set(String(row._id), {
        completedTotal: row.completedTotal || 0,
        completedOnTime: row.completedOnTime || 0
      });
    });

    const teamPerformance = members.map((member) => {
      const stats = perfMap.get(String(member._id)) || {
        completedTotal: 0,
        completedOnTime: 0
      };
      const onTimeRate = stats.completedTotal
        ? Math.round((stats.completedOnTime / stats.completedTotal) * 100)
        : 0;
      return {
        memberId: member._id,
        username: member.username,
        email: member.email,
        completedTotal: stats.completedTotal,
        completedOnTime: stats.completedOnTime,
        onTimeRate
      };
    });

    const riskTasksAgg = await Task.aggregate([
      {
        $match: {
          organizationId: orgId,
          status: { $ne: 'done' },
          deadline: { $type: 'date' }
        }
      },
      {
        $addFields: {
          bucket: {
            $switch: {
              branches: [
                { case: { $lt: ['$deadline', now] }, then: 'overdue' },
                {
                  case: {
                    $and: [
                      { $gte: ['$deadline', now] },
                      { $lte: ['$deadline', in3Days] }
                    ]
                  },
                  then: 'dueSoon'
                },
                {
                  case: {
                    $and: [
                      { $eq: ['$priority', 'high'] },
                      { $gt: ['$deadline', in3Days] },
                      { $lte: ['$deadline', in7Days] }
                    ]
                  },
                  then: 'highPriority'
                }
              ],
              default: null
            }
          }
        }
      },
      { $match: { bucket: { $ne: null } } },
      {
        $group: {
          _id: { bucket: '$bucket', taskId: '$_id', projectId: '$projectId' },
          title: { $first: '$title' },
          deadline: { $first: '$deadline' },
          priority: { $first: '$priority' }
        }
      },
      {
        $lookup: {
          from: 'projects',
          localField: '_id.projectId',
          foreignField: '_id',
          as: 'project'
        }
      },
      { $unwind: { path: '$project', preserveNullAndEmptyArrays: true } },
      {
        $group: {
          _id: '$_id.bucket',
          tasks: {
            $push: {
              taskId: '$_id.taskId',
              title: '$title',
              projectId: '$_id.projectId',
              projectName: '$project.name',
              deadline: '$deadline',
              priority: '$priority'
            }
          }
        }
      }
    ]);

    const riskTasks = { overdue: [], dueSoon: [], highPriority: [] };
    riskTasksAgg.forEach((bucket) => {
      riskTasks[bucket._id] = bucket.tasks;
    });

    res.json({
  totalProjects,
      totalMembers: org?.members?.length || 0,
      openTasks,
      completedTasks,
      tasksAtRisk,
      riskBreakdown,
      riskTasks,
      teamPerformance
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed to load dashboard stats' });
  }
};

/** System-wide summary for admin users (no organization required). */
exports.getAdminOverview = async (req, res) => {
  try {
    const now = new Date();

    const [
      organizationCount,
      managerCount,
      memberCount,
      projectCount,
      openTasks,
      overdueTasks,
      orgs,
      statusAgg,
      recentManagers
    ] = await Promise.all([
      Organization.countDocuments(),
      User.countDocuments({ role: 'manager' }),
      User.countDocuments({ role: 'member' }),
      Project.countDocuments(),
      Task.countDocuments({ status: { $ne: 'done' } }),
      Task.countDocuments({
        status: { $ne: 'done' },
        deadline: { $lt: now, $type: 'date' }
      }),
      Organization.find()
        .populate('managerId', 'username email')
        .sort({ updatedAt: -1 })
        .lean(),
      Task.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
      User.find({ role: 'manager' })
        .select('username createdAt')
        .sort({ createdAt: -1 })
        .limit(10)
        .lean()
    ]);

    const projectAgg = await Project.aggregate([
      { $group: { _id: '$organizationId', count: { $sum: 1 } } }
    ]);
    const projectCountByOrg = new Map(
      projectAgg.map((p) => [String(p._id), p.count])
    );

    const organizations = orgs.map((o) => ({
      id: o._id,
      name: o.name,
      managerName: o.managerId?.username || '—',
      memberCount: Array.isArray(o.members) ? o.members.length : 0,
      projectCount: projectCountByOrg.get(String(o._id)) || 0
    }));

    const tasksByStatus = { todo: 0, 'in-progress': 0, done: 0 };
    statusAgg.forEach((row) => {
      if (row._id === 'todo' || row._id === 'in-progress' || row._id === 'done') {
        tasksByStatus[row._id] = row.count;
      }
    });

    res.json({
      counts: {
        organizations: organizationCount,
        managers: managerCount,
        members: memberCount,
        projects: projectCount,
        openTasks,
        overdueTasks
      },
      organizations,
      tasksByStatus,
      recentManagers
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to load admin overview' });
  }
};

/** Cross-org tasks and performance for admin system analysis. */
exports.getAdminSystemAnalysis = async (req, res) => {
  try {
    const now = new Date();

    const [statusAgg, orgList, orgTaskAgg, projectAgg] = await Promise.all([
      Task.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
      Organization.find().select('name').sort({ name: 1 }).lean(),
      Task.aggregate([
        {
          $group: {
            _id: '$organizationId',
            totalTasks: { $sum: 1 },
            doneTasks: {
              $sum: { $cond: [{ $eq: ['$status', 'done'] }, 1, 0] }
            },
            overdueTasks: {
              $sum: {
                $cond: [
                  {
                    $and: [
                      { $ne: ['$status', 'done'] },
                      { $ne: ['$deadline', null] },
                      { $lt: ['$deadline', now] }
                    ]
                  },
                  1,
                  0
                ]
              }
            }
          }
        }
      ]),
      Project.aggregate([
        { $group: { _id: '$organizationId', count: { $sum: 1 } } }
      ])
    ]);

    const tasksByStatus = { todo: 0, 'in-progress': 0, done: 0 };
    statusAgg.forEach((row) => {
      if (row._id === 'todo' || row._id === 'in-progress' || row._id === 'done') {
        tasksByStatus[row._id] = row.count;
      }
    });

    const taskRowByOrg = new Map(
      orgTaskAgg.map((r) => [String(r._id), r])
    );
    const projectCountByOrg = new Map(
      projectAgg.map((p) => [String(p._id), p.count])
    );

    const organizationPerformance = orgList.map((o) => {
      const row = taskRowByOrg.get(String(o._id));
      const total = row?.totalTasks ?? 0;
      const done = row?.doneTasks ?? 0;
      return {
        organizationId: o._id,
        organizationName: o.name,
        totalTasks: total,
        completedTasks: done,
        openTasks: Math.max(0, total - done),
        overdueTasks: row?.overdueTasks ?? 0,
        projectsCount: projectCountByOrg.get(String(o._id)) || 0,
        completionRate: total ? Math.round((done / total) * 100) : 0
      };
    });

    const overdueList = await Task.find({
      status: { $ne: 'done' },
      deadline: { $lt: now, $exists: true, $ne: null }
    })
      .populate('projectId', 'name')
      .populate('organizationId', 'name')
      .sort({ deadline: 1 })
      .limit(100)
      .lean();

    const overdueTasksList = overdueList.map((t) => ({
      id: t._id,
      title: t.title,
      deadline: t.deadline,
      priority: t.priority,
      status: t.status,
      organizationName: t.organizationId?.name || '—',
      projectName: t.projectId?.name || '—'
    }));

    res.json({
      tasksByStatus,
      organizationPerformance,
      overdueTasksList
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to load system analysis' });
  }
};
