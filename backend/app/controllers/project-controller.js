const Project = require('../models/project-model');
const User = require('../models/user-model');
const Task = require('../models/tasks-model');
const projectCltr = {};
projectCltr.create = async (req, res) => {
  try {
    const user = await User.findById(req.userId);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    const project = await Project.create({
      name: req.body.name || req.body.title,
      description: req.body.description || '',
      dueDate: req.body.dueDate || null,
      organizationId: user.organizationId,
      managerId: req.userId
    });

    res.status(201).json(project);
  } catch (err) {
    res.status(500).json({ error: 'Unable to create project' });
  }
};
projectCltr.list = async (req, res) => {
  try {
    const user = await User.findById(req.userId);

    const projects = await Project.find({
      organizationId: user.organizationId
    });

    res.json(projects);
  } catch (err) {
    res.status(500).json({ error: 'Unable to fetch projects' });
  }
};

projectCltr.listAll = async (req, res) => {
  try {
    const projects = await Project.find()
      .populate('organizationId', 'name')
      .populate('managerId', 'username email')
      .sort({ updatedAt: -1 })
      .lean();
    res.json(projects);
  } catch (err) {
    res.status(500).json({ error: 'Unable to fetch all projects' });
  }
};
projectCltr.update = async (req, res) => {
  try {
    const project = await Project.findByIdAndUpdate(
      req.params.id,
      req.body,
      { returnDocument: 'after' }
    );

    res.json(project);
  } catch (err) {
    res.status(500).json({ error: 'Unable to update project' });
  }
};
projectCltr.remove = async (req, res) => {
  try {
    const projectId = req.params.id;
    
    // Delete all tasks associated with this project
    await Task.deleteMany({ projectId: projectId });
    
    // Delete the project
    await Project.findByIdAndDelete(projectId);
    
    res.json({ message: 'Project and all associated tasks deleted' });
  } catch (err) {
    res.status(500).json({ error: 'Unable to delete project' });
  }
};

module.exports = projectCltr;
