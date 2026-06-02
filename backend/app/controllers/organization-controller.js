const Organization = require('../models/organization-model');
const User = require('../models/user-model');
const bcryptjs = require('bcryptjs');

const orgCltr = {};
orgCltr.getMyOrg = async (req, res) => {
  try {
    const org = await Organization.findOne({ managerId: req.userId })
      .populate('members', 'username email role');
    res.json(org);
  } catch (err) {
    res.status(500).json({ error: 'Something went wrong' });
  }
};
orgCltr.addMember = async (req, res) => {
  try {
    const { username, email, password } = req.body;

    const manager = await User.findById(req.userId);

    const salt = await bcryptjs.genSalt(10);
    const hashedPassword = await bcryptjs.hash(password, salt);

    const newUser = await User.create({
      username,
      email,
      password: hashedPassword,
      role: 'member',
      organizationId: manager.organizationId
    });

    await Organization.findByIdAndUpdate(
      manager.organizationId,
      { $push: { members: newUser._id } }
    );

    const safeUser = newUser.toObject();
    delete safeUser.password;
    res.status(201).json(safeUser);
  } catch (err) {
    res.status(500).json({ error: 'Unable to add member' });
  }
};
orgCltr.editMember = async (req, res) => {
  try {
    const { username, email } = req.body;

    const updated = await User.findByIdAndUpdate(
      req.params.id,
      { username, email },
      { returnDocument: 'after' }
    );

    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: 'Unable to edit member' });
  }
};
// DELETE /organization/member/:id
orgCltr.deleteMember = async (req, res) => {
  try {
    const memberId = req.params.id;

    // remove from organization members array
    await Organization.updateOne(
      { members: memberId },
      { $pull: { members: memberId } }
    );

    await User.findByIdAndDelete(memberId);

    res.json({ message: 'Member deleted' });
  } catch (err) {
    res.status(500).json({ error: 'Unable to delete member' });
  }
};
// GET /organization/members?search=abc

orgCltr.searchMembers = async (req, res) => {
  try {
    const searchText = req.query.search || "";

    const manager = await User.findById(req.userId);
    if (!manager || !manager.organizationId) {
      return res.status(404).json({ error: "Manager organization not found" });
    }

    // Find only members of this manager's organization
    const members = await User.find({
      role: "member",
      organizationId: manager.organizationId,
      username: { $regex: searchText, $options: "i" }
    }).select("username email");

    res.status(200).json(members);

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Search failed" });
  }
};

orgCltr.deleteOrganization = async (req, res) => {
  try {
    const orgId = req.params.id;
    
    // Delete the organization
    await Organization.findByIdAndDelete(orgId);
    
    res.json({ message: 'Organization deleted successfully' });
  } catch (err) {
    res.status(500).json({ error: 'Unable to delete organization' });
  }
};

orgCltr.updateOrganization = async (req, res) => {
  try {
    const orgId = req.params.id;
    const { name } = req.body;

    if (!name || name.trim() === "") {
      return res.status(400).json({ error: 'Organization name is required' });
    }

    const updatedOrg = await Organization.findByIdAndUpdate(
      orgId,
      { name: name.trim() },
      { new: true }
    );

    if (!updatedOrg) {
      return res.status(404).json({ error: 'Organization not found' });
    }

    res.json({ message: 'Organization updated successfully', organization: updatedOrg });
  } catch (err) {
    res.status(500).json({ error: 'Unable to update organization' });
  }
};

module.exports = orgCltr;
