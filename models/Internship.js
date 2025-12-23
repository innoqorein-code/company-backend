import mongoose from 'mongoose';

const internshipSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    required: true
  },
  duration: {
    type: String,
    required: true
  },
  type: {
    type: String,
    enum: ['Remote', 'Hybrid', 'On-site'],
    required: true
  },
  stipend: {
    type: String,
    required: true
  },
  openings: {
    type: Number,
    required: true,
    default: 1
  },
  isActive: {
    type: Boolean,
    default: true
  },
  responsibilities: [{
    type: String
  }],
  skills: [{
    type: String
  }]
}, {
  timestamps: true
});

export default mongoose.model('Internship', internshipSchema);

