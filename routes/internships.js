import express from 'express';
import Application from '../models/Application.js';
import Internship from '../models/Internship.js';
import { upload } from '../utils/upload.js';
import { authenticateAdmin } from '../middleware/auth.js';

const router = express.Router();

// Get all active internships
router.get('/', async (req, res) => {
  try {
    const internships = await Internship.find({ isActive: true }).sort({ createdAt: -1 });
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

// Apply for internship
router.post('/apply', upload.single('resume'), async (req, res) => {
  try {
    const { name, email, phone, college, degree, year, role, github, portfolio, why } = req.body;

    // Validate required fields
    if (!name || !email || !phone || !college || !degree || !year || !role || !why) {
      return res.status(400).json({
        success: false,
        message: 'All required fields must be filled'
      });
    }

    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'Resume PDF is required'
      });
    }

    // Check if application already exists for this email and role
    const existingApplication = await Application.findOne({ email, role });
    if (existingApplication) {
      return res.status(400).json({
        success: false,
        message: 'You have already applied for this position'
      });
    }

    // Create application
    const application = new Application({
      name,
      email,
      phone,
      college,
      degree,
      year,
      role,
      github: github || '',
      portfolio: portfolio || '',
      why,
      resumeURL: `/uploads/resumes/${req.file.filename}`,
      status: 'Applied'
    });

    await application.save();

    console.log('New internship application:', {
      name,
      email,
      role,
      timestamp: new Date().toISOString()
    });

    res.json({
      success: true,
      message: 'Application submitted successfully! We will review your application and get back to you soon.'
    });
  } catch (error) {
    console.error('Error processing application:', error);
    res.status(500).json({
      success: false,
      message: 'An error occurred while processing your application'
    });
  }
});

// Get all applications (Admin only)
router.get('/applications', authenticateAdmin, async (req, res) => {
  try {
    const { role, status } = req.query;
    const filter = {};
    
    if (role) filter.role = role;
    if (status) filter.status = status;

    const applications = await Application.find(filter)
      .sort({ createdAt: -1 })
      .select('-__v');

    res.json({
      success: true,
      data: applications
    });
  } catch (error) {
    console.error('Error fetching applications:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching applications'
    });
  }
});

// Get single application (Admin only)
router.get('/applications/:id', authenticateAdmin, async (req, res) => {
  try {
    const application = await Application.findById(req.params.id);
    
    if (!application) {
      return res.status(404).json({
        success: false,
        message: 'Application not found'
      });
    }

    res.json({
      success: true,
      data: application
    });
  } catch (error) {
    console.error('Error fetching application:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching application'
    });
  }
});

// Update application status (Admin only)
router.patch('/applications/:id/status', authenticateAdmin, async (req, res) => {
  try {
    const { status } = req.body;
    const validStatuses = ['Applied', 'Shortlisted', 'Interview', 'Selected', 'Rejected'];

    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid status'
      });
    }

    const application = await Application.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );

    if (!application) {
      return res.status(404).json({
        success: false,
        message: 'Application not found'
      });
    }

    res.json({
      success: true,
      message: 'Application status updated',
      data: application
    });
  } catch (error) {
    console.error('Error updating application status:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating application status'
    });
  }
});

export default router;

