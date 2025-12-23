import express from 'express';
import jwt from 'jsonwebtoken';
import Admin from '../models/Admin.js';
import Application from '../models/Application.js';
import Internship from '../models/Internship.js';
import { authenticateAdmin, requireAdmin } from '../middleware/auth.js';

const router = express.Router();

// Admin login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email and password are required'
      });
    }

    const admin = await Admin.findOne({ email: email.toLowerCase() });
    if (!admin) {
      console.error('Admin not found:', email);
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials'
      });
    }

    const isMatch = await admin.comparePassword(password);
    if (!isMatch) {
      console.error('Password mismatch for admin:', email);
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials'
      });
    }

    const token = jwt.sign(
      { id: admin._id, email: admin.email, role: admin.role, type: 'admin' },
      process.env.JWT_SECRET || 'your-secret-key-change-in-production',
      { expiresIn: '7d' }
    );

    res.json({
      success: true,
      message: 'Login successful',
      token,
      admin: {
        id: admin._id,
        email: admin.email,
        role: admin.role,
        name: admin.name
      },
      userType: 'admin'
    });
  } catch (error) {
    console.error('Error during admin login:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Error during login'
    });
  }
});

// Get dashboard stats (Admin only)
router.get('/dashboard/stats', authenticateAdmin, async (req, res) => {
  try {
    const Contact = (await import('../models/Contact.js')).default;
    
    const totalApplications = await Application.countDocuments();
    const activeInternships = await Internship.countDocuments({ isActive: true });
    const totalContacts = await Contact.countDocuments();
    
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const newApplicationsToday = await Application.countDocuments({
      createdAt: { $gte: today }
    });
    const newContactsToday = await Contact.countDocuments({
      createdAt: { $gte: today }
    });

    const shortlistedCandidates = await Application.countDocuments({
      status: 'Shortlisted'
    });
    const newContacts = await Contact.countDocuments({
      status: 'New'
    });

    res.json({
      success: true,
      data: {
        totalApplications,
        activeInternships,
        newApplicationsToday,
        shortlistedCandidates,
        totalContacts,
        newContactsToday,
        newContacts
      }
    });
  } catch (error) {
    console.error('Error fetching dashboard stats:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching dashboard stats'
    });
  }
});

// Create internship (Admin only)
router.post('/internships', authenticateAdmin, requireAdmin, async (req, res) => {
  try {
    const internship = new Internship(req.body);
    await internship.save();

    res.json({
      success: true,
      message: 'Internship created successfully',
      data: internship
    });
  } catch (error) {
    console.error('Error creating internship:', error);
    res.status(500).json({
      success: false,
      message: 'Error creating internship'
    });
  }
});

// Update internship (Admin only)
router.put('/internships/:id', authenticateAdmin, requireAdmin, async (req, res) => {
  try {
    const internship = await Internship.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!internship) {
      return res.status(404).json({
        success: false,
        message: 'Internship not found'
      });
    }

    res.json({
      success: true,
      message: 'Internship updated successfully',
      data: internship
    });
  } catch (error) {
    console.error('Error updating internship:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating internship'
    });
  }
});

// Delete internship (Admin only)
router.delete('/internships/:id', authenticateAdmin, requireAdmin, async (req, res) => {
  try {
    const internship = await Internship.findByIdAndDelete(req.params.id);

    if (!internship) {
      return res.status(404).json({
        success: false,
        message: 'Internship not found'
      });
    }

    res.json({
      success: true,
      message: 'Internship deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting internship:', error);
    res.status(500).json({
      success: false,
      message: 'Error deleting internship'
    });
  }
});

// Get single internship (Admin only)
router.get('/internships/:id', authenticateAdmin, async (req, res) => {
  try {
    const internship = await Internship.findById(req.params.id);
    if (!internship) {
      return res.status(404).json({
        success: false,
        message: 'Internship not found'
      });
    }
    res.json({
      success: true,
      data: internship
    });
  } catch (error) {
    console.error('Error fetching internship:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching internship'
    });
  }
});

// Get all internships (Admin only)
router.get('/internships', authenticateAdmin, async (req, res) => {
  try {
    const internships = await Internship.find().sort({ createdAt: -1 });
    res.json({
      success: true,
      data: internships
    });
  } catch (error) {
    console.error('Error fetching internships:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching internships'
    });
  }
});

// Contact Management (Admin only)
router.get('/contacts', authenticateAdmin, requireAdmin, async (req, res) => {
  try {
    const { status, search } = req.query;
    const Contact = (await import('../models/Contact.js')).default;
    
    let query = {};
    if (status) query.status = status;
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { message: { $regex: search, $options: 'i' } }
      ];
    }

    const contacts = await Contact.find(query)
      .sort({ createdAt: -1 })
      .select('-__v');

    res.json({
      success: true,
      data: contacts
    });
  } catch (error) {
    console.error('Error fetching contacts:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching contacts'
    });
  }
});

router.get('/contacts/:id', authenticateAdmin, requireAdmin, async (req, res) => {
  try {
    const Contact = (await import('../models/Contact.js')).default;
    const contact = await Contact.findById(req.params.id);
    
    if (!contact) {
      return res.status(404).json({
        success: false,
        message: 'Contact not found'
      });
    }

    res.json({
      success: true,
      data: contact
    });
  } catch (error) {
    console.error('Error fetching contact:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching contact'
    });
  }
});

router.patch('/contacts/:id/status', authenticateAdmin, requireAdmin, async (req, res) => {
  try {
    const { status } = req.body;
    const validStatuses = ['New', 'Read', 'Replied', 'Archived'];
    const Contact = (await import('../models/Contact.js')).default;

    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid status'
      });
    }

    const contact = await Contact.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );

    if (!contact) {
      return res.status(404).json({
        success: false,
        message: 'Contact not found'
      });
    }

    res.json({
      success: true,
      message: 'Contact status updated',
      data: contact
    });
  } catch (error) {
    console.error('Error updating contact status:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating contact status'
    });
  }
});

export default router;

