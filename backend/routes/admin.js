const express = require('express');
const router = express.Router();
const { protect, adminOnly } = require('../middleware/auth');
const User = require('../models/User');
const Resume = require('../models/Resume');
const fs = require('fs');

// All admin routes require authentication + admin role
router.use(protect, adminOnly);

// GET /api/admin/stats
router.get('/stats', async (req, res) => {
  try {
    const totalUsers = await User.countDocuments({ role: 'user' });
    const activeUsers = await User.countDocuments({ role: 'user', isActive: true });
    const totalResumes = await Resume.countDocuments();
    const analyzedResumes = await Resume.countDocuments({ status: 'completed' });

    // Recent activity (last 7 days)
    const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    const recentUsers = await User.countDocuments({ createdAt: { $gte: sevenDaysAgo } });
    const recentResumes = await Resume.countDocuments({ createdAt: { $gte: sevenDaysAgo } });

    res.json({
      stats: {
        totalUsers,
        activeUsers,
        totalResumes,
        analyzedResumes,
        recentUsers,
        recentResumes
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching stats' });
  }
});

// GET /api/admin/users
router.get('/users', async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const search = req.query.search || '';

    const query = {
      role: 'user',
      ...(search && {
        $or: [
          { username: { $regex: search, $options: 'i' } },
          { email: { $regex: search, $options: 'i' } }
        ]
      })
    };

    const total = await User.countDocuments(query);
    const users = await User.find(query)
      .select('-password')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit);

    // Attach resume count for each user
    const usersWithStats = await Promise.all(users.map(async (user) => {
      const resumeCount = await Resume.countDocuments({ userId: user._id });
      return {
        ...user.toObject(),
        resumeCount
      };
    }));

    res.json({
      users: usersWithStats,
      pagination: { total, page, pages: Math.ceil(total / limit), limit }
    });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching users' });
  }
});

// GET /api/admin/users/:id
router.get('/users/:id', async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select('-password');
    if (!user) return res.status(404).json({ message: 'User not found' });

    const resumes = await Resume.find({ userId: user._id })
      .select('-extractedText')
      .sort({ createdAt: -1 });

    res.json({ user, resumes });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching user' });
  }
});

// PATCH /api/admin/users/:id/toggle-status
router.patch('/users/:id/toggle-status', async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    if (user.role === 'admin') return res.status(403).json({ message: 'Cannot deactivate admin' });

    user.isActive = !user.isActive;
    await user.save();

    res.json({
      message: `User ${user.isActive ? 'activated' : 'deactivated'} successfully`,
      isActive: user.isActive
    });
  } catch (error) {
    res.status(500).json({ message: 'Error updating user status' });
  }
});

// DELETE /api/admin/users/:id
router.delete('/users/:id', async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    if (user.role === 'admin') return res.status(403).json({ message: 'Cannot delete admin' });

    // Delete all user resumes and files
    const resumes = await Resume.find({ userId: user._id });
    for (const resume of resumes) {
      if (fs.existsSync(resume.filePath)) {
        fs.unlinkSync(resume.filePath);
      }
    }
    await Resume.deleteMany({ userId: user._id });
    await user.deleteOne();

    res.json({ message: 'User and all associated data deleted' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting user' });
  }
});

// GET /api/admin/resumes
router.get('/resumes', async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;

    const total = await Resume.countDocuments();
    const resumes = await Resume.find()
      .select('-extractedText')
      .populate('userId', 'username email')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit);

    res.json({
      resumes,
      pagination: { total, page, pages: Math.ceil(total / limit), limit }
    });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching resumes' });
  }
});

module.exports = router;
