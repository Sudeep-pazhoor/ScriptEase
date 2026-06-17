const mongoose = require('mongoose');

const sceneSchema = new mongoose.Schema({
  sceneNumber: { type: Number, required: true },
  title: { type: String, default: '' },
  location: { type: String, default: '' },
  timeOfDay: { type: String, enum: ['DAY', 'NIGHT', 'DAWN', 'DUSK', 'CONTINUOUS'], default: 'DAY' },
  intExt: { type: String, enum: ['INT', 'EXT'], default: 'INT' },
  description: { type: String, default: '' },
  content: { type: String, default: '' },
  duration: { type: String, default: '00:00' },
  pages: { type: String, default: '1/8' },
  status: { type: String, enum: ['draft', 'review', 'approved', 'locked'], default: 'draft' },
  notes: { type: String, default: '' },
  directorNotes: { type: String, default: '' },
  productionNotes: { type: String, default: '' },
  referenceLinks: { type: String, default: '' },
  researchNotes: { type: String, default: '' },
  inspiration: { type: String, default: '' },
  referenceFiles: [{
    name: String,
    size: Number,
    type: String,
    url: String
  }],
  storyboard: [{
    imageUrl: String,
    description: String,
    shotType: String,
    cameraAngle: String
  }],
  characters: [{ type: String }],
  props: [{ type: String }],
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

const characterSchema = new mongoose.Schema({
  id: { type: Number },
  name: { type: String, required: true },
  description: { type: String, default: '' },
  age: { type: String, default: '' },
  role: { type: String, enum: ['lead', 'supporting', 'background'], default: 'supporting' },
  notes: { type: String, default: '' },
  imageUrl: { type: String, default: '' }
});

const crewMemberSchema = new mongoose.Schema({
  name: { type: String, required: true },
  role: { type: String, required: true },
  email: { type: String, default: '' },
  phone: { type: String, default: '' },
  department: { type: String, default: '' },
  notes: { type: String, default: '' }
});

const projectSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  title: { type: String, required: true },
  language: { type: String, required: true },
  genre: { type: String, required: true },
  synopsis: { type: String, default: '' },
  synopsisNotes: { type: String, default: '' },
  logline: { type: String, default: '' },
  treatment: { type: String, default: '' },
  
  // Script structure
  scenes: [sceneSchema],
  totalPages: { type: Number, default: 0 },
  totalDuration: { type: String, default: '00:00' },
  
  // Production elements
  characters: [characterSchema],
  locations: [{ 
    name: String, 
    description: String, 
    address: String, 
    type: { type: String, enum: ['studio', 'location', 'green_screen'], default: 'location' },
    notes: String 
  }],
  props: [{ 
    name: String, 
    description: String, 
    category: String, 
    source: String, 
    notes: String 
  }],
  
  // Cast & Crew
  castMembers: [{
    id: Number,
    characterId: mongoose.Schema.Types.ObjectId,
    characterName: String,
    actorName: String,
    age: String,
    contactInfo: String,
    scheduleStart: String,
    scheduleEnd: String,
    imageUrl: String,
    notes: String
  }],
  crewMembers: [{
    id: Number,
    name: { type: String, required: true },
    role: { type: String, required: true },
    email: { type: String, default: '' },
    phone: { type: String, default: '' },
    department: { type: String, default: '' },
    scheduleStart: String,
    scheduleEnd: String,
    imageUrl: String,
    notes: { type: String, default: '' }
  }],

  // Budget Management
  budget: [{
    id: Number,
    name: String,
    category: { type: String, enum: ['cast', 'crew', 'equipment', 'location', 'props', 'costume', 'makeup', 'transport', 'food', 'post', 'misc'], default: 'misc' },
    date: String,
    isRental: { type: Boolean, default: false },
    amount: { type: Number, default: 0 },
    currency: { type: String, default: '₹' },
    notes: String
  }],
  
  // Project settings
  formatting: {
    fontFamily: { type: String, default: 'Courier New' },
    fontSize: { type: Number, default: 12 },
    lineSpacing: { type: Number, default: 1.0 },
    margins: {
      top: { type: Number, default: 1 },
      bottom: { type: Number, default: 1 },
      left: { type: Number, default: 1.5 },
      right: { type: Number, default: 1 }
    }
  },
  
  // Production Schedule
  schedule: [{
    id: { type: Number },
    date: { type: String, default: '' },
    time: { type: String, default: '' },
    location: { type: String, default: '' },
    cast: { type: String, default: '' },
    crew: { type: String, default: '' },
    scenes: { type: String, default: '' },
    notes: { type: String, default: '' },
    status: { type: String, enum: ['scheduled', 'in-progress', 'completed', 'cancelled'], default: 'scheduled' }
  }],

  // Collaboration
  collaborators: [{
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    email: { type: String },
    role: { type: String, enum: ['owner', 'editor', 'viewer'], default: 'viewer' },
    permissions: {
      canEdit: { type: Boolean, default: false },
      canComment: { type: Boolean, default: true },
      canExport: { type: Boolean, default: false }
    }
  }],
  
  // Metadata
  status: { type: String, enum: ['development', 'pre-production', 'production', 'post-production', 'completed'], default: 'development' },
  version: { type: String, default: '1.0' },
  tags: [{ type: String }],
  
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

// Auto-update timestamps
projectSchema.pre('save', function(next) {
  this.updatedAt = new Date();
  next();
});

module.exports = mongoose.model('Project', projectSchema);