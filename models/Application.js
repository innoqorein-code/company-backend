import mongoose from 'mongoose';

const applicationSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  email: {
    type: String,
    required: true,
    trim: true,
    lowercase: true,
    index: true
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null
  },
  phone: {
    type: String,
    required: true,
    trim: true
  },
  college: {
    type: String,
    required: true,
    trim: true
  },
  degree: {
    type: String,
    required: true,
    trim: true
  },
  year: {
    type: String,
    required: true
  },
  role: {
    type: String,
    required: true
  },
  github: {
    type: String,
    trim: true,
    default: ''
  },
  portfolio: {
    type: String,
    trim: true,
    default: ''
  },
  why: {
    type: String,
    required: true
  },
  resumeURL: {
    type: String,
    required: true
  },
  status: {
    type: String,
    enum: ['Applied', 'Shortlisted', 'Interview', 'Selected', 'Rejected'],
    default: 'Applied'
  }
}, {
  timestamps: true
});

// Index for faster queries
applicationSchema.index({ email: 1, role: 1 });
applicationSchema.index({ status: 1 });

export default mongoose.model('Application', applicationSchema);

